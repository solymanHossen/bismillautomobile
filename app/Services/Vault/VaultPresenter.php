<?php

namespace App\Services\Vault;

use App\Models\User;
use App\Models\VaultAttachment;
use App\Models\VaultEntry;

class VaultPresenter
{
    public static function entry(VaultEntry $entry, User $user): array
    {
        return [
            'id' => $entry->public_id,
            'title' => $entry->title,
            'kind' => $entry->kind,
            'category' => $entry->category,
            'updatedAt' => $entry->updated_at->toIso8601String(),
            'filesCount' => $entry->attachments_count ?? $entry->attachments()->count(),
            'permissions' => VaultAccess::permissions($user, $entry),
            'sharedRoles' => $user->isSuperAdmin() ? $entry->grants->whereNotNull('role')->where('can_view', true)->pluck('role')->values() : [],
            'sharedUsersCount' => $user->isSuperAdmin() ? (int) ($entry->shared_users_count ?? $entry->grants()->whereNotNull('user_id')->where('can_view', true)->count()) : 0,
        ];
    }

    public static function attachment(VaultAttachment $attachment, VaultEntry $entry, bool $canDownload): array
    {
        $url = route('admin.vault.files.show', ['entry' => $entry->public_id, 'attachment' => $attachment->public_id], false);
        $isImage = in_array($attachment->mime_type, ['image/jpeg', 'image/png', 'image/webp'], true);

        return [
            'id' => $attachment->public_id,
            'name' => $attachment->original_name,
            'mimeType' => $attachment->mime_type,
            'size' => $attachment->size,
            'isImage' => $isImage,
            'downloadUrl' => $canDownload ? $url : null,
            'previewUrl' => $canDownload && $isImage ? $url.'?preview=1' : null,
        ];
    }
}
