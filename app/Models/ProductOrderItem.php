<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductOrderItem extends Model
{
    protected $fillable = [
        'product_order_id',
        'product_id',
        'product_name',
        'product_sku',
        'item_type',
        'unit_price',
        'cost_price',
        'quantity',
        'line_total',
    ];

    protected function casts(): array
    {
        return [
            'product_order_id' => 'integer',
            'product_id' => 'integer',
            'unit_price' => 'integer',
            'cost_price' => 'integer',
            'quantity' => 'integer',
            'line_total' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(ProductOrder::class, 'product_order_id');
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
            'productName' => $this->product_name,
            'productSku' => $this->product_sku ?? '',
            'itemType' => $this->item_type,
            'unitPrice' => $this->unit_price,
            'quantity' => $this->quantity,
            'lineTotal' => $this->line_total,
        ];
    }
}
