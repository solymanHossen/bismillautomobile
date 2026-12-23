<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class LedgerCategory extends Model
{
    use Auditable;

    public const ALLOWED_COLORS = ['emerald', 'rose', 'sky', 'amber', 'violet', 'orange', 'teal', 'slate'];

    protected $fillable = [
        'name',
        'slug',
        'color',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    public function auditModuleName(): string
    {
        return 'other_hisab_categories';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['name', 'color'];
    }

    public function entries(): HasMany
    {
        return $this->hasMany(LedgerEntry::class, 'category_id');
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('name');
    }

    public static function makeUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'category';
        $slug = $base;
        $suffix = 2;

        while (
            self::query()
                ->where('slug', $slug)
                ->when($ignoreId !== null, fn (Builder $q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'color' => in_array($this->color, self::ALLOWED_COLORS, true) ? $this->color : 'slate',
            'sortOrder' => (int) $this->sort_order,
            'entriesCount' => (int) ($this->entries_count ?? 0),
        ];
    }
}
