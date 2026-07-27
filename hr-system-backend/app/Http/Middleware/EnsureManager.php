<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureManager
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user('manager') ?? $request->user('sanctum');

        if (!$user || $user->role !== 'manager') {
            return response()->json(['error' => 'Accès réservé aux managers.'], 403);
        }

        return $next($request);
    }
}
