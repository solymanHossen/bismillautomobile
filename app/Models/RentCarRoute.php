<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentCarRoute extends Model
{
    use Auditable;

    public function auditModuleName(): string
    {
        return 'rent_routes';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['from_location', 'to_location', 'one_way_fare', 'round_trip_fare'];
    }

    protected $fillable = [
        'rent_car_id',
        'from_location',
        'to_location',
        'one_way_fare',
        'round_trip_fare',
        'estimated_duration',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'rent_car_id' => 'integer',
            'one_way_fare' => 'integer',
            'round_trip_fare' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function rentCar(): BelongsTo
    {
        return $this->belongsTo(RentCar::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'rentCarId' => $this->rent_car_id,
            'carName' => $this->rentCar?->models ?? 'All Vehicles',
            'fromLocation' => $this->from_location,
            'toLocation' => $this->to_location,
            'oneWayFare' => $this->one_way_fare,
            'roundTripFare' => $this->round_trip_fare,
            'estimatedDuration' => $this->estimated_duration ?? '',
            'isActive' => $this->is_active,
        ];
    }
}
