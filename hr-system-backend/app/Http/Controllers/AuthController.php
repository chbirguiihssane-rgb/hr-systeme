<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string',
            'password' => 'required',
        ]);

        // Accepter email OU username
        $user = User::where('email', $request->email)
                    ->orWhere('username', $request->email)
                    ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants sont incorrects.'],
            ]);
        }

        // Vérifier si l'utilisateur est approuvé (sauf pour les admins)
        if ($user->role !== 'admin' && !$user->approved) {
            throw ValidationException::withMessages([
                'email' => ['Votre compte est en attente d\'approbation par l\'administrateur.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id'       => $user->id,
                'email'    => $user->email,
                'username' => $user->username,
                'name'     => $user->name,
                'role'     => $user->role ?? 'admin',
                'photo'    => $user->photo,
                'approved' => $user->approved,
            ],
        ]);
    }

    public function register(Request $request)
    {
        // Validation différente selon le rôle
        if ($request->role === 'manager') {
            $request->validate([
                'first_name'    => 'required|string|max:255',
                'last_name'     => 'required|string|max:255',
                'username'      => 'required|string|max:255|unique:users,username',
                'email'         => 'required|string|max:255|unique:users',
                'password'      => 'required|string|min:8',
                'role'          => 'required|in:employee,manager',
                'phone'         => 'required|string|max:20',
                'address'       => 'required|string|max:500',
                'birth_date'    => 'required|date',
                'department_id' => 'required|exists:departments,id',
            ]);
        } else {
            $request->validate([
                'first_name'    => 'required|string|max:255',
                'last_name'     => 'required|string|max:255',
                'email'         => 'required|string|email|max:255|unique:users',
                'password'      => 'required|string|min:8',
                'role'          => 'required|in:employee,manager',
                'phone'         => 'required|string|max:20',
                'address'       => 'required|string|max:500',
                'birth_date'    => 'required|date',
                'department_id' => 'required|exists:departments,id',
                'position_id'   => 'required|exists:positions,id',
                'cin'           => 'required|string',
                'salary'        => 'nullable|numeric|min:0',
            ]);
        }

        $fullName = $request->first_name . ' ' . $request->last_name;
        
        $user = User::create([
            'name'          => $fullName,
            'email'         => $request->email,
            'username'      => $request->role === 'manager' ? $request->username : null,
            'password'      => Hash::make($request->password),
            'role'          => $request->role,
            'department_id' => $request->department_id,
            'phone'         => $request->phone,
            'address'       => $request->address,
            'birth_date'    => $request->birth_date,
            'approved'      => false,
        ]);

        // Stocker les informations supplémentaires pour les employés
        if ($request->role === 'employee') {
            // Stocker temporairement dans la session ou dans un champ JSON
            $user->update([
                'temp_data' => json_encode([
                    'cin' => $request->cin,
                    'position_id' => $request->position_id,
                    'salary' => $request->salary ?? 0,
                    'hire_date' => now()->format('Y-m-d'),
                ])
            ]);
        }

        // Créer une notification pour tous les admins
        $admins = User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            \App\Models\Notification::create([
                'user_id' => $admin->id,
                'type' => 'info',
                'title' => 'Nouvelle demande d\'inscription',
                'message' => $user->name . ' (' . $user->email . ') demande l\'accès en tant que ' . 
                            ($request->role === 'manager' ? 'Manager' : 'Employé') . '.',
            ]);
        }

        return response()->json([
            'message' => 'Inscription réussie. Votre compte est en attente d\'approbation par l\'administrateur.',
            'user' => [
                'id' => $user->id,
                'email' => $user->email,
                'name' => $user->name,
                'role' => $user->role,
                'approved' => $user->approved,
            ],
        ], 201);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie',
        ]);
    }

    public function user(Request $request)
    {
        $user = $request->user()->load('department');
        
        return response()->json($user);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $rules = [
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'birth_date' => 'nullable|date',
        ];

        // Si un nouveau mot de passe est fourni
        if ($request->filled('password')) {
            $rules['current_password'] = 'required|string';
            $rules['password'] = 'required|string|min:8';
        }

        $validated = $request->validate($rules);

        // Vérifier le mot de passe actuel si un nouveau mot de passe est fourni
        if ($request->filled('password')) {
            if (!Hash::check($request->current_password, $user->password)) {
                throw ValidationException::withMessages([
                    'current_password' => ['Le mot de passe actuel est incorrect.'],
                ]);
            }
            $validated['password'] = Hash::make($request->password);
        }

        // Mettre à jour l'utilisateur
        $user->update($validated);

        return response()->json([
            'message' => 'Profil mis à jour avec succès',
            'user' => $user,
        ]);
    }

    public function getEmployeeProfile(Request $request)
    {
        $user = $request->user();
        $employee = \App\Models\Employee::where('email', $user->email)->first();

        if (!$employee) {
            return response()->json([
                'error' => 'Aucun profil employé trouvé',
                'message' => 'Veuillez contacter l\'administrateur pour créer votre profil employé'
            ], 404);
        }

        return response()->json([
            'employee' => $employee
        ]);
    }

    public function getPendingUsers(Request $request)
    {
        // Seulement les admins peuvent voir les utilisateurs en attente
        if ($request->user()->role !== 'admin') {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $pendingUsers = User::where('approved', false)
            ->whereIn('role', ['employee', 'manager'])
            ->with('department')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($user) {
                $tempData = json_decode($user->temp_data, true) ?? [];
                $positionName = null;
                if (!empty($tempData['position_id'])) {
                    $position = \App\Models\Position::find($tempData['position_id']);
                    $positionName = $position?->title;
                }
                $arr = $user->toArray();
                $arr['temp_department']  = $user->department?->name;
                $arr['temp_position']    = $positionName;
                $arr['temp_position_id'] = $tempData['position_id'] ?? null;
                $arr['temp_cin']         = $tempData['cin'] ?? null;
                $arr['temp_salary']      = $tempData['salary'] ?? null;
                return $arr;
            });

        return response()->json(['users' => $pendingUsers]);
    }

    public function approveUser(Request $request, $userId)
    {
        // Seulement les admins peuvent approuver
        if ($request->user()->role !== 'admin') {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $user = User::findOrFail($userId);
        
        // Si c'est un manager, l'approuver et sauvegarder le salaire
        if ($user->role === 'manager') {
            $user->update([
                'approved' => true,
                'temp_data' => json_encode(['salary' => $request->input('salary', 0)]),
            ]);
            
            // Notifier le manager
            \App\Models\Notification::create([
                'user_id' => $user->id,
                'type' => 'success',
                'title' => 'Compte approuvé',
                'message' => 'Votre compte manager a été approuvé par l\'administrateur. Vous pouvez maintenant utiliser le système.',
            ]);
            
            return response()->json([
                'message' => 'Manager approuvé avec succès',
                'user' => $user
            ]);
        }
        
        // Si c'est un employé, utiliser les données du formulaire en priorité, sinon temp_data
        $tempData = json_decode($user->temp_data, true) ?? [];

        // Fusionner: données formulaire > temp_data > données user
        $cin         = $request->input('cin',         $tempData['cin']         ?? null);
        $phone       = $request->input('phone',       $user->phone             ?? null);
        $address     = $request->input('address',     $user->address           ?? null);
        $birth_date  = $request->input('birth_date',  $user->birth_date        ?? null);
        $hire_date   = $request->input('hire_date',   $tempData['hire_date']   ?? now()->format('Y-m-d'));
        $department_id = $request->input('department_id', $user->department_id ?? null);
        $position_id = $request->input('position_id', $tempData['position_id'] ?? null);
        $salary      = $request->input('salary',      $tempData['salary']      ?? 0);

        // Valider que les champs obligatoires sont présents
        if (!$cin || !$position_id || !$department_id) {
            return response()->json([
                'error' => 'Données manquantes',
                'message' => 'Veuillez remplir tous les champs obligatoires (CIN, département, poste).',
            ], 422);
        }

        // Approuver l'utilisateur
        $user->update([
            'approved'      => true,
            'phone'         => $phone,
            'address'       => $address,
            'birth_date'    => $birth_date,
            'department_id' => $department_id,
        ]);

        // Créer le profil employé
        $nameParts = explode(' ', $user->name, 2);
        $employee = \App\Models\Employee::create([
            'cin'           => $cin,
            'first_name'    => $nameParts[0],
            'last_name'     => $nameParts[1] ?? '',
            'email'         => $user->email,
            'phone'         => $phone,
            'address'       => $address,
            'birth_date'    => $birth_date,
            'hire_date'     => $hire_date,
            'department_id' => $department_id,
            'position_id'   => $position_id,
            'salary'        => $salary,
            'status'        => 'active',
            'photo'         => $user->photo,
        ]);

        // Supprimer les données temporaires
        $user->update(['temp_data' => null]);

        // Notifier l'utilisateur
        \App\Models\Notification::create([
            'user_id' => $user->id,
            'type' => 'success',
            'title' => 'Compte approuvé',
            'message' => 'Votre compte a été approuvé par l\'administrateur. Vous pouvez maintenant utiliser le système.',
        ]);

        return response()->json([
            'message' => 'Utilisateur approuvé avec succès',
            'user' => $user,
            'employee' => $employee
        ]);
    }

    public function createManager(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $request->validate([
            'name'          => 'required|string|max:255',
            'username'      => 'required|string|max:255|unique:users,username',
            'password'      => 'required|string|min:6',
            'department_id' => 'required|exists:departments,id',
            'phone'         => 'nullable|string|max:20',
            'address'       => 'nullable|string|max:500',
            'birth_date'    => 'nullable|date',
        ]);

        $user = User::create([
            'name'          => $request->name,
            'username'      => $request->username,
            'email'         => $request->username . '@manager.local', // email fictif unique
            'password'      => Hash::make($request->password),
            'role'          => 'manager',
            'department_id' => $request->department_id,
            'phone'         => $request->phone,
            'address'       => $request->address,
            'birth_date'    => $request->birth_date,
            'approved'      => true,
            'temp_data'     => json_encode(['salary' => $request->input('salary', 0)]),
        ]);

        return response()->json([
            'message' => 'Manager créé avec succès',
            'user'    => $user,
        ], 201);
    }

    public function rejectUser(Request $request, $userId)
    {
        // Seulement les admins peuvent rejeter
        if ($request->user()->role !== 'admin') {
            return response()->json(['error' => 'Non autorisé'], 403);
        }

        $user = User::findOrFail($userId);
        
        // Notifier l'utilisateur
        \App\Models\Notification::create([
            'user_id' => $user->id,
            'type' => 'error',
            'title' => 'Compte rejeté',
            'message' => 'Votre demande d\'accès a été rejetée par l\'administrateur.',
        ]);

        // Supprimer l'utilisateur
        $user->delete();

        return response()->json([
            'message' => 'Utilisateur rejeté et supprimé'
        ]);
    }
}
