<?php

namespace App\Http\Controllers;

use App\Models\Leave;
use Illuminate\Http\Request;

class LeaveController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Leave::with(['employee', 'user']);

        if ($user->role === 'manager') {
            // Voir les congés de son département + ses propres congés
            $query->where(function($q) use ($user) {
                $q->whereHas('employee', function($e) use ($user) {
                    $e->where('department_id', $user->department_id);
                })->orWhere('user_id', $user->id);
            });
        } elseif ($user->role === 'employee') {
            // Voir uniquement ses propres congés
            $query->whereHas('employee', function($e) use ($user) {
                $e->where('email', $user->email);
            });
        }

        $leaves = $query->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($leave) {
                if (!$leave->employee && $leave->user) {
                    $leave->employee = (object)[
                        'first_name' => $leave->user->name,
                        'last_name'  => '(Manager)',
                        'id'         => null,
                    ];
                }
                return $leave;
            });
        return response()->json($leaves);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'nullable|exists:employees,id',
            'user_id' => 'nullable|exists:users,id',
            'type' => 'required|string',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'days' => 'required|integer|min:1',
            'reason' => 'nullable|string',
        ]);

        $validated['status'] = 'pending';
        $leave = Leave::create($validated);
        
        $requesterName = "Un utilisateur";
        $managerIdToNotify = null;

        if (!empty($validated['employee_id'])) {
            $employee = \App\Models\Employee::with('department')->find($validated['employee_id']);
            if ($employee) {
                $requesterName = $employee->first_name . ' ' . $employee->last_name;
                // Trouver le manager du département
                if ($employee->department && $employee->department->manager_id) {
                    $managerIdToNotify = $employee->department->manager_id;
                }
            }
        } elseif (!empty($validated['user_id'])) {
            $user = \App\Models\User::find($validated['user_id']);
            if ($user) {
                $requesterName = $user->name . ' (Manager)';
            }
        }

        // 1. Notifier le Manager si c'est un employé qui demande
        if ($managerIdToNotify) {
            \App\Models\Notification::create([
                'user_id' => $managerIdToNotify,
                'type' => 'info',
                'title' => 'Nouvelle demande de congé (Equipe)',
                'message' => $requesterName . ' a fait une demande de congé du ' . $validated['start_date'] . 
                            ' au ' . $validated['end_date'] . '.',
            ]);
        }

        // 2. Notifier tous les Admins
        $admins = \App\Models\User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            \App\Models\Notification::create([
                'user_id' => $admin->id,
                'type' => 'info',
                'title' => 'Nouvelle demande de congé',
                'message' => $requesterName . ' a fait une demande de congé du ' . $validated['start_date'] . 
                            ' au ' . $validated['end_date'] . '.',
            ]);
        }
        
        return response()->json($leave->load(['employee', 'user']), 201);
    }

    public function show(Leave $leave)
    {
        return response()->json($leave->load('employee'));
    }

    public function update(Request $request, Leave $leave)
    {
        $validated = $request->validate([
            'employee_id' => 'exists:employees,id',
            'type' => 'string',
            'start_date' => 'date',
            'end_date' => 'date|after_or_equal:start_date',
            'days' => 'integer|min:1',
            'reason' => 'nullable|string',
            'status' => 'in:pending,approved,rejected',
            'admin_comment' => 'nullable|string',
        ]);

        $leave->update($validated);
        return response()->json($leave->load('employee'));
    }

    public function destroy(Leave $leave)
    {
        $leave->delete();
        return response()->json(['message' => 'Congé supprimé avec succès']);
    }

    public function updateStatus(Request $request, Leave $leave)
    {
        $user = $request->user();
        
        // Vérifier les permissions
        if ($user->role === 'manager') {
            // Un manager peut approuver les congés des employés de son département
            // mais pas ses propres congés (qui n'ont pas d'employee_id mais un user_id)
            if ($leave->user_id === $user->id) {
                return response()->json(['message' => 'Un manager ne peut pas approuver ses propres congés.'], 403);
            }
            
            if ($leave->employee && $leave->employee->department_id !== $user->department_id) {
                return response()->json(['message' => 'Vous n\'avez pas la permission d\'approuver ce congé.'], 403);
            }
        } elseif ($user->role !== 'admin') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
            'admin_comment' => 'nullable|string',
        ]);

        $leave->update($validated);
        
        // Créer une notification automatique pour le demandeur
        $targetUserId = null;
        if ($leave->employee_id) {
            $employee = $leave->employee;
            $targetUser = \App\Models\User::where('email', $employee->email)->first();
            if ($targetUser) $targetUserId = $targetUser->id;
        } elseif ($leave->user_id) {
            $targetUserId = $leave->user_id;
        }

        if ($targetUserId) {
            $statusText = $validated['status'] === 'approved' ? 'approuvé' : 'rejeté';
            $notificationType = $validated['status'] === 'approved' ? 'success' : 'error';
            
            \App\Models\Notification::create([
                'user_id' => $targetUserId,
                'type' => $notificationType,
                'title' => 'Demande de congé ' . $statusText,
                'message' => 'Votre demande de congé du ' . $leave->start_date->format('d/m/Y') . 
                            ' au ' . $leave->end_date->format('d/m/Y') . ' a été ' . $statusText . '.',
            ]);

            // Si c'est un ADMIN qui a validé la demande d'un employé, on notifie aussi le Manager
            if ($user->role === 'admin' && $leave->employee && $leave->employee->department) {
                $managerId = $leave->employee->department->manager_id;
                if ($managerId && $managerId !== $user->id) {
                    \App\Models\Notification::create([
                        'user_id' => $managerId,
                        'type' => 'info',
                        'title' => 'Demande de congé traitée (Equipe)',
                        'message' => 'L\'administrateur a ' . $statusText . ' la demande de ' . 
                                    $leave->employee->first_name . ' ' . $leave->employee->last_name . '.',
                    ]);
                }
            }
        }
        
        return response()->json($leave->load(['employee', 'user']));
    }
}
