<?php

namespace App\Services\Vault;

class VaultUploadLimits
{
    private static function phpBytes(string $name): int
    {
        $bytes = (int) ini_parse_quantity((string) ini_get($name));

        return $bytes > 0 ? $bytes : PHP_INT_MAX;
    }

    public static function fileKilobytes(): int
    {
        return max(1, (int) floor(min(
            (int) config('vault.max_file_kilobytes') * 1024,
            self::phpBytes('upload_max_filesize'),
            self::requestBytes(),
        ) / 1024));
    }

    private static function requestBytes(): int
    {
        // Leave room for metadata and multipart headers before PHP's POST limit.
        return max(1024, self::phpBytes('post_max_size') - 256 * 1024);
    }

    public static function toFrontend(): array
    {
        return [
            'maxFiles' => (int) config('vault.max_files'),
            'maxMegabytes' => round(self::fileKilobytes() / 1024, 2),
            'maxTotalMegabytes' => round(min(self::requestBytes(), self::fileKilobytes() * 1024 * (int) config('vault.max_files')) / (1024 * 1024), 2),
        ];
    }
}
