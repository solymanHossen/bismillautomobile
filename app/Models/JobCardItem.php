<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobCardItem extends Model
{
    protected $fillable = [
        'job_card_id',
        'product_id',
        'item_name',
        'quantity',
        'unit_cost',
        'unit_price',
        'line_total',
    ];

    protected function casts(): array
    {
        return [
            'job_card_id' => 'integer',
            'product_id' => 'integer',
            'quantity' => 'integer',
            'unit_cost' => 'integer',
            'unit_price' => 'integer',
            'line_total' => 'integer',
        ];
    }

    public function jobCard(): BelongsTo
    {
        return $this->belongsTo(JobCard::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
