<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class AuditLogger
{
    /** @var list<string> */
    private const REDACTED_KEYS = [
        'password',
        'remember_token',
        'updated_at',
        'created_at',
    ];

    /**
     * Record a storage-optimized audit log entry.
     *
     * @param  array<string, mixed>|null  $oldValues
     * @param  array<string, mixed>|null  $newValues
     */
    public static function log(
        string $event,
        string $module,
        string $description,
        ?Model $auditable = null,
        ?array $oldValues = null,
        ?array $newValues = null,
    ): void {
        $request = app()->bound('request') ? request() : null;
        $user = $request?->user();
        $role = $user?->role instanceof UserRole ? $user->role->value : ($user?->role ? (string) $user->role : null);

        AuditLog::create([
            'user_id' => $user?->id,
            'actor_name' => $user?->name ?? 'System / Guest',
            'actor_email' => $user?->email,
            'actor_role' => $role,
            'event' => $event,
            'module' => $module,
            'auditable_type' => $auditable ? $auditable::class : null,
            'auditable_id' => $auditable?->getKey(),
            'description' => Str::limit($description, 250),
            'old_values' => self::sanitize($oldValues),
            'new_values' => self::sanitize($newValues),
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent() ? Str::limit((string) $request->userAgent(), 250) : null,
            'created_at' => now(),
        ]);

        // Lightweight opportunistic auto-prune (1 in 25 writes) to keep DB storage lean.
        if (random_int(1, 25) === 1) {
            AuditLog::pruneExpired();
        }
    }

    /**
     * @param  array<string, mixed>|null  $values
     * @return array<string, mixed>|null
     */
    private static function sanitize(?array $values): ?array
    {
        if (! $values) {
            return null;
        }

        $filtered = collect($values)
            ->reject(fn ($_, $key) => in_array((string) $key, self::REDACTED_KEYS, true))
            ->map(function ($val) {
                if (is_string($val) && mb_strlen($val) > 300) {
                    return Str::limit($val, 300);
                }

                return $val;
            })
            ->all();

        return $filtered === [] ? null : $filtered;
    }
}
