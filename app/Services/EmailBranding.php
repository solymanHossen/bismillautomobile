<?php

namespace App\Services;

use Illuminate\Mail\Message;

class EmailBranding
{
    /**
     * Build unified brand metadata for all transactional emails using the site's
     * main dynamic Brand Logo (from Admin → Website Settings).
     *
     * - On public domains: serves the site's main logo via a clean public HTTPS URL (zero inline attachments).
     * - On localhost/private dev hosts: resolves a compact (~15-20 KB) JPEG/PNG version of the site's main logo
     *   for clean inline embedding with a valid standard filename (`bismillah-logo.jpg`), avoiding Rspamd triggers.
     * - If no logo file is available at all: templates fall back to the pure-HTML BA automotive crest.
     *
     * @return array{
     *     appName: string,
     *     logoUrl: ?string,
     *     logoLocalPath: ?string,
     *     logoAlt: string,
     *     location: string,
     *     workshopPhone: string,
     *     workshopPhoneHref: string,
     *     rentalPhone: string,
     *     rentalPhoneHref: string,
     *     copyright: string,
     *     appUrl: string,
     *     hasPublicUrl: bool,
     * }
     */
    public static function data(): array
    {
        $footer = SiteSettings::getFooterConfig();
        $workshopPhone = (string) ($footer['workshopPhone'] ?? SiteSettings::DEFAULTS['footer_workshop_phone']);
        $rentalPhone = (string) ($footer['rentalPhone'] ?? SiteSettings::DEFAULTS['footer_rental_phone']);
        $publicBaseUrl = self::resolvePublicBaseUrl();

        $mainLogo = (string) ($footer['brandLogo'] ?? SiteSettings::DEFAULTS['brand_logo']);
        $emailLogoCompanion = (string) ($footer['brandLogoEmail'] ?? '');

        return [
            'appName' => (string) config('app.name', 'Bismillah Automobile'),
            'logoUrl' => self::resolveMainLogoUrl(
                mainLogo: $mainLogo,
                emailLogoCompanion: $emailLogoCompanion,
                publicBaseUrl: $publicBaseUrl,
            ),
            'logoLocalPath' => self::resolveEmailSafeLocalLogoPath(
                mainLogo: $mainLogo,
                emailLogoCompanion: $emailLogoCompanion,
            ),
            'logoAlt' => (string) ($footer['brandLogoAlt'] ?? 'Bismillah Automobile & Servicing Center'),
            'location' => (string) ($footer['location'] ?? SiteSettings::DEFAULTS['footer_location']),
            'workshopPhone' => $workshopPhone,
            'workshopPhoneHref' => self::toTelHref($workshopPhone),
            'rentalPhone' => $rentalPhone,
            'rentalPhoneHref' => self::toTelHref($rentalPhone),
            'copyright' => (string) ($footer['copyright'] ?? SiteSettings::DEFAULTS['footer_copyright']),
            'appUrl' => $publicBaseUrl ?? rtrim((string) config('app.url', 'http://localhost'), '/'),
            'hasPublicUrl' => $publicBaseUrl !== null,
        ];
    }

    /**
     * Resolve the exact <img src="..."> value for a rendered email message.
     *
     * @param  array<string, mixed>  $brand
     */
    public static function resolveLogoSrc(?object $message, array $brand): ?string
    {
        if (! empty($brand['logoUrl']) && is_string($brand['logoUrl'])) {
            return $brand['logoUrl'];
        }

        $localFile = $brand['logoLocalPath'] ?? null;
        if ($message instanceof Message && is_string($localFile) && is_file($localFile)) {
            $bytes = @file_get_contents($localFile);
            if ($bytes !== false && $bytes !== '') {
                $lower = strtolower($localFile);
                $isJpeg = str_ends_with($lower, '.jpg') || str_ends_with($lower, '.jpeg');
                $filename = $isJpeg ? 'bismillah-logo.jpg' : 'bismillah-logo.png';
                $mime = $isJpeg ? 'image/jpeg' : 'image/png';

                return $message->embedData($bytes, $filename, $mime);
            }
        }

        return null;
    }

