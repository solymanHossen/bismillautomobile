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
        'source_type',
        'source_id',
        'source_reference',
        'customer_name',
        'customer_phone',
        'customer_email',
        'subtotal',
        'discount',
        'total_amount',
        'paid_amount',
        'payment_method',
        'payment_status',
        'notes',
        'actor_name',
        'email_sent_at',
    ];

    protected function casts(): array
    {
        return [
            'source_id' => 'integer',
            'subtotal' => 'integer',
            'discount' => 'integer',
            'total_amount' => 'integer',
            'paid_amount' => 'integer',
            'email_sent_at' => 'datetime',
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
            'itemType' => $item->item_type ?? 'product',
            'itemName' => $item->item_name,
            'itemSku' => $item->item_sku ?? '',
            'unitCost' => $item->unit_cost,
            'unitPrice' => $item->unit_price,
            'quantity' => $item->quantity,
            'lineTotal' => $item->line_total,
            'deductStock' => (bool) ($item->deduct_stock ?? true),
        ])->values()->all();

        $totalCost = (int) $this->items->sum(fn (PosInvoiceItem $i): int => $i->unit_cost * $i->quantity);

        return [
            'id' => $this->id,
            'invoiceCode' => $this->invoice_code,
            'sourceType' => $this->source_type,
            'sourceId' => $this->source_id,
            'sourceReference' => $this->source_reference ?? '',
            'customerName' => $this->customer_name,
            'customerPhone' => $this->customer_phone ?? '',
            'customerEmail' => $this->customer_email ?? '',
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
            'emailSentAt' => $this->email_sent_at?->format('d M Y, h:i A') ?? '',
            'items' => $items,
            'createdAt' => $this->created_at?->format('d M Y, h:i A') ?? '',
        ];
    }
}
