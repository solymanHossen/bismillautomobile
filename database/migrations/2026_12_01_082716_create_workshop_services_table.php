<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workshop_services', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('subtitle');
            $table->string('service_key');
            $table->string('icon_name')->default('wrench');
            $table->string('icon_image')->nullable();
            $table->string('headline_main');
            $table->string('headline_accent');
            $table->text('description');
            $table->string('hero_image')->nullable();
            $table->json('gallery')->nullable();
            $table->string('turnaround')->default('Same Day');
            $table->string('warranty')->default('1-Year Service Warranty');
            $table->string('bay_spec')->default('Dedicated Workshop Bay');
            $table->string('vehicle_scope')->default('All Sedans, SUVs, Noah & HiAce');
            $table->json('included_checks')->nullable();
            $table->json('equipment')->nullable();
            $table->json('faqs')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workshop_services');
    }
};