    /**
     * Resolve the site's main Brand Logo as a publicly reachable, email-client-safe URL.
     * Returns null on localhost/private hosts.
     */
    public static function resolveMainLogoUrl(
        string $mainLogo = '',
        string $emailLogoCompanion = '',
        ?string $publicBaseUrl = null,
    ): ?string {
        $configured = trim($mainLogo);
        $companion = trim($emailLogoCompanion);

        if ($configured !== '' && self::isPublicHttpUrl($configured)) {
            return $configured;
        }

        $baseUrl = $publicBaseUrl ?? self::resolvePublicBaseUrl();
        if ($baseUrl === null) {
            return null;
        }

        if ($companion !== '') {
            if (self::isPublicHttpUrl($companion)) {
                return $companion;
            }
            $companionPath = self::resolveLocalFilePath($companion);
            if ($companionPath !== null && is_file($companionPath)) {
                return $baseUrl.'/'.ltrim($companion, '/');
            }
        }

        if ($configured !== '' && ! self::isWebp($configured)) {
            $localPath = self::resolveLocalFilePath($configured);
            if ($localPath !== null && is_file($localPath)) {
                return $baseUrl.'/'.ltrim($configured, '/');
            }
        }

        if ($configured !== '' && self::isWebp($configured)) {
            $convertedPublicPath = self::ensureEmailImageFromWebp($configured);
            if ($convertedPublicPath !== null) {
                return $baseUrl.'/'.ltrim($convertedPublicPath, '/');
            }
        }

        if (is_file(public_path('images/main-logo.jpg'))) {
            return $baseUrl.'/images/main-logo.jpg';
        }

        return null;
    }

    /**
     * Resolve a compact local email-safe JPG/PNG file path for the site's main Brand Logo.
     */
    public static function resolveEmailSafeLocalLogoPath(string $mainLogo = '', string $emailLogoCompanion = ''): ?string
    {
        $companion = trim($emailLogoCompanion);
        if ($companion !== '' && ! self::isPublicHttpUrl($companion)) {
            $companionPath = self::resolveLocalFilePath($companion);
            if ($companionPath !== null && is_file($companionPath)) {
                return $companionPath;
            }
        }

        $configured = trim($mainLogo);
        if ($configured !== '' && ! self::isPublicHttpUrl($configured)) {
            if (! self::isWebp($configured)) {
                $localPath = self::resolveLocalFilePath($configured);
                if ($localPath !== null && is_file($localPath)) {
                    return $localPath;
                }
            } else {
                $convertedPublicPath = self::ensureEmailImageFromWebp($configured);
                if ($convertedPublicPath !== null) {
                    $convertedLocalPath = self::resolveLocalFilePath($convertedPublicPath);
                    if ($convertedLocalPath !== null && is_file($convertedLocalPath)) {
                        return $convertedLocalPath;
                    }
                }
            }
        }

        $defaultPath = public_path('images/main-logo.jpg');

        return is_file($defaultPath) ? $defaultPath : null;
    }

