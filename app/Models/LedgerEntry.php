<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LedgerEntry extends Model
{
    use Auditable;

    protected $fillable = [
        'category_id',
        'type',
        'amount',
        'title',
        'party_name',
        'party_phone',
        'payment_method',
        'entry_date',
        'notes',
        'actor_name',
    ];

    protected function casts(): array
    {
        return [
            'category_id' => 'integer',
            'amount' => 'integer',
            'entry_date' => 'date',
        ];
    }

    public function auditModuleName(): string
    {
        return 'other_hisab';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['type', 'amount', 'title', 'category_id', 'party_name', 'entry_date'];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(LedgerCategory::class, 'category_id');
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'categoryId' => $this->category_id,
            'categoryName' => $this->category?->name ?? 'Uncategorized',
            'categoryColor' => $this->category?->color ?? 'slate',
            'type' => $this->type === 'minus' ? 'minus' : 'plus',
            'amount' => (int) $this->amount,
            'title' => $this->title,
            'partyName' => $this->party_name ?? '',
            'partyPhone' => $this->party_phone ?? '',
            'paymentMethod' => $this->payment_method ?: 'cash',
            'entryDate' => $this->entry_date?->format('Y-m-d') ?? '',
            'entryDateFormatted' => $this->entry_date?->format('d M Y') ?? '',
            'notes' => $this->notes ?? '',
            'actorName' => $this->actor_name ?? 'Admin',
            'createdAt' => $this->created_at?->format('d M Y, h:i A') ?? '',
        ];
    }
}
