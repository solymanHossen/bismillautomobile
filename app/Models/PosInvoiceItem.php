<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PosInvoiceItem extends Model
{
    protected $fillable = [
        'pos_invoice_id',
        'product_id',
        'item_type',
        'item_name',
        'item_sku',
        'unit_cost',
        'unit_price',
        'quantity',
        'line_total',
        'deduct_stock',
    ];

    protected function casts(): array
    {
        return [
            'pos_invoice_id' => 'integer',
            'product_id' => 'integer',
            'unit_cost' => 'integer',
            'unit_price' => 'integer',
            'quantity' => 'integer',
            'line_total' => 'integer',
            'deduct_stock' => 'boolean',
        ];
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(PosInvoice::class, 'pos_invoice_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
