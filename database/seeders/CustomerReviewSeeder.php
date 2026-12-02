<?php

namespace Database\Seeders;

use App\Models\CustomerReview;
use App\Services\SiteSettings;
use Illuminate\Database\Seeder;

class CustomerReviewSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn(static::class . ' is disabled in production to protect live data.');

            return;
        }
        if (CustomerReview::query()->exists()) {
            return;
        }

        foreach (SiteSettings::defaultReviews() as $item) {
            CustomerReview::create([
                'customer_name' => $item['name'],
                'service_or_item' => $item['role'],
                'reference_type' => 'general',
                'rating' => (int) ($item['rating'] ?? 5),
                'comment' => $item['comment'],
                'is_approved' => true,
            ]);
        }
    }
}
