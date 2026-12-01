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
        'reference_code',
        'rent_car_id',
        'car_name',
        'from_location',
        'to_location',
        'trip_type',
        'fare_amount',
        'customer_name',
        'customer_phone',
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
            'pickup_date' => 'date:Y-m-d',
        ];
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
        return [
            'id' => $this->id,
            'referenceCode' => $this->reference_code,
            'rentCarId' => $this->rent_car_id,
            'carName' => $this->car_name,
            'fromLocation' => $this->from_location,
            'toLocation' => $this->to_location,
            'tripType' => $this->trip_type,
            'fareAmount' => $this->fare_amount,
            'customerName' => $this->customer_name,
            'customerPhone' => $this->customer_phone,
            'pickupDate' => $this->pickup_date?->format('Y-m-d'),
            'pickupTime' => $this->pickup_time ?? '',
            'tripStatus' => $this->trip_status,
            'paymentStatus' => $this->payment_status,
            'notes' => $this->notes ?? '',
            'createdAt' => $this->created_at?->toISOString(),
        ];
    }
}
