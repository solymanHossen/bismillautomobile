<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rent_car_routes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rent_car_id')->nullable()->constrained('rent_cars')->nullOnDelete();
            $table->string('from_location');
            $table->string('to_location');
            $table->unsignedInteger('one_way_fare');
            $table->unsignedInteger('round_trip_fare')->nullable();
            $table->string('estimated_duration')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('rent_car_bookings', function (Blueprint $table) {
            $table->id();
            $table->string('reference_code')->unique();
            $table->foreignId('rent_car_id')->nullable()->constrained('rent_cars')->nullOnDelete();
            $table->string('car_name');
            $table->string('from_location');
            $table->string('to_location');
            $table->string('trip_type')->default('one_way'); // one_way | round_trip
            $table->unsignedInteger('fare_amount')->default(0);
            $table->string('customer_name');
            $table->string('customer_phone');
            $table->date('pickup_date')->nullable();
            $table->string('pickup_time')->nullable();
            $table->string('trip_status')->default('pending'); // pending | confirmed | on_trip | completed | cancelled
            $table->string('payment_status')->default('unpaid'); // unpaid | partial | paid
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rent_car_bookings');
        Schema::dropIfExists('rent_car_routes');
    }
};
