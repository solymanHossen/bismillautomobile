<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductOrder extends Model
{
    use Auditable;

    protected $fillable = [
        'user_id',
        'order_code',
        'product_id',
        'product_name',
        'product_sku',
        'item_type',
        'unit_price',
        'cost_price',
        'delivery_fee',
        'discount',
        'quantity',
        'total_amount',
        'paid_amount',
        'customer_name',
        'customer_phone',
        'delivery_address',
        'order_status',
        'payment_status',
        'payment_method',
        'payment_sender_number',
        'payment_trx_id',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'product_id' => 'integer',
            'unit_price' => 'integer',
            'cost_price' => 'integer',
            'delivery_fee' => 'integer',
            'discount' => 'integer',
            'quantity' => 'integer',
            'total_amount' => 'integer',
            'paid_amount' => 'integer',
        ];
    }

    public function auditModuleName(): string
    {
        return 'product_orders';
    }

    /** @return list<string> */
    public function auditEvents(): array
    {
        return ['updated', 'deleted'];
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['order_status', 'payment_status', 'total_amount'];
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
            'orderCode' => $this->order_code,
            'productId' => $this->product_id,
            'productName' => $this->product_name,
            'productSku' => $this->product_sku ?? '',
            'itemType' => $this->item_type,
            'unitPrice' => $this->unit_price,
            'deliveryFee' => $this->delivery_fee ?? 0,
            'quantity' => $this->quantity,
            'totalAmount' => $this->total_amount,
            'customerName' => $this->customer_name,
            'customerPhone' => $this->customer_phone,
            'deliveryAddress' => $this->delivery_address ?? '',
            'orderStatus' => $this->order_status,
            'paymentStatus' => $this->payment_status,
            'paymentMethod' => $this->payment_method ?? 'cod',
            'paymentSenderNumber' => $this->payment_sender_number ?? '',
            'paymentTrxId' => $this->payment_trx_id ?? '',
            'notes' => $this->notes ?? '',
            'createdAt' => $this->created_at?->format('Y-m-d H:i'),
        ];
    }
}
