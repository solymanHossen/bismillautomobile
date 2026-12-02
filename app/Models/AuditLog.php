<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'actor_name',
        'actor_email',
        'actor_role',
        'event',
        'module',
        'auditable_type',
        'auditable_id',
        'description',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
            'created_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function retentionDays(): int
    {
        return max(1, (int) SystemSetting::getValue('audit_retention_days', '30'));
    }

    public static function pruneExpired(?int $days = null): int
    {
        $keepDays = max(1, $days ?? self::retentionDays());

        return self::query()
            ->where('created_at', '<', now()->subDays($keepDays))
            ->delete();
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'actorName' => $this->actor_name,
            'actorEmail' => $this->actor_email,
            'actorRole' => $this->actor_role,
            'event' => $this->event,
            'module' => $this->module,
            'description' => $this->description,
            'oldValues' => $this->old_values,
            'newValues' => $this->new_values,
            'ipAddress' => $this->ip_address,
            'userAgent' => $this->user_agent,
            'createdAt' => $this->created_at?->format('Y-m-d H:i:s'),
        ];
    }
}
