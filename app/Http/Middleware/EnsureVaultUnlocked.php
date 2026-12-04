<?php

namespace App\Http\Middleware;

use App\Models\VaultEntry;
use App\Services\Vault\VaultSession;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class EnsureVaultUnlocked
{
    public function handle(Request $request, Closure $next): Response
    {
        Gate::authorize('viewAny', VaultEntry::class);

        if (! VaultSession::isUnlocked($request)) {
            VaultSession::lock($request);
            Inertia::clearHistory();

            if ($request->expectsJson()) {
                return response()->json(['message' => 'Unlock the vault to continue.', 'unlockUrl' => route('admin.vault.unlock')], 423);
            }

            return to_route('admin.vault.unlock');
        }

        return $next($request);
    }
}
