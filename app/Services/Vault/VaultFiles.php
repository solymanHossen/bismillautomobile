<?php

namespace App\Services\Vault;

use App\Models\VaultAttachment;
use App\Models\VaultEntry;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class VaultFiles
{
    public static function add(VaultEntry $entry, UploadedFile $file): VaultAttachment
    {
        $path = $entry->public_id.'/'.Str::uuid().'.enc';
        $name = mb_convert_encoding($file->getClientOriginalName(), 'UTF-8', 'UTF-8');
        $name = preg_replace('/[\x00-\x1f\x7f]/u', '', str_replace(['/', '\\'], '_', $name));
        Storage::disk('vault')->put($path, Crypt::encryptString($file->getContent()));

        try {
            return $entry->attachments()->create([
                'path' => $path,
                'original_name' => $name ?: 'document',
                'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
                'size' => $file->getSize(),
            ]);
        } catch (Throwable $exception) {
            Storage::disk('vault')->delete($path);
            throw $exception;
        }
    }

    public static function read(VaultAttachment $attachment): string
    {
        abort_unless(Storage::disk('vault')->exists($attachment->path), 404);

        return Crypt::decryptString(Storage::disk('vault')->get($attachment->path));
    }

    /** @param array<string, mixed> $data */
    public static function payload(array $data, ?VaultEntry $entry = null): array
    {
        $password = $entry?->payload['password'] ?? '';
        if ($data['clear_password'] ?? false) {
            $password = '';
        } elseif (filled($data['password'] ?? null)) {
            $password = $data['password'];
        }

        return [
            'username' => $data['username'] ?? '',
            'password' => $password,
            'website' => $data['website'] ?? '',
            'notes' => $data['notes'] ?? '',
        ];
    }
}
