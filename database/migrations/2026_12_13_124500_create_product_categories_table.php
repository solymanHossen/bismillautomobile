<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->string('slug', 120)->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        $defaults = [
            'Lubricants & Fluids',
            'Braking System',
            'Ignition & Engine',
            'Suspension & Steering',
            'Filtration System',
            'Electrical & Battery',
            'Transmission & Gearbox',
            'Reconditioned Sedan',
            'SUV & Crossover',
        ];

        if (Schema::hasTable('products')) {
            $existing = DB::table('products')
                ->whereNotNull('category')
                ->distinct()
                ->pluck('category')
                ->map(fn ($name) => trim((string) $name))
                ->filter()
                ->all();

            foreach ($existing as $name) {
                $already = collect($defaults)->contains(
                    fn (string $item) => mb_strtolower($item) === mb_strtolower($name)
                );
                if (! $already) {
                    $defaults[] = $name;
                }
            }
        }

        $now = now();
        $usedSlugs = [];

        foreach (array_values($defaults) as $index => $name) {
            $baseSlug = Str::slug($name) ?: ('product-category-'.($index + 1));
            $slug = $baseSlug;
            $counter = 2;
            while (in_array($slug, $usedSlugs, true)) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }
            $usedSlugs[] = $slug;

            DB::table('product_categories')->insert([
                'name' => $name,
                'slug' => $slug,
                'sort_order' => $index + 1,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('product_categories');
    }
};
