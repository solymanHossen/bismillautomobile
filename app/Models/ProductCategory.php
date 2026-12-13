<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class ProductCategory extends Model
{
    use Auditable;

    public function auditModuleName(): string
    {
        return 'product_categories';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['name', 'slug'];
    }

    protected $fillable = [
        'name',
        'slug',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }

    public static function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name);
        if ($base === '') {
            $base = 'category-'.Str::lower(Str::random(6));
        }
        $base = Str::limit($base, 105, '');

        $slug = $base;
        $counter = 2;

        while (
            static::query()
                ->where('slug', $slug)
                ->when($ignoreId !== null, fn (Builder $q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    /**
     * Build category payloads with live product usage counts & sample product names for admin UI.
     *
     * @return Collection<int, array{id: int, name: string, slug: string, sortOrder: int, itemsCount: int, itemNames: list<string>}>
     */
    public static function listForAdmin(): Collection
    {
        $productsByCategory = Product::query()
            ->ordered()
            ->get(['id', 'category', 'name'])
            ->groupBy('category');

        return static::query()
            ->ordered()
            ->get()
            ->map(function (self $category) use ($productsByCategory): array {
                /** @var Collection<int, Product> $matchedProducts */
                $matchedProducts = $productsByCategory->get($category->name, collect());

                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'sortOrder' => $category->sort_order,
                    'itemsCount' => $matchedProducts->count(),
                    'itemNames' => $matchedProducts->pluck('name')->take(6)->values()->all(),
                ];
            })
            ->values();
    }
}
