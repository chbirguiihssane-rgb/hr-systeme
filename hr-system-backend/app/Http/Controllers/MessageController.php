<?php

namespace App\Http\Controllers;

use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index()
    {
        $messages = Message::with('employee')->orderBy('created_at', 'desc')->get();
        return response()->json($messages);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'topic' => 'required|string',
            'message' => 'required|string',
            'employee_id' => 'nullable|exists:employees,id',
        ]);

        $message = Message::create($validated);
        return response()->json($message, 201);
    }

    public function show(Message $message)
    {
        return response()->json($message->load('employee'));
    }

    public function update(Request $request, Message $message)
    {
        $validated = $request->validate([
            'is_read' => 'boolean',
        ]);

        $message->update($validated);
        return response()->json($message);
    }

    public function destroy(Message $message)
    {
        $message->delete();
        return response()->json(['message' => 'Message supprimé avec succès']);
    }

    public function markAsRead(Message $message)
    {
        $message->update(['is_read' => true]);
        return response()->json($message);
    }
}
