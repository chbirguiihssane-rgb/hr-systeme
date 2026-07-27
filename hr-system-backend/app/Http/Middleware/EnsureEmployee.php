<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureEmployee
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user('employee') ?? $request->user('sanctum');

        if (!$user || $user->role !== 'employee') {
            return response()->json(['error' => 'Accès réservé aux employés.'], 403);
        }

        return $next($request);
    }
}
