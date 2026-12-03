<?php

namespace App\Services\Vault;

use Illuminate\Http\Request;

class VaultSession
{
    public static function isUnlocked(Request $request): bool
    {
        $state = $request->session()->get('vault', []);

        return (int) ($state['user_id'] ?? 0) === (int) $request->user()?->id
            && (int) ($state['expires_at'] ?? 0) > now()->timestamp
            && hash_equals((string) ($state['password_fingerprint'] ?? ''), self::fingerprint($request));
    }

    public static function unlock(Request $request): void
    {
        $request->session()->migrate(true);
        $request->session()->put('vault', [
            'user_id' => $request->user()->id,
            'expires_at' => now()->timestamp + (int) config('vault.unlock_seconds'),
            'password_fingerprint' => self::fingerprint($request),
        ]);
    }

    public static function lock(Request $request): void
    {
        $request->session()->forget('vault');
    }

    private static function fingerprint(Request $request): string
    {
        return hash('sha256', (string) $request->user()?->getAuthPassword());
    }
}
