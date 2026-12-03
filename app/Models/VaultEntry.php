<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VaultEntry extends Model
{
    use HasUuids;

    protected $fillable = ['title', 'kind', 'category', 'payload', 'created_by'];

    protected $hidden = ['payload'];

    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    protected function casts(): array
    {
        return ['payload' => 'encrypted:array'];
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(VaultAttachment::class);
    }

    public function grants(): HasMany
    {
        return $this->hasMany(VaultGrant::class);
    }
}
