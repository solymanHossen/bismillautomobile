<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class EmailOtp extends Model
{
    public const MAX_ATTEMPTS = 5;

    public const EXPIRY_MINUTES = 10;

    protected $fillable = [
        'email',
        'purpose',
        'code_hash',
        'attempts',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'attempts' => 'integer',
            'expires_at' => 'datetime',
        ];
    }

    public static function issue(string $email, string $purpose): string
    {
        $normalizedEmail = strtolower(trim($email));

        // Invalidate any previous unused OTPs for this email & purpose.
        static::query()
            ->where('email', $normalizedEmail)
            ->where('purpose', $purpose)
            ->delete();

        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        static::create([
            'email' => $normalizedEmail,
            'purpose' => $purpose,
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(self::EXPIRY_MINUTES),
        ]);

        return $code;
    }

    public static function verify(string $email, string $purpose, string $code): bool
    {
        $normalizedEmail = strtolower(trim($email));
        $record = static::query()
            ->where('email', $normalizedEmail)
            ->where('purpose', $purpose)
            ->latest()
            ->first();

        if (! $record) {
            return false;
        }

        if ($record->expires_at->isPast() || $record->attempts >= self::MAX_ATTEMPTS) {
            $record->delete();

            return false;
        }

        if (! Hash::check(trim($code), $record->code_hash)) {
            $record->increment('attempts');

            return false;
        }

        $record->delete();

        return true;
    }
}
