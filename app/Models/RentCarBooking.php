<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RentCarBooking extends Model
{
    use Auditable;

    public function auditModuleName(): string
    {
        return 'rent_bookings';
    }

    /** @return list<string> */
    public function auditEvents(): array
    {
        return ['updated', 'deleted'];
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['fare_amount', 'trip_status', 'payment_status'];
    }

    protected $fillable = [
        'user_id',
        'reference_code',
        'rent_car_id',
        'car_name',
        'from_location',
        'to_location',
        'trip_type',
        'fare_amount',
        'fuel_cost',
        'toll_cost',
        'driver_allowance',
        'customer_name',
        'customer_phone',
        'customer_email',
        'pickup_date',
        'pickup_time',
        'trip_status',
        'payment_status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'rent_car_id' => 'integer',
            'fare_amount' => 'integer',
            'fuel_cost' => 'integer',
            'toll_cost' => 'integer',
            'driver_allowance' => 'integer',
            'pickup_date' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function rentCar(): BelongsTo
    {
        return $this->belongsTo(RentCar::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        $tripExpense = (int) $this->fuel_cost + (int) $this->toll_cost + (int) $this->driver_allowance;
        $car = $this->relationLoaded('rentCar') ? $this->rentCar : null;

        return [
            'id' => $this->id,
            'referenceCode' => $this->reference_code,
            'rentCarId' => $this->rent_car_id,
            'carName' => $this->car_name,
            'carCategory' => $car?->category,
            'carImage' => $car?->image,
            'driverName' => $car?->driver_name ?: null,
            'driverPhone' => $car?->driver_phone ?: null,
            'fromLocation' => $this->from_location,
            'toLocation' => $this->to_location,
            'tripType' => $this->trip_type,
            'fareAmount' => $this->fare_amount,
            'fuelCost' => (int) $this->fuel_cost,
            'tollCost' => (int) $this->toll_cost,
            'driverAllowance' => (int) $this->driver_allowance,
            'tripExpense' => $tripExpense,
            'netTripProfit' => (int) $this->fare_amount - $tripExpense,
            'customerName' => $this->customer_name,
            'customerPhone' => $this->customer_phone,
            'customerEmail' => $this->customer_email ?: ($this->relationLoaded('user') ? ($this->user?->email ?? '') : ''),
            'pickupDate' => $this->pickup_date?->format('Y-m-d'),
            'pickupTime' => $this->pickup_time ?? '',
            'tripStatus' => $this->trip_status,
            'paymentStatus' => $this->payment_status,
            'notes' => $this->notes ?? '',
            'createdAt' => $this->created_at?->toISOString(),
            'updatedAt' => $this->updated_at?->toISOString(),
        ];
    }
}
