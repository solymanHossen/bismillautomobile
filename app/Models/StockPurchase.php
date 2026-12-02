<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StockPurchase extends Model
{
    use Auditable;

    protected $fillable = [
        'purchase_code',
        'supplier_id',
        'supplier_name',
        'total_amount',
        'paid_amount',
        'payment_status',
        'purchase_date',
        'notes',
        'actor_name',
    ];

    protected function casts(): array
    {
        return [
            'supplier_id' => 'integer',
            'total_amount' => 'integer',
            'paid_amount' => 'integer',
            'purchase_date' => 'date',
        ];
    }

    public function auditModuleName(): string
    {
        return 'stock_purchases';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['purchase_code', 'total_amount', 'paid_amount', 'payment_status'];
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(StockPurchaseItem::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'purchaseCode' => $this->purchase_code,
            'supplierId' => $this->supplier_id,
            'supplierName' => $this->supplier_name,
            'totalAmount' => $this->total_amount,
            'paidAmount' => $this->paid_amount,
            'dueAmount' => max(0, $this->total_amount - $this->paid_amount),
            'paymentStatus' => $this->payment_status,
            'purchaseDate' => $this->purchase_date?->format('d M Y') ?? '',
            'notes' => $this->notes ?? '',
            'items' => $this->items->map(fn (StockPurchaseItem $i): array => [
                'id' => $i->id,
                'itemName' => $i->item_name,
                'quantity' => $i->quantity,
                'unitCost' => $i->unit_cost,
                'lineTotal' => $i->line_total,
            ])->values()->all(),
        ];
    }
}
