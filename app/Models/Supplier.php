<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplier extends Model
{
    protected $fillable = [
        'name',
        'phone',
        'company',
        'address',
    ];

    public function purchases(): HasMany
    {
        return $this->hasMany(StockPurchase::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'phone' => $this->phone ?? '',
            'company' => $this->company ?? '',
            'address' => $this->address ?? '',
            'purchasesCount' => $this->purchases()->count(),
        ];
    }
}
