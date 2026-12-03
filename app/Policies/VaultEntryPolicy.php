<?php

namespace App\Policies;

use App\Models\User;
use App\Models\VaultEntry;
use App\Services\Vault\VaultAccess;

class VaultEntryPolicy
{
    public function viewAny(User $user): bool
    {
        return VaultAccess::canEnter($user);
    }

    public function view(User $user, VaultEntry $entry): bool
    {
        return VaultAccess::permissions($user, $entry)['view'];
    }

    public function reveal(User $user, VaultEntry $entry): bool
    {
        return VaultAccess::permissions($user, $entry)['reveal'];
    }

    public function download(User $user, VaultEntry $entry): bool
    {
        return VaultAccess::permissions($user, $entry)['download'];
    }

    public function create(User $user): bool
    {
        return $user->isSuperAdmin();
    }

    public function update(User $user, VaultEntry $entry): bool
    {
        return $user->isSuperAdmin();
    }

    public function delete(User $user, VaultEntry $entry): bool
    {
        return $user->isSuperAdmin();
    }
}
