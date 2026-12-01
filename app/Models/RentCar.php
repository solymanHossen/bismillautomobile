<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
        return ['models', 'category', 'is_active'];
    }
    protected $fillable = [
        'slug',
        'category',
        'seat_group',
        'models',
        'bengali',
        'passengers',
        'luggage',
        'image',
        'description',
        'suitable',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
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
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'category' => $this->category,
            'seatGroup' => $this->seat_group,
            'models' => $this->models,
            'bengali' => $this->bengali ?? '',
            'passengers' => $this->passengers,
            'luggage' => $this->luggage,
            'image' => $this->image ?: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
            'desc' => $this->description,
            'suitable' => $this->suitable ?? '',
            'sortOrder' => $this->sort_order,
            'isActive' => $this->is_active,
        ];
    }
}
