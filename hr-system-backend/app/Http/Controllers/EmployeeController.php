<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function index()
    {
        $employees = Employee::with(['department', 'position'])->get();
        return response()->json($employees);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'cin' => 'required|string|unique:employees',
            'birth_date' => 'required|date',
            'phone' => 'required|string',
            'address' => 'required|string',
            'hire_date' => 'required|date',
            'department_id' => 'nullable|exists:departments,id',
            'position_id' => 'nullable|exists:positions,id',
            'salary' => 'required|numeric',
            'status' => 'string',
            'photo' => 'nullable|string|max:500',
            'photo_file' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        // Gérer le téléchargement de la photo
        if ($request->hasFile('photo_file')) {
            $file = $request->file('photo_file');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/employees'), $filename);
            $validated['photo'] = '/uploads/employees/' . $filename;
        }

        $employee = Employee::create($validated);
        return response()->json($employee, 201);
    }

    public function show(Employee $employee)
    {
        return response()->json($employee->load(['department', 'position']));
    }

    public function update(Request $request, Employee $employee)
    {
        $validated = $request->validate([
            'first_name' => 'string|max:255',
            'last_name' => 'string|max:255',
            'email' => 'nullable|email|max:255',
            'cin' => 'string|unique:employees,cin,' . $employee->id,
            'birth_date' => 'date',
            'phone' => 'string',
            'address' => 'string',
            'hire_date' => 'date',
            'department_id' => 'nullable|exists:departments,id',
            'position_id' => 'nullable|exists:positions,id',
            'salary' => 'numeric',
            'status' => 'string',
            'photo' => 'nullable|string|max:500',
            'photo_file' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        // Gérer le téléchargement de la photo
        if ($request->hasFile('photo_file')) {
            // Supprimer l'ancienne photo si elle existe
            if ($employee->photo && file_exists(public_path($employee->photo))) {
                unlink(public_path($employee->photo));
            }
            
            $file = $request->file('photo_file');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/employees'), $filename);
            $validated['photo'] = '/uploads/employees/' . $filename;
        }

        $employee->update($validated);
        return response()->json($employee);
    }

    public function destroy(Employee $employee)
    {
        // Supprimer aussi le compte utilisateur lié (par email) pour bloquer la connexion
        \App\Models\User::where('email', $employee->email)->delete();
        $employee->delete();
        return response()->json(['message' => 'Employé supprimé avec succès']);
    }
}
