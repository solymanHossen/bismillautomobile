<?php

namespace App\Models;

use App\Enums\UserRole;
use App\Notifications\EmailVerificationOtpNotification;
use App\Traits\Auditable;
use Carbon\Carbon;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use Auditable, HasFactory, Notifiable;

    public function auditModuleName(): string
    {
        return 'roles';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['name', 'email', 'role'];
    }

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'google_id',
        'avatar',
        'phone',
        'role',
        'password',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'notification_seen_at' => 'array',
        ];
    }

    public function sendEmailVerificationNotification(): void
    {
        $otp = EmailOtp::issue($this->email, 'verify_email');
        $this->notify(new EmailVerificationOtpNotification($otp));
    }

    public function notificationSeenAt(string $category): ?Carbon
    {
        $timestamps = $this->notification_seen_at ?? [];
        $raw = $timestamps[$category] ?? null;

        return $raw ? Carbon::parse($raw) : null;
    }

    /**
     * Record the current timestamp as seen for one or more notification categories.
     *
     * @param  string|list<string>  $categories
     */
    public function markNotificationCategorySeen(string|array $categories): void
    {
        $list = is_array($categories) ? $categories : [$categories];
        $timestamps = $this->notification_seen_at ?? [];
        $now = now()->toIso8601String();

        foreach ($list as $category) {
            $timestamps[$category] = $now;
        }

        $this->notification_seen_at = $timestamps;
        $this->saveQuietly();
    }

    public function hasRole(UserRole|string ...$roles): bool
    {
        $currentRole = $this->role instanceof UserRole ? $this->role->value : (string) $this->role;

        foreach ($roles as $role) {
            $expected = $role instanceof UserRole ? $role->value : $role;
            if ($currentRole === $expected) {
                return true;
            }
        }

        return false;
    }

    public function isSuperAdmin(): bool
    {
        return $this->hasRole(UserRole::SuperAdmin);
    }

    public function isStaff(): bool
    {
        return $this->hasRole(UserRole::Staff);
    }

    public function isCustomer(): bool
    {
        return $this->hasRole(UserRole::Customer);
    }

    public function homeRoute(): string
    {
        return $this->isCustomer()
            ? route('customer.account', absolute: false)
            : route('dashboard', absolute: false);
    }
}
