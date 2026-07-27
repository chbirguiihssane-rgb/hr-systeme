<?php

namespace App\Http\Controllers;

use App\Models\Message;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function sendMessage(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'topic' => 'required|string',
            'message' => 'required|string',
        ]);

        try {
            // Sauvegarder le message dans la base de données
            $message = Message::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Message envoyé avec succès!',
                'data' => $message
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'envoi du message'
            ], 500);
        }
    }
}
