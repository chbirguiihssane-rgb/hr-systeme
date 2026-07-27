<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Employee;
use App\Models\Leave;
use App\Models\Certificate;

class ManagerController extends Controller
{
    // Récupérer les employés du département du manager
    public function getMyTeam(Request $request)
    {
        $user = $request->user();
        
        if (!$user->department_id) {
            return response()->json(['error' => 'Aucun département assigné'], 404);
        }

        $employees = Employee::where('department_id', $user->department_id)
            ->with(['department', 'position'])
            ->orderBy('first_name')
            ->get();

        return response()->json(['employees' => $employees]);
    }

    // Récupérer les statistiques du département
    public function getDepartmentStats(Request $request)
    {
        $user = $request->user();
        
        if (!$user->department_id) {
            return response()->json(['error' => 'Aucun département assigné'], 404);
        }

        $employees = Employee::where('department_id', $user->department_id)->get();
        $employeeIds = $employees->pluck('id');

        $totalEmployees = $employees->count();
        $pendingLeaves = Leave::whereIn('employee_id', $employeeIds)
            ->where('status', 'pending')
            ->count();
        $approvedLeaves = Leave::whereIn('employee_id', $employeeIds)
            ->where('status', 'approved')
            ->count();
        $pendingCertificates = Certificate::whereIn('employee_id', $employeeIds)
            ->where('status', 'pending')
            ->count();

        return response()->json([
            'total_employees' => $totalEmployees,
            'pending_leaves' => $pendingLeaves,
            'approved_leaves' => $approvedLeaves,
            'pending_certificates' => $pendingCertificates,
        ]);
    }

    // Récupérer les demandes de congé du département (+ les siennes)
    public function getDepartmentLeaves(Request $request)
    {
        $user = $request->user();
        
        if (!$user->department_id) {
            return response()->json(['error' => 'Aucun département assigné'], 404);
        }

        $employees = Employee::where('department_id', $user->department_id)->get();
        $employeeIds = $employees->pluck('id');

        $leaves = Leave::where(function($q) use ($employeeIds, $user) {
                $q->whereIn('employee_id', $employeeIds)
                  ->orWhere('user_id', $user->id);
            })
            ->with(['employee', 'user'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($leave) {
                if (!$leave->employee && $leave->user) {
                    $leave->employee = (object)[
                        'first_name' => $leave->user->name,
                        'last_name'  => '(Moi)',
                        'id'         => null,
                    ];
                }
                return $leave;
            });

        return response()->json(['leaves' => $leaves]);
    }

    // Approuver/rejeter une demande de congé
    public function updateLeaveStatus(Request $request, $leaveId)
    {
        $user = $request->user();
        $leave = Leave::findOrFail($leaveId);

        // Vérifier que l'employé appartient au département du manager
        if ($leave->employee->department_id !== $user->department_id) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
            'admin_comment' => 'nullable|string',
        ]);

        $leave->update($validated);

        // Créer une notification pour l'employé
        $employee = $leave->employee;
        $employeeUser = \App\Models\User::where('email', $employee->email)->first();
        
        if ($employeeUser) {
            $statusText = $validated['status'] === 'approved' ? 'approuvé' : 'rejeté';
            $notificationType = $validated['status'] === 'approved' ? 'success' : 'error';
            
            \App\Models\Notification::create([
                'user_id' => $employeeUser->id,
                'type' => $notificationType,
                'title' => 'Demande de congé ' . $statusText,
                'message' => 'Votre demande de congé du ' . $leave->start_date->format('d/m/Y') . 
                            ' au ' . $leave->end_date->format('d/m/Y') . ' a été ' . $statusText . ' par votre manager.',
            ]);
        }

