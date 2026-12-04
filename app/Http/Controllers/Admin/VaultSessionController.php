<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\VaultEntry;
use App\Services\AuditLogger;
use App\Services\Vault\VaultSession;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class VaultSessionController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        Gate::authorize('viewAny', VaultEntry::class);

        return VaultSession::isUnlocked($request)
            ? to_route('admin.vault.index')
            : Inertia::render('admin/vault/unlock', ['unlockMinutes' => (int) config('vault.unlock_seconds') / 60]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('viewAny', VaultEntry::class);
        $request->validate(['password' => ['required', 'string', 'max:1024']]);

        if (! Hash::check($request->string('password')->toString(), $request->user()->getAuthPassword())) {
            AuditLogger::log(event: 'unlock_failed', module: 'vault', description: 'Vault password confirmation failed');
            throw ValidationException::withMessages(['password' => 'The password does not match your account password.']);
        }

        VaultSession::unlock($request);
        AuditLogger::log(event: 'unlocked', module: 'vault', description: 'Unlocked the secure vault');

        return to_route('admin.vault.index');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Gate::authorize('viewAny', VaultEntry::class);
        VaultSession::lock($request);
        Inertia::clearHistory();
        AuditLogger::log(event: 'locked', module: 'vault', description: 'Locked the secure vault');

        return to_route('admin.vault.unlock');
    }
}
