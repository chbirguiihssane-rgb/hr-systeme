<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Employee;
use App\Models\User;

class EmployeeSeeder extends Seeder
{
    public function run(): void
    {
        // Créer un profil employé pour l'utilisateur employee@gmail.com
        $user = User::where('email', 'employee@gmail.com')->first();
        
        if ($user && !Employee::where('email', 'employee@gmail.com')->exists()) {
            Employee::create([
                'cin' => 'EMP001',
                'first_name' => 'Sanae',
                'last_name' => 'De',
                'email' => 'employee@gmail.com',
                'phone' => '0600000000',
                'address' => 'Casablanca, Maroc',
                'birth_date' => '1990-01-01',
                'hire_date' => now(),
                'department_id' => 1,
                'position_id' => 1,
                'salary' => 5000.00,
                'status' => 'active'
            ]);
        }
    }
}
