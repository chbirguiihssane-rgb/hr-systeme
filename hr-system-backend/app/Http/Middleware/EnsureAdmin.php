<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user('admin') ?? $request->user('sanctum');

        if (!$user || $user->role !== 'admin') {
            return response()->json(['error' => 'Accès réservé aux administrateurs.'], 403);
        }

        return $next($request);
    }
}
