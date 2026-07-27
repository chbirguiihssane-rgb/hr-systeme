<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\User;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index()
    {
        $departments = Department::with('manager')->withCount('employees')->get();
        return response()->json($departments);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'manager_id' => 'nullable|exists:users,id',
        ]);

        $department = Department::create($validated);
        return response()->json($department, 201);
    }

    public function show(Department $department)
    {
        return response()->json($department->load('manager'));
    }

    public function update(Request $request, Department $department)
    {
        $validated = $request->validate([
            'name' => 'string|max:255',
            'description' => 'nullable|string',
            'manager_id' => 'nullable|exists:users,id',
        ]);

        $department->update($validated);
        return response()->json($department);
    }

    public function destroy(Department $department)
    {
        $department->delete();
        return response()->json(['message' => 'Département supprimé avec succès']);
    }

    public function getManager($id)
    {
        $department = Department::with('manager')->find($id);
        $manager = $department ? $department->manager : null;

        // Si aucun manager n'est explicitement assigné au département,
        // prendre le premier utilisateur approuvé avec le rôle 'manager' dans ce département.
        if (!$manager) {
            $manager = User::where('department_id', $id)
                ->where('role', 'manager')
                ->where('approved', true)
                ->first();
        }

        return response()->json(['manager' => $manager]);
    }
}
