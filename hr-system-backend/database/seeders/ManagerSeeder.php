<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Department;
use Illuminate\Support\Facades\Hash;

class ManagerSeeder extends Seeder
{
    public function run(): void
    {
        // Récupérer tous les départements
        $departments = Department::all();
        
        foreach ($departments as $department) {
            // Créer un email basé sur le nom du département
            $email = strtolower(str_replace([' ', '\''], ['', ''], $department->name)) . '.manager@company.com';
            
            // Vérifier si le manager existe déjà
            $existingManager = User::where('email', $email)->first();
            
            if (!$existingManager) {
                User::create([
                    'name' => 'Manager ' . $department->name,
                    'email' => $email,
                    'password' => Hash::make('password'),
                    'role' => 'manager',
                    'department_id' => $department->id,
                    'approved' => false, // Les managers doivent être approuvés par l'admin
                ]);
            } else {
                // Mettre à jour le manager existant
                $existingManager->update([
                    'department_id' => $department->id,
                    'role' => 'manager',
                ]);
            }
        }
        
        // Mettre à jour le manager par défaut (manager@gmail.com) pour le département IT
        $defaultManager = User::where('email', 'manager@gmail.com')->first();
        if ($defaultManager) {
            $itDepartment = Department::where('name', 'IT')->first();
            if ($itDepartment) {
                $defaultManager->update([
                    'department_id' => $itDepartment->id,
                    'role' => 'manager',
                    // approved reste tel quel pour le manager de test
                ]);
            }
        }
    }
}
