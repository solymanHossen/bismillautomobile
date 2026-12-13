<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

class RentCar extends Model
{
    use Auditable;

    public function auditModuleName(): string
    {
        return 'rent_cars';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['models', 'category', 'is_active', 'home_slot'];
    }

    protected $fillable = [
        'slug',
        'category',
        'seat_group',
        'models',
        'bengali',
        'passengers',
        'luggage',
        'ac_label',
        'image',
        'description',
        'suitable',
        'driver_name',
        'driver_phone',
        'fitness_expiry',
        'tax_token_expiry',
        'insurance_expiry',
        'sort_order',
        'home_slot',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'fitness_expiry' => 'date:Y-m-d',
            'tax_token_expiry' => 'date:Y-m-d',
            'insurance_expiry' => 'date:Y-m-d',
            'sort_order' => 'integer',
            'home_slot' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function routes(): HasMany
    {
        return $this->hasMany(RentCarRoute::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(RentCarBooking::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }

    /**
     * Resolve the active rental cars to feature on the home page:
     * pinned slots (1..$limit) appear in their exact slot positions,
     * and any remaining slots are filled with the latest added active cars.
     *
     * @return Collection<int, self>
     */
    public static function homeFeatured(int $limit = 3): Collection
    {
        $pinnedBySlot = static::query()
            ->active()
            ->whereIn('home_slot', range(1, $limit))
            ->orderBy('home_slot')
            ->orderByDesc('id')
            ->get()
            ->keyBy('home_slot');

        $pinnedIds = $pinnedBySlot->pluck('id')->all();

        $latestFillers = static::query()
            ->active()
            ->when($pinnedIds !== [], fn (Builder $query) => $query->whereNotIn('id', $pinnedIds))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get()
            ->values();

        $resolved = collect();
        $fillerIndex = 0;

        for ($slot = 1; $slot <= $limit; $slot++) {
            if ($pinnedBySlot->has($slot)) {
                $resolved->push($pinnedBySlot->get($slot));
            } elseif ($latestFillers->has($fillerIndex)) {
                $resolved->push($latestFillers->get($fillerIndex));
                $fillerIndex++;
            }
        }

        return $resolved->values();
    }

    public function defaultAcLabel(): string
    {
        return $this->category === 'Private Car' ? 'Ice-Cold AC' : 'Dual AC';
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        $threshold = now()->addDays(15);
        $expiringSoon = collect([$this->fitness_expiry, $this->tax_token_expiry, $this->insurance_expiry])
            ->filter()
            ->contains(fn ($date) => $date->lte($threshold));

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'category' => $this->category,
            'seatGroup' => $this->seat_group,
            'models' => $this->models,
            'bengali' => $this->bengali ?? '',
            'passengers' => $this->passengers,
            'luggage' => $this->luggage,
            'ac' => $this->ac_label ?: $this->defaultAcLabel(),
            'acLabel' => $this->ac_label ?? '',
            'image' => $this->image ?: '/images/stock/photo-1549399542-7e3f8b79c341.webp',
            'desc' => $this->description,
            'suitable' => $this->suitable ?? '',
            'driverName' => $this->driver_name ?? '',
            'driverPhone' => $this->driver_phone ?? '',
            'fitnessExpiry' => $this->fitness_expiry?->format('Y-m-d') ?? '',
            'taxTokenExpiry' => $this->tax_token_expiry?->format('Y-m-d') ?? '',
            'insuranceExpiry' => $this->insurance_expiry?->format('Y-m-d') ?? '',
            'expiringSoon' => $expiringSoon,
            'sortOrder' => $this->sort_order,
            'homeSlot' => $this->home_slot,
            'isActive' => $this->is_active,
        ];
    }
}
