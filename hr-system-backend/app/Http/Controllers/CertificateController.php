<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use Illuminate\Http\Request;

class CertificateController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Certificate::with('employee');

        if ($user->role === 'manager') {
            $query->where(function($q) use ($user) {
                $q->whereHas('employee', function($e) use ($user) {
                    $e->where('department_id', $user->department_id);
                })->orWhere('user_id', $user->id);
            });
        } elseif ($user->role === 'employee') {
            $query->whereHas('employee', function($e) use ($user) {
                $e->where('email', $user->email);
            });
        }

        $certificates = $query->orderBy('created_at', 'desc')->get();
        return response()->json($certificates);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id'   => 'nullable|exists:employees,id',
            'user_id'       => 'nullable|exists:users,id',
            'employee_name' => 'nullable|string|max:255',
            'type'          => 'required|string',
            'request_date'  => 'nullable|date',
            'start_date'    => 'nullable|date',
            'end_date'      => 'nullable|date',
            'purpose'       => 'nullable|string',
            'photo_file'    => 'nullable|image|mimes:jpeg,png,jpg,gif|max:4096',
        ]);

        if (!isset($validated['request_date'])) {
            $validated['request_date'] = now()->toDateString();
        }

        if ($request->hasFile('photo_file')) {
            $file = $request->file('photo_file');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/certificates'), $filename);
            $validated['photo_url'] = '/uploads/certificates/' . $filename;
        }

        $validated['status'] = 'pending';
        $certificate = Certificate::create($validated);

        // Notifications logic
        $requesterName = "Un utilisateur";
        $managerIdToNotify = null;

        if (!empty($validated['employee_id'])) {
            $employee = \App\Models\Employee::with('department')->find($validated['employee_id']);
            if ($employee) {
                $requesterName = $employee->first_name . ' ' . $employee->last_name;
                if ($employee->department && $employee->department->manager_id) {
                    $managerIdToNotify = $employee->department->manager_id;
                }
            }
        } elseif (!empty($validated['user_id'])) {
            $user = \App\Models\User::find($validated['user_id']);
            if ($user) {
                $requesterName = $user->name . ' (Manager)';
            }
        } elseif (!empty($validated['employee_name'])) {
            $requesterName = $validated['employee_name'];
        }

        // 1. Notifier le Manager si c'est un employé qui demande
        if ($managerIdToNotify) {
            \App\Models\Notification::create([
                'user_id' => $managerIdToNotify,
                'type' => 'info',
                'title' => 'Nouvelle demande de certificat (Equipe)',
                'message' => $requesterName . ' a fait une demande de certificat: ' . $validated['type'] . '.',
            ]);
        }

        // 2. Notifier tous les Admins
        $admins = \App\Models\User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            \App\Models\Notification::create([
                'user_id' => $admin->id,
                'type' => 'info',
                'title' => 'Nouvelle demande de certificat',
                'message' => $requesterName . ' a fait une demande de certificat: ' . $validated['type'] . '.',
            ]);
        }

        return response()->json($certificate->load(['employee']), 201);
    }

    public function show(Certificate $certificate)
    {
        return response()->json($certificate->load('employee'));
    }

    public function update(Request $request, Certificate $certificate)
    {
        $validated = $request->validate([
            'employee_id'   => 'nullable|exists:employees,id',
            'employee_name' => 'nullable|string|max:255',
            'type'          => 'nullable|string',
            'request_date'  => 'nullable|date',
            'start_date'    => 'nullable|date',
            'end_date'      => 'nullable|date',
            'issue_date'    => 'nullable|date',
            'status'        => 'nullable|in:pending,issued,rejected',
            'purpose'       => 'nullable|string',
            'notes'         => 'nullable|string',
            'photo_file'    => 'nullable|image|mimes:jpeg,png,jpg,gif|max:4096',
        ]);

        if ($request->hasFile('photo_file')) {
            $file = $request->file('photo_file');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/certificates'), $filename);
            $validated['photo_url'] = '/uploads/certificates/' . $filename;
        }

        $certificate->update($validated);
        return response()->json($certificate->load('employee'));
    }

    public function destroy(Certificate $certificate)
    {
        $certificate->delete();
        return response()->json(['message' => 'Certificat supprimé avec succès']);
    }

    public function updateStatus(Request $request, Certificate $certificate)
    {
        $user = $request->user();
        
        // Vérifier les permissions
        if ($user->role === 'manager') {
            if ($certificate->user_id === $user->id) {
                return response()->json(['message' => 'Un manager ne peut pas approuver ses propres certificats.'], 403);
            }
            if ($certificate->employee && $certificate->employee->department_id !== $user->department_id) {
                return response()->json(['message' => 'Vous n\'avez pas la permission d\'approuver ce certificat.'], 403);
            }
        } elseif ($user->role !== 'admin') {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:issued,rejected',
            'issue_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $certificate->update($validated);
        
        // Créer une notification automatique pour le demandeur
        $targetUserId = null;
        if ($certificate->employee_id) {
            $employee = $certificate->employee;
            $targetUser = \App\Models\User::where('email', $employee->email)->first();
            if ($targetUser) $targetUserId = $targetUser->id;
        } elseif ($certificate->user_id) {
            $targetUserId = $certificate->user_id;
        }

        if ($targetUserId) {
            $statusText = $validated['status'] === 'issued' ? 'délivré' : 'rejeté';
            $notificationType = $validated['status'] === 'issued' ? 'success' : 'error';
            
            \App\Models\Notification::create([
                'user_id' => $targetUserId,
                'type' => $notificationType,
                'title' => 'Demande de certificat ' . $statusText,
                'message' => 'Votre demande de certificat "' . $certificate->type . '" a été ' . $statusText . '.',
            ]);

            // Si c'est un ADMIN qui a validé la demande d'un employé, on notifie aussi le Manager
            if ($user->role === 'admin' && $certificate->employee && $certificate->employee->department) {
                $managerId = $certificate->employee->department->manager_id;
                if ($managerId && $managerId !== $user->id) {
                    \App\Models\Notification::create([
                        'user_id' => $managerId,
                        'type' => 'info',
                        'title' => 'Certificat traité (Equipe)',
                        'message' => 'L\'administrateur a ' . $statusText . ' le certificat de ' . 
                                    $certificate->employee->first_name . ' ' . $certificate->employee->last_name . '.',
                    ]);
                }
            }
        }
        
        return response()->json($certificate->load('employee'));
    }
}
