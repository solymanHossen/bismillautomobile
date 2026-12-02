<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Phase 2: Digital Workshop Job Cards
        Schema::create('job_cards', function (Blueprint $table) {
            $table->id();
            $table->string('job_code', 32)->unique();
            $table->foreignId('booking_id')->nullable()->constrained('bookings')->nullOnDelete();
            $table->string('vehicle_number', 60);
            $table->string('vehicle_model', 120);
            $table->string('customer_name', 120);
            $table->string('customer_phone', 30);
            $table->foreignId('assigned_mechanic_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('stage', 30)->default('inspection'); // inspection | working | painting | ready | delivered | cancelled
            $table->unsignedBigInteger('service_charge')->default(0);
            $table->unsignedBigInteger('parts_total')->default(0);
            $table->unsignedBigInteger('discount')->default(0);
            $table->unsignedBigInteger('total_amount')->default(0);
            $table->unsignedBigInteger('paid_amount')->default(0);
            $table->string('payment_status', 24)->default('unpaid'); // unpaid | partial | paid
            $table->string('estimated_delivery', 100)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['stage', 'created_at']);
            $table->index('vehicle_number');
            $table->index('customer_phone');
        });

        Schema::create('job_card_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_card_id')->constrained('job_cards')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->string('item_name', 200);
            $table->unsignedInteger('quantity')->default(1);
            $table->unsignedBigInteger('unit_cost')->default(0);
            $table->unsignedBigInteger('unit_price')->default(0);
            $table->unsignedBigInteger('line_total')->default(0);
            $table->timestamps();
        });

        // Phase 3: Suppliers & Stock Purchases
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('phone', 30)->nullable();
            $table->string('company', 160)->nullable();
            $table->string('address', 255)->nullable();
            $table->timestamps();
        });

        Schema::create('stock_purchases', function (Blueprint $table) {
            $table->id();
            $table->string('purchase_code', 32)->unique();
            $table->foreignId('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->string('supplier_name', 120);
            $table->unsignedBigInteger('total_amount')->default(0);
            $table->unsignedBigInteger('paid_amount')->default(0);
            $table->string('payment_status', 24)->default('paid'); // paid | partial | unpaid
            $table->date('purchase_date');
            $table->string('notes', 400)->nullable();
            $table->string('actor_name', 120)->nullable();
            $table->timestamps();
        });

        Schema::create('stock_purchase_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stock_purchase_id')->constrained('stock_purchases')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->string('item_name', 200);
            $table->unsignedInteger('quantity')->default(1);
            $table->unsignedBigInteger('unit_cost')->default(0);
            $table->unsignedBigInteger('line_total')->default(0);
            $table->timestamps();
        });

        // Phase 4: Rent Car Driver & Document Expiry + Trip Expenses
        Schema::table('rent_cars', function (Blueprint $table) {
            $table->string('driver_name', 120)->nullable()->after('suitable');
            $table->string('driver_phone', 30)->nullable()->after('driver_name');
            $table->date('fitness_expiry')->nullable()->after('driver_phone');
            $table->date('tax_token_expiry')->nullable()->after('fitness_expiry');
            $table->date('insurance_expiry')->nullable()->after('tax_token_expiry');
        });

        Schema::table('rent_car_bookings', function (Blueprint $table) {
            $table->unsignedBigInteger('fuel_cost')->default(0)->after('fare_amount');
            $table->unsignedBigInteger('toll_cost')->default(0)->after('fuel_cost');
            $table->unsignedBigInteger('driver_allowance')->default(0)->after('toll_cost');
        });

        // Phase 5: Staff Attendance & Commission
        Schema::create('staff_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('attendance_date');
            $table->string('status', 24)->default('present'); // present | half_day | absent
            $table->unsignedBigInteger('daily_wage')->default(0);
            $table->unsignedBigInteger('commission_amount')->default(0);
            $table->string('notes', 255)->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'attendance_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('staff_attendances');

        Schema::table('rent_car_bookings', function (Blueprint $table) {
            $table->dropColumn(['fuel_cost', 'toll_cost', 'driver_allowance']);
        });

        Schema::table('rent_cars', function (Blueprint $table) {
            $table->dropColumn(['driver_name', 'driver_phone', 'fitness_expiry', 'tax_token_expiry', 'insurance_expiry']);
        });

        Schema::dropIfExists('stock_purchase_items');
        Schema::dropIfExists('stock_purchases');
        Schema::dropIfExists('suppliers');
        Schema::dropIfExists('job_card_items');
        Schema::dropIfExists('job_cards');
    }
};
