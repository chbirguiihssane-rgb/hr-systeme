<?php

namespace App\Http\Controllers;

use App\Models\Contract;
use Illuminate\Http\Request;

class ContractController extends Controller
{
    public function index()
    {
        $contracts = Contract::with('employee')->orderBy('created_at', 'desc')->get();
        return response()->json($contracts);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type'           => 'required|string',
            'start_date'     => 'required|date',
            'end_date'       => 'nullable|date',
            'status'         => 'nullable|in:active,expired,terminated',
            'signatory_type' => 'nullable|string',
            'signatory_name' => 'nullable|string|max:255',
            'contract_photo' => 'nullable|mimes:jpeg,png,jpg,gif,pdf|max:4096',
        ]);

        if ($request->hasFile('contract_photo')) {
            $file = $request->file('contract_photo');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/contracts'), $filename);
            $validated['contract_photo'] = '/uploads/contracts/' . $filename;
        }

        $validated['status'] = $validated['status'] ?? 'active';
        $contract = Contract::create($validated);
        return response()->json($contract->load('employee'), 201);
    }

    public function show(Contract $contract)
    {
        return response()->json($contract->load('employee'));
    }

    public function update(Request $request, Contract $contract)
    {
        $validated = $request->validate([
            'type'           => 'nullable|string',
            'start_date'     => 'nullable|date',
            'end_date'       => 'nullable|date',
            'status'         => 'nullable|in:active,expired,terminated',
            'signatory_type' => 'nullable|string',
            'signatory_name' => 'nullable|string|max:255',
            'contract_photo' => 'nullable|mimes:jpeg,png,jpg,gif,pdf|max:4096',
        ]);

        if ($request->hasFile('contract_photo')) {
            $file = $request->file('contract_photo');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/contracts'), $filename);
            $validated['contract_photo'] = '/uploads/contracts/' . $filename;
        }

        $contract->update($validated);
        return response()->json($contract->load('employee'));
    }

    public function destroy(Contract $contract)
    {
        $contract->delete();
        return response()->json(['message' => 'Contrat supprimé avec succès']);
    }
}
