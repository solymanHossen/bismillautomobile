<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VaultAttachment extends Model
{
    use HasUuids;

    protected $fillable = ['original_name', 'path', 'mime_type', 'size'];

    protected $hidden = ['path', 'original_name'];

    public function uniqueIds(): array
    {
        return ['public_id'];
    }

    protected function casts(): array
    {
        return ['original_name' => 'encrypted', 'size' => 'integer'];
    }

    public function entry(): BelongsTo
    {
        return $this->belongsTo(VaultEntry::class, 'vault_entry_id');
    }
}
