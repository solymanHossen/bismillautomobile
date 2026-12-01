<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('item_type', 20)->default('part'); // part | car
            $table->string('condition', 30)->default('new'); // new | reconditioned | used
            $table->string('category');
            $table->string('brand');
            $table->string('sku')->unique();
            $table->unsignedBigInteger('price'); // BDT integer
            $table->unsignedInteger('stock_qty')->default(10);
            $table->string('stock_status')->default('In Stock'); // In Stock | Limited Stock | Out of Stock
            $table->string('warranty')->default('Genuine Authenticity');
            $table->string('compatibility')->default('All Japanese Sedans & SUVs');
            $table->string('short_desc', 500);
            $table->text('description');
            $table->string('image')->nullable();
            $table->json('gallery')->nullable();
            $table->json('specs')->nullable();
            $table->json('highlights')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('product_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_code')->unique();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->string('product_name');
            $table->string('product_sku')->nullable();
            $table->string('item_type', 20)->default('part');
            $table->unsignedBigInteger('unit_price');
            $table->unsignedInteger('quantity')->default(1);
            $table->unsignedBigInteger('total_amount');
            $table->string('customer_name');
            $table->string('customer_phone');
            $table->string('delivery_address')->nullable();
            $table->string('order_status', 30)->default('pending'); // pending | confirmed | delivered | cancelled
            $table->string('payment_status', 30)->default('unpaid'); // unpaid | paid
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_orders');
        Schema::dropIfExists('products');
    }
};
