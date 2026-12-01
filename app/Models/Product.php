<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use Auditable;

    protected $fillable = [
        'slug',
        'name',
        'item_type',
        'condition',
        'category',
        'brand',
        'sku',
        'price',
        'stock_qty',
        'stock_status',
        'warranty',
        'compatibility',
        'short_desc',
        'description',
        'image',
        'gallery',
        'specs',
        'highlights',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'stock_qty' => 'integer',
            'gallery' => 'array',
            'specs' => 'array',
            'highlights' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function auditModuleName(): string
    {
        return 'products';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['name', 'price', 'stock_status', 'is_active'];
    }

    public function orders(): HasMany
    {
        return $this->hasMany(ProductOrder::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        $image = $this->image ?: 'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=900&q=80';
        $gallery = $this->gallery && count($this->gallery) > 0 ? $this->gallery : [$image];

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'itemType' => $this->item_type,
            'condition' => $this->condition,
            'category' => $this->category,
            'brand' => $this->brand,
            'sku' => $this->sku,
            'price' => '৳' . number_format($this->price),
            'priceNumeric' => $this->price,
            'stockQty' => $this->stock_qty,
            'stockStatus' => $this->stock_status,
            'warranty' => $this->warranty,
            'compatibility' => $this->compatibility,
            'shortDesc' => $this->short_desc,
            'description' => $this->description,
            'image' => $image,
            'gallery' => $gallery,
            'specs' => $this->specs ?? [],
            'highlights' => $this->highlights ?? [],
            'sortOrder' => $this->sort_order,
            'isActive' => $this->is_active,
        ];
    }
}
