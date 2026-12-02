<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class WorkshopService extends Model
{
    use Auditable;

    public function auditModuleName(): string
    {
        return 'services';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['title', 'slug', 'is_active'];
    }

    protected $fillable = [
        'slug',
        'title',
        'subtitle',
        'service_key',
        'icon_name',
        'icon_image',
        'headline_main',
        'headline_accent',
        'description',
        'hero_image',
        'gallery',
        'turnaround',
        'warranty',
        'bay_spec',
        'vehicle_scope',
        'included_checks',
        'equipment',
        'faqs',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'gallery' => 'array',
            'included_checks' => 'array',
            'equipment' => 'array',
            'faqs' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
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
     * Format service record for Inertia frontend props.
     *
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'serviceKey' => $this->service_key,
            'iconName' => $this->icon_name,
            'iconImage' => $this->icon_image ?: "/images/services/{$this->slug}.png",
            'headlineMain' => $this->headline_main,
            'headlineAccent' => $this->headline_accent,
            'description' => $this->description,
            'heroImage' => $this->hero_image ?: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1600&q=85',
            'gallery' => $this->gallery ?? [],
            'turnaround' => $this->turnaround,
            'warranty' => $this->warranty,
            'baySpec' => $this->bay_spec,
            'vehicleScope' => $this->vehicle_scope,
            'includedChecks' => $this->included_checks ?? [],
            'equipment' => $this->equipment ?? [],
            'faqs' => $this->faqs ?? [],
            'sortOrder' => $this->sort_order,
            'isActive' => $this->is_active,
        ];
    }
}
