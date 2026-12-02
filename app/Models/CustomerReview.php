<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerReview extends Model
{
    protected $fillable = [
        'user_id',
        'customer_name',
        'service_or_item',
        'reference_type',
        'reference_id',
        'rating',
        'comment',
        'is_approved',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'is_approved' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopeApproved(Builder $query): Builder
    {
        return $query->where('is_approved', true);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->customer_name,
            'role' => $this->service_or_item,
            'rating' => $this->rating,
            'comment' => $this->comment,
            'referenceType' => $this->reference_type ?? 'general',
            'isApproved' => $this->is_approved,
            'createdAt' => $this->created_at?->format('d M Y') ?? '',
        ];
    }
}
