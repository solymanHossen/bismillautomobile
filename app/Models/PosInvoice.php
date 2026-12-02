<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PosInvoice extends Model
{
    use Auditable;

    protected $fillable = [
        'invoice_code',
        'customer_name',
        'customer_phone',
        'subtotal',
        'discount',
        'total_amount',
        'paid_amount',
        'payment_method',
        'payment_status',
        'notes',
        'actor_name',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'integer',
            'discount' => 'integer',
            'total_amount' => 'integer',
            'paid_amount' => 'integer',
        ];
    }

    public function auditModuleName(): string
    {
        return 'pos_invoices';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['invoice_code', 'total_amount', 'paid_amount', 'payment_status'];
    }

    public function items(): HasMany
    {
        return $this->hasMany(PosInvoiceItem::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        $items = $this->items->map(fn (PosInvoiceItem $item): array => [
            'id' => $item->id,
            'productId' => $item->product_id,
            'itemName' => $item->item_name,
            'itemSku' => $item->item_sku ?? '',
            'unitCost' => $item->unit_cost,
            'unitPrice' => $item->unit_price,
            'quantity' => $item->quantity,
            'lineTotal' => $item->line_total,
        ])->values()->all();

        $totalCost = (int) $this->items->sum(fn (PosInvoiceItem $i): int => $i->unit_cost * $i->quantity);

        return [
            'id' => $this->id,
            'invoiceCode' => $this->invoice_code,
            'customerName' => $this->customer_name,
            'customerPhone' => $this->customer_phone ?? '',
            'subtotal' => $this->subtotal,
            'discount' => $this->discount,
            'totalAmount' => $this->total_amount,
            'paidAmount' => $this->paid_amount,
            'dueAmount' => max(0, $this->total_amount - $this->paid_amount),
            'totalCost' => $totalCost,
            'profit' => $this->total_amount - $totalCost,
            'paymentMethod' => $this->payment_method,
            'paymentStatus' => $this->payment_status,
            'notes' => $this->notes ?? '',
            'actorName' => $this->actor_name ?? 'Staff',
            'items' => $items,
            'createdAt' => $this->created_at?->format('d M Y, h:i A') ?? '',
        ];
    }
}
