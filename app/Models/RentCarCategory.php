<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class RentCarCategory extends Model
{
    use Auditable;

    public function auditModuleName(): string
    {
        return 'rent_car_categories';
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
        $base = Str::limit($base, 70, '');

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
     * Build category payloads with live vehicle usage counts & sample model names for admin UI.
     *
     * @return Collection<int, array{id: int, name: string, slug: string, sortOrder: int, carsCount: int, carModels: list<string>}>
     */
    public static function listForAdmin(): Collection
    {
        $carsByCategory = RentCar::query()
            ->ordered()
            ->get(['id', 'category', 'models'])
            ->groupBy('category');

        return static::query()
            ->ordered()
            ->get()
            ->map(function (self $category) use ($carsByCategory): array {
                /** @var Collection<int, RentCar> $matchedCars */
                $matchedCars = $carsByCategory->get($category->name, collect());

                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'sortOrder' => $category->sort_order,
                    'carsCount' => $matchedCars->count(),
                    'carModels' => $matchedCars->pluck('models')->take(6)->values()->all(),
                ];
            })
            ->values();
    }
}
