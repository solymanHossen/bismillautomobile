<?php

namespace App\Services\Vault;

use App\Models\User;
use App\Models\VaultEntry;
use App\Models\VaultGrant;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Schema;

class VaultAccess
{
    public static function canEnter(User $user): bool
    {
        return $user->isSuperAdmin() || (Schema::hasTable('vault_grants') && VaultGrant::query()->forUser($user)->where('can_view', true)->exists());
    }

    public static function visibleEntries(User $user): Builder
    {
        return VaultEntry::query()->when(! $user->isSuperAdmin(), fn (Builder $query) => $query
            ->whereHas('grants', fn (Builder $grants) => $grants->forUser($user)->where('can_view', true)));
    }

    /** @return array{view: bool, reveal: bool, download: bool, manage: bool} */
    public static function permissions(User $user, VaultEntry $entry): array
    {
        if ($user->isSuperAdmin()) {
            return ['view' => true, 'reveal' => true, 'download' => true, 'manage' => true];
        }

        $role = $user->role?->value;
        $grants = $entry->relationLoaded('grants')
            ? $entry->grants->filter(fn (VaultGrant $grant) => $grant->user_id === $user->id || ($role !== null && $grant->role === $role))
            : $entry->grants()->forUser($user)->get();
        $grants = $grants->where('can_view', true);

        return [
            'view' => $grants->isNotEmpty(),
            'reveal' => $grants->contains('can_reveal', true),
            'download' => $grants->contains('can_download', true),
            'manage' => false,
        ];
    }
}