        // Notifier tous les Admins
        $admins = \App\Models\User::where('role', 'admin')->get();
        $statusText = $validated['status'] === 'approved' ? 'approuvé' : 'rejeté';
        foreach ($admins as $admin) {
            \App\Models\Notification::create([
                'user_id' => $admin->id,
                'type' => 'info',
                'title' => 'Demande de congé traitée (Manager)',
                'message' => 'Le manager ' . $user->name . ' a ' . $statusText . ' la demande de congé de ' . 
                            $leave->employee->first_name . ' ' . $leave->employee->last_name . '.',
            ]);
        }

        return response()->json($leave->load('employee'));
    }

    // Créer une demande de congé pour le manager
    public function createManagerLeave(Request $request)
    {
        $user = $request->user();
        
        $validated = $request->validate([
            'type' => 'required|string',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'days' => 'required|integer|min:1',
            'reason' => 'nullable|string',
        ]);

        // Créer le congé avec user_id au lieu de employee_id
        $leave = Leave::create([
            'employee_id' => null, // Pas d'employee_id pour les managers
            'user_id' => $user->id, // Utiliser user_id à la place
            'type' => $validated['type'],
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'days' => $validated['days'],
            'reason' => $validated['reason'] ?? null,
            'status' => 'pending',
        ]);
        
        // Créer une notification pour l'admin
        $admins = \App\Models\User::where('role', 'admin')->get();
        
        foreach ($admins as $admin) {
            \App\Models\Notification::create([
                'user_id' => $admin->id,
                'type' => 'info',
                'title' => 'Nouvelle demande de congé (Manager)',
                'message' => 'Le manager ' . $user->name . 
                            ' a fait une demande de congé du ' . $validated['start_date'] . 
                            ' au ' . $validated['end_date'] . ' (' . $validated['days'] . ' jours).',
            ]);
        }
        
        return response()->json($leave, 201);
    }

    // Récupérer les congés du manager
    public function getManagerLeaves(Request $request)
    {
        $user = $request->user();
        
        $leaves = Leave::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($leaves);
    }

    // Récupérer les demandes de certificat du département (+ les siennes)
    public function getDepartmentCertificates(Request $request)
    {
        $user = $request->user();
        
        if (!$user->department_id) {
            return response()->json(['error' => 'Aucun département assigné'], 404);
        }

        $employees = Employee::where('department_id', $user->department_id)->get();
        $employeeIds = $employees->pluck('id');

        $certificates = Certificate::where(function($q) use ($employeeIds, $user) {
                $q->whereIn('employee_id', $employeeIds)
                  ->orWhere('user_id', $user->id);
            })
            ->with('employee')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($cert) {
                if (!$cert->employee && $cert->user_id) {
                    $u = \App\Models\User::find($cert->user_id);
                    $cert->employee = (object)[
                        'first_name' => $u ? $u->name : 'Manager',
                        'last_name'  => '(Moi)',
                        'id'         => null,
                    ];
                }
                return $cert;
            });

        return response()->json(['certificates' => $certificates]);
    }

    // Approuver/rejeter une demande de certificat
    public function updateCertificateStatus(Request $request, $certificateId)
    {
        $user = $request->user();
        $certificate = Certificate::findOrFail($certificateId);

        // Vérifier que l'employé appartient au département du manager
        if ($certificate->employee->department_id !== $user->department_id) {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:issued,rejected',
            'issue_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        $certificate->update($validated);

        // Créer une notification pour l'employé
        $employee = $certificate->employee;
        $employeeUser = \App\Models\User::where('email', $employee->email)->first();
        
        if ($employeeUser) {
            $statusText = $validated['status'] === 'issued' ? 'délivré' : 'rejeté';
            $notificationType = $validated['status'] === 'issued' ? 'success' : 'error';
            
            \App\Models\Notification::create([
                'user_id' => $employeeUser->id,
                'type' => $notificationType,
                'title' => 'Demande de certificat ' . $statusText,
                'message' => 'Votre demande de certificat "' . $certificate->type . '" a été ' . $statusText . ' par votre manager.',
            ]);
        }

        // Notifier tous les Admins
        $admins = \App\Models\User::where('role', 'admin')->get();
        $statusText = $validated['status'] === 'issued' ? 'délivré' : 'rejeté';
        foreach ($admins as $admin) {
            \App\Models\Notification::create([
                'user_id' => $admin->id,
                'type' => 'info',
                'title' => 'Certificat traité (Manager)',
                'message' => 'Le manager ' . $user->name . ' a ' . $statusText . ' le certificat de ' . 
                            $certificate->employee->first_name . ' ' . $certificate->employee->last_name . '.',
            ]);
        }

        return response()->json($certificate->load('employee'));
    }

    // Créer une demande de certificat pour le manager
    public function createManagerCertificate(Request $request)
    {
        $user = $request->user();
        
        $validated = $request->validate([
            'type' => 'required|string',
            'request_date' => 'required|date',
            'purpose' => 'nullable|string',
        ]);

        // Créer le certificat avec user_id au lieu de employee_id
        $certificate = Certificate::create([
            'employee_id' => null,
            'user_id' => $user->id,
            'type' => $validated['type'],
            'request_date' => $validated['request_date'],
            'purpose' => $validated['purpose'] ?? null,
            'status' => 'pending',
        ]);
        
        // Créer une notification pour l'admin
        $admins = \App\Models\User::where('role', 'admin')->get();
        
        foreach ($admins as $admin) {
            \App\Models\Notification::create([
                'user_id' => $admin->id,
                'type' => 'info',
                'title' => 'Nouvelle demande de certificat (Manager)',
                'message' => 'Le manager ' . $user->name . 
                            ' a fait une demande de certificat: ' . $validated['type'] . '.',
            ]);
        }
        
        return response()->json($certificate, 201);
    }

    // Récupérer les certificats du manager
    public function getManagerCertificates(Request $request)
    {
        $user = $request->user();
        
        $certificates = Certificate::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($certificates);
    }

    // ── Admin: lister tous les managers ──────────────────────────────────────
    public function listManagers(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $managers = \App\Models\User::where('role', 'manager')
            ->where('approved', true)   // seulement les managers approuvés
            ->with('department')
            ->orderBy('name')
            ->get()
            ->map(function ($u) {
                $tempData = json_decode($u->temp_data, true) ?? [];
                $arr = $u->toArray();
                $arr['salary'] = $tempData['salary'] ?? null;
                return $arr;
            });

        return response()->json(['managers' => $managers]);
    }

    // ── Admin: modifier un manager ────────────────────────────────────────────
    public function updateManager(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $manager = \App\Models\User::where('role', 'manager')->findOrFail($id);

        $validated = $request->validate([
            'name'          => 'sometimes|string|max:255',
            'phone'         => 'nullable|string|max:20',
            'address'       => 'nullable|string|max:500',
            'birth_date'    => 'nullable|date',
            'department_id' => 'nullable|exists:departments,id',
            'salary'        => 'nullable|numeric|min:0',
        ]);

        $manager->update([
            'name'          => $validated['name']          ?? $manager->name,
            'phone'         => $validated['phone']         ?? $manager->phone,
            'address'       => $validated['address']       ?? $manager->address,
            'birth_date'    => $validated['birth_date']    ?? $manager->birth_date,
            'department_id' => $validated['department_id'] ?? $manager->department_id,
        ]);

        if (array_key_exists('salary', $validated)) {
            $tempData = json_decode($manager->temp_data, true) ?? [];
            $tempData['salary'] = $validated['salary'];
            $manager->update(['temp_data' => json_encode($tempData)]);
        }

        return response()->json(['message' => 'Manager modifié avec succès', 'manager' => $manager->load('department')]);
    }

    // ── Admin: supprimer un manager ───────────────────────────────────────────
    public function deleteManager(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $manager = \App\Models\User::where('role', 'manager')->findOrFail($id);
        $manager->delete();

        return response()->json(['message' => 'Manager supprimé avec succès']);
    }
}
