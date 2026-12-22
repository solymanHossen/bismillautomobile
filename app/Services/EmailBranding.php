<?php

namespace App\Services;

class EmailBranding
{
    /**
     * Build unified, dynamic brand metadata for all transactional emails.
     *
     * Never uses CID attachments ($message->embed), preventing Gmail attachment chips
     * like "97c257b1-0f6a-...". Only returns a hosted logo URL when publicly reachable
     * over HTTP(S) (non-localhost) in an email-universal format (PNG/JPG/GIF).
     *
     * @return array{
     *     appName: string,
     *     logoUrl: ?string,
     *     logoAlt: string,
     *     location: string,
     *     workshopPhone: string,
     *     workshopPhoneHref: string,
     *     rentalPhone: string,
     *     rentalPhoneHref: string,
     *     copyright: string,
     *     appUrl: string,
     * }
     */
    public static function data(): array
    {
        $footer = SiteSettings::getFooterConfig();
        $workshopPhone = (string) ($footer['workshopPhone'] ?? SiteSettings::DEFAULTS['footer_workshop_phone']);
        $rentalPhone = (string) ($footer['rentalPhone'] ?? SiteSettings::DEFAULTS['footer_rental_phone']);

        return [
            'appName' => (string) config('app.name', 'Bismillah Automobile'),
            'logoUrl' => self::resolvePublicLogoUrl((string) ($footer['brandLogo'] ?? '')),
            'logoAlt' => (string) ($footer['brandLogoAlt'] ?? 'Bismillah Automobile & Servicing Center'),
            'location' => (string) ($footer['location'] ?? SiteSettings::DEFAULTS['footer_location']),
            'workshopPhone' => $workshopPhone,
            'workshopPhoneHref' => self::toTelHref($workshopPhone),
            'rentalPhone' => $rentalPhone,
            'rentalPhoneHref' => self::toTelHref($rentalPhone),
            'copyright' => (string) ($footer['copyright'] ?? SiteSettings::DEFAULTS['footer_copyright']),
            'appUrl' => rtrim((string) config('app.url', 'http://localhost'), '/'),
        ];
    }

    /**
     * Resolve a publicly reachable, email-client-safe (JPG/PNG) logo URL.
     * Returns null on localhost/private dev hosts so the layout cleanly falls back
     * to the pure-HTML automotive crest without broken images or CID attachments.
     */
    public static function resolvePublicLogoUrl(string $configuredLogo = ''): ?string
    {
        $explicit = trim((string) config('mail.logo_url', ''));
        if ($explicit !== '' && self::isPublicHttpUrl($explicit)) {
            return $explicit;
        }

        $configured = trim($configuredLogo);

        // External hosted image (must be email-safe format, not .webp)
        if ($configured !== '' && self::isPublicHttpUrl($configured) && ! self::isWebp($configured)) {
            return $configured;
        }

        $appUrl = rtrim((string) config('app.url', ''), '/');
        if (! self::isPublicHttpUrl($appUrl)) {
            return null;
        }

        // If configured logo is a local email-safe PNG/JPG that exists, use it
        if ($configured !== '' && ! self::isWebp($configured)) {
            $localPath = self::resolveLocalFilePath($configured);
            if ($localPath !== null && is_file($localPath)) {
                return $appUrl.'/'.ltrim($configured, '/');
            }
        }

        // If configured logo is a local .webp, convert/cache a crisp PNG sibling for universal email support
        if ($configured !== '' && self::isWebp($configured)) {
            $pngPublicPath = self::ensureEmailPngFromWebp($configured);
            if ($pngPublicPath !== null) {
                return $appUrl.'/'.ltrim($pngPublicPath, '/');
            }
        }

        // Reliable universal JPEG fallback shipped in public/images/main-logo.jpg
        if (is_file(public_path('images/main-logo.jpg'))) {
            return $appUrl.'/images/main-logo.jpg';
        }

        return null;
    }

    private static function isPublicHttpUrl(string $url): bool
    {
        if (! str_starts_with($url, 'http://') && ! str_starts_with($url, 'https://')) {
            return false;
        }

        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        if ($host === '' || $host === 'localhost' || $host === '127.0.0.1' || $host === '::1') {
            return false;
        }

        if (str_ends_with($host, '.test') || str_ends_with($host, '.local') || str_ends_with($host, '.localhost')) {
            return false;
        }

        return true;
    }

    private static function isWebp(string $path): bool
    {
        $clean = strtolower((string) parse_url($path, PHP_URL_PATH));

        return str_ends_with($clean, '.webp');
    }

    private static function resolveLocalFilePath(string $publicPath): ?string
    {
        if (str_starts_with($publicPath, '/storage/')) {
            return storage_path('app/public/'.substr($publicPath, strlen('/storage/')));
        }

        if (str_starts_with($publicPath, '/')) {
            return public_path(ltrim($publicPath, '/'));
        }

        return null;
    }

    private static function ensureEmailPngFromWebp(string $webpPublicPath): ?string
    {
        if (! function_exists('imagecreatefromwebp') || ! function_exists('imagepng')) {
            return null;
        }

        $sourcePath = self::resolveLocalFilePath($webpPublicPath);
        if ($sourcePath === null || ! is_file($sourcePath)) {
            return null;
        }

        $hash = substr(md5($sourcePath.'|'.filemtime($sourcePath)), 0, 12);
        $targetRelative = "branding/logo/email-{$hash}.png";
        $targetPath = storage_path('app/public/'.$targetRelative);

        if (is_file($targetPath)) {
            return '/storage/'.$targetRelative;
        }

        try {
            $img = @imagecreatefromwebp($sourcePath);
            if (! $img) {
                return null;
            }

            $srcW = imagesx($img);
            $srcH = imagesy($img);
            $maxW = 360;

            if ($srcW > $maxW && $srcW > 0 && $srcH > 0) {
                $dstW = $maxW;
                $dstH = (int) round(($srcH / $srcW) * $dstW);
                $resized = imagecreatetruecolor($dstW, $dstH);
                if ($resized) {
                    imagealphablending($resized, false);
                    imagesavealpha($resized, true);
                    imagecopyresampled($resized, $img, 0, 0, 0, 0, $dstW, $dstH, $srcW, $srcH);
                    imagedestroy($img);
                    $img = $resized;
                }
            }

            $dir = dirname($targetPath);
            if (! is_dir($dir)) {
                mkdir($dir, 0755, true);
            }

            imagepng($img, $targetPath, 7);
            imagedestroy($img);

            return is_file($targetPath) ? '/storage/'.$targetRelative : null;
        } catch (\Throwable $e) {
            report($e);

            return null;
        }
    }

    public static function toTelHref(string $phone): string
    {
        $digits = preg_replace('/[^0-9]/', '', $phone) ?? '';
        if ($digits === '') {
            return 'tel:+8801723955460';
        }
        if (str_starts_with($digits, '880')) {
            return 'tel:+'.$digits;
        }
        if (str_starts_with($digits, '0')) {
            return 'tel:+88'.$digits;
        }

        return 'tel:'.$digits;
    }
}
