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
        Schema::create('rent_car_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60)->unique();
            $table->string('slug', 80)->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        $defaults = ['Private Car', 'Noah Microbus', 'HiAce Van', 'SUV'];

        if (Schema::hasTable('rent_cars')) {
            $existing = DB::table('rent_cars')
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
        foreach (array_values($defaults) as $index => $name) {
            $slug = Str::slug($name) ?: ('category-'.($index + 1));
            DB::table('rent_car_categories')->insert([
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
        Schema::dropIfExists('rent_car_categories');
    }
};
