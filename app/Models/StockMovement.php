<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockMovement extends Model
{
    protected $fillable = [
        'product_id',
        'type',
        'quantity_change',
        'previous_qty',
        'new_qty',
        'reason',
        'reference_code',
        'actor_name',
    ];

    protected function casts(): array
    {
        return [
            'quantity_change' => 'integer',
            'previous_qty' => 'integer',
            'new_qty' => 'integer',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'productId' => $this->product_id,
            'productName' => $this->product?->name ?? 'Deleted Product',
            'productSku' => $this->product?->sku ?? '',
            'type' => $this->type,
            'quantityChange' => $this->quantity_change,
            'previousQty' => $this->previous_qty,
            'newQty' => $this->new_qty,
            'reason' => $this->reason,
            'referenceCode' => $this->reference_code ?? '',
            'actorName' => $this->actor_name ?? 'System',
            'createdAt' => $this->created_at?->format('d M Y, h:i A') ?? '',
        ];
    }
}
