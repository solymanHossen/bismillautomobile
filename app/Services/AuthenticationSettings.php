<?php

namespace App\Services;

use App\Models\SystemSetting;

class AuthenticationSettings
{
    public static function isEmailVerificationEnabled(): bool
    {
        return SystemSetting::getValue('email_verification_enabled', '1') === '1';
    }

    public static function setEmailVerificationEnabled(bool $enabled): void
    {
        SystemSetting::setValue('email_verification_enabled', $enabled ? '1' : '0');
    }
}
