<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JobCard extends Model
{
    use Auditable;

    protected $fillable = [
        'job_code',
        'booking_id',
        'vehicle_number',
        'vehicle_model',
        'customer_name',
        'customer_phone',
        'customer_email',
        'assigned_mechanic_id',
        'stage',
        'service_charge',
        'parts_total',
        'discount',
        'total_amount',
        'paid_amount',
        'payment_status',
        'estimated_delivery',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'booking_id' => 'integer',
            'assigned_mechanic_id' => 'integer',
            'service_charge' => 'integer',
            'parts_total' => 'integer',
            'discount' => 'integer',
            'total_amount' => 'integer',
            'paid_amount' => 'integer',
        ];
    }

    public function auditModuleName(): string
    {
        return 'job_cards';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['stage', 'total_amount', 'paid_amount', 'payment_status', 'assigned_mechanic_id'];
    }

    public function items(): HasMany
    {
        return $this->hasMany(JobCardItem::class);
    }

    public function mechanic(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_mechanic_id');
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        $items = $this->items->map(fn (JobCardItem $item): array => [
            'id' => $item->id,
            'productId' => $item->product_id,
            'itemName' => $item->item_name,
            'quantity' => $item->quantity,
            'unitCost' => $item->unit_cost,
            'unitPrice' => $item->unit_price,
            'lineTotal' => $item->line_total,
        ])->values()->all();

        return [
            'id' => $this->id,
            'jobCode' => $this->job_code,
            'bookingId' => $this->booking_id,
            'vehicleNumber' => $this->vehicle_number,
            'vehicleModel' => $this->vehicle_model,
            'customerName' => $this->customer_name,
            'customerPhone' => $this->customer_phone,
            'customerEmail' => $this->customer_email
                ?: ($this->relationLoaded('booking')
                    ? ($this->booking?->email ?: ($this->booking?->relationLoaded('user') ? ($this->booking?->user?->email ?? '') : ''))
                    : ''),
            'assignedMechanicId' => $this->assigned_mechanic_id,
            'mechanicName' => $this->mechanic?->name ?? 'Unassigned',
            'stage' => $this->stage,
            'serviceCharge' => $this->service_charge,
            'partsTotal' => $this->parts_total,
            'discount' => $this->discount,
            'totalAmount' => $this->total_amount,
            'paidAmount' => $this->paid_amount,
            'dueAmount' => max(0, $this->total_amount - $this->paid_amount),
            'paymentStatus' => $this->payment_status,
            'estimatedDelivery' => $this->estimated_delivery ?? '',
            'notes' => $this->notes ?? '',
            'items' => $items,
            'createdAt' => $this->created_at?->format('d M Y, h:i A') ?? '',
        ];
    }
}
