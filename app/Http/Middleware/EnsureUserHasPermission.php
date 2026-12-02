<?php

namespace App\Http\Middleware;

use App\Models\RolePermission;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (! $user || ! RolePermission::hasPermission($user->role, $permission)) {
            abort(403, 'Unauthorized permission access.');
        }

        return $next($request);
    }
}
