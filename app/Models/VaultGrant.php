<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VaultGrant extends Model
{
    protected $fillable = ['role', 'user_id', 'can_view', 'can_reveal', 'can_download'];

    protected function casts(): array
    {
        return ['user_id' => 'integer', 'can_view' => 'boolean', 'can_reveal' => 'boolean', 'can_download' => 'boolean'];
    }

    public function scopeForUser(Builder $query, User $user): Builder
    {
        return $query->where(function (Builder $query) use ($user): void {
            $query->where('user_id', $user->id);
            if ($user->role !== null) {
                $query->orWhere('role', $user->role->value);
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
