<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        // Récupérer seulement les notifications de l'utilisateur connecté
        $notifications = Notification::where('user_id', $request->user()->id)
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($notifications);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'nullable|exists:users,id',
            'type' => 'required|in:info,warning,success,error',
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'link' => 'nullable|string',
        ]);

        $notification = Notification::create($validated);
        return response()->json($notification->load('user'), 201);
    }

    public function show(Notification $notification)
    {
        return response()->json($notification->load('user'));
    }

    public function update(Request $request, Notification $notification)
    {
        $validated = $request->validate([
            'user_id' => 'nullable|exists:users,id',
            'type' => 'in:info,warning,success,error',
            'title' => 'string|max:255',
            'message' => 'string',
            'is_read' => 'boolean',
            'link' => 'nullable|string',
        ]);

        $notification->update($validated);
        return response()->json($notification->load('user'));
    }

    public function destroy(Notification $notification)
    {
        $notification->delete();
        return response()->json(['message' => 'Notification supprimée avec succès']);
    }

    public function markAsRead(Notification $notification)
    {
        $notification->update(['is_read' => true]);
        return response()->json($notification);
    }

    public function markAllAsRead(Request $request)
    {
        // Marquer seulement les notifications de l'utilisateur connecté comme lues
        Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);
        return response()->json(['message' => 'Toutes les notifications ont été marquées comme lues']);
    }

    public function unreadCount(Request $request)
    {
        // Compter seulement les notifications non lues de l'utilisateur connecté
        $count = Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->count();
        return response()->json(['count' => $count]);
    }
}