    /**
     * Detect the live public site origin from the active HTTP request or APP_URL.
     */
    public static function resolvePublicBaseUrl(): ?string
    {
        if (! app()->runningInConsole() && app()->bound('request')) {
            try {
                $requestOrigin = rtrim((string) request()->getSchemeAndHttpHost(), '/');
                if (self::isPublicHttpUrl($requestOrigin)) {
                    return $requestOrigin;
                }
            } catch (\Throwable) {
                // Fall back to APP_URL
            }
        }

        $appUrl = rtrim((string) config('app.url', ''), '/');

        return self::isPublicHttpUrl($appUrl) ? $appUrl : null;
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

    /**
     * Convert a local dynamic .webp logo into a compact, email-universal 280px JPEG (~15 KB)
     * so both hosted URLs and local-dev inline embeds stay fast and spam-filter friendly.
     */
    private static function ensureEmailImageFromWebp(string $webpPublicPath): ?string
    {
        $sourcePath = self::resolveLocalFilePath($webpPublicPath);
        if ($sourcePath === null || ! is_file($sourcePath)) {
            return null;
        }

        $hash = substr(md5($sourcePath.'|'.filemtime($sourcePath)), 0, 12);
        $targetRelative = "branding/logo/email-{$hash}.jpg";
        $targetPath = storage_path('app/public/'.$targetRelative);

        if (is_file($targetPath)) {
            return '/storage/'.$targetRelative;
        }

        $dir = dirname($targetPath);
        if (! is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }

        // Strategy A: PHP GD (compact 280px JPEG on #000000 canvas)
        if (function_exists('imagecreatefromwebp') && function_exists('imagejpeg')) {
            try {
                $img = @imagecreatefromwebp($sourcePath);
                if ($img) {
                    $srcW = imagesx($img);
                    $srcH = imagesy($img);
                    $maxW = 280;
                    $dstW = ($srcW > $maxW && $srcW > 0) ? $maxW : max(1, $srcW);
                    $dstH = ($srcW > 0 && $srcH > 0) ? (int) round(($srcH / $srcW) * $dstW) : max(1, $srcH);

                    $canvas = imagecreatetruecolor($dstW, $dstH);
                    if ($canvas) {
                        $black = imagecolorallocate($canvas, 0, 0, 0);
                        imagefill($canvas, 0, 0, $black);
                        imagecopyresampled($canvas, $img, 0, 0, 0, 0, $dstW, $dstH, $srcW, $srcH);
                        imagejpeg($canvas, $targetPath, 86);
                        imagedestroy($canvas);
                    }
                    imagedestroy($img);

                    if (is_file($targetPath) && filesize($targetPath) > 0) {
                        return '/storage/'.$targetRelative;
                    }
                }
            } catch (\Throwable $e) {
                report($e);
            }
        }

        // Strategy B: PHP Imagick
        if (class_exists(\Imagick::class)) {
            try {
                $im = new \Imagick($sourcePath);
                $im->setImageBackgroundColor('#000000');
                $im = $im->mergeImageLayers(\Imagick::LAYERMETHOD_FLATTEN);
                if ($im->getImageWidth() > 280) {
                    $im->scaleImage(280, 0);
                }
                $im->setImageFormat('jpeg');
                $im->setImageCompressionQuality(86);
                $im->writeImage($targetPath);
                $im->clear();

                if (is_file($targetPath) && filesize($targetPath) > 0) {
                    return '/storage/'.$targetRelative;
                }
            } catch (\Throwable $e) {
                report($e);
            }
        }

        // Strategy C: Safe CLI fallback (ffmpeg) if shell exec is available
        if (function_exists('exec')) {
            $srcArg = escapeshellarg($sourcePath);
            $dstArg = escapeshellarg($targetPath);
            $out = [];
            $code = 1;
            @exec("ffmpeg -y -loglevel error -i {$srcArg} -vf \"scale='min(280,iw)':-1\" -q:v 4 {$dstArg} 2>/dev/null", $out, $code);
            if ($code === 0 && is_file($targetPath) && filesize($targetPath) > 0) {
                return '/storage/'.$targetRelative;
            }
        }

        return null;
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

    /**
     * Build a public-domain URL for email CTA buttons; returns null on localhost/127.0.0.1
     * so outbound SMTP filters (e.g. Hostinger Rspamd) never flag numeric-IP links as spam.
     *
     * @param  array<string, mixed>  $brand
     */
    public static function publicActionUrl(string $path, array $brand): ?string
    {
        if (empty($brand['hasPublicUrl']) || empty($brand['appUrl'])) {
            return null;
        }

        return rtrim((string) $brand['appUrl'], '/').'/'.ltrim($path, '/');
    }
}
