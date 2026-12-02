<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->unsignedBigInteger('cost_price')->default(0)->after('price');
        });

        Schema::table('product_orders', function (Blueprint $table) {
            $table->unsignedBigInteger('cost_price')->default(0)->after('unit_price');
            $table->unsignedBigInteger('discount')->default(0)->after('delivery_fee');
            $table->unsignedBigInteger('paid_amount')->default(0)->after('total_amount');
        });

        Schema::create('pos_invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_code', 32)->unique();
            $table->string('customer_name', 120)->default('Walk-in Customer');
            $table->string('customer_phone', 30)->nullable();
            $table->unsignedBigInteger('subtotal')->default(0);
            $table->unsignedBigInteger('discount')->default(0);
            $table->unsignedBigInteger('total_amount')->default(0);
            $table->unsignedBigInteger('paid_amount')->default(0);
            $table->string('payment_method', 30)->default('cash'); // cash | bkash | nagad | bank | due
            $table->string('payment_status', 24)->default('paid'); // paid | partial | unpaid
            $table->string('notes', 500)->nullable();
            $table->string('actor_name', 120)->nullable();
            $table->timestamps();

            $table->index(['created_at', 'payment_status']);
        });

        Schema::create('pos_invoice_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pos_invoice_id')->constrained('pos_invoices')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->string('item_name', 200);
            $table->string('item_sku', 60)->nullable();
            $table->unsignedBigInteger('unit_cost')->default(0);
            $table->unsignedBigInteger('unit_price')->default(0);
            $table->unsignedInteger('quantity')->default(1);
            $table->unsignedBigInteger('line_total')->default(0);
            $table->timestamps();
        });

        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->string('title', 160);
            $table->string('category', 50)->default('other'); // shop_rent | utility | salary | parts_purchase | maintenance | other
            $table->unsignedBigInteger('amount')->default(0);
            $table->date('expense_date');
            $table->string('notes', 400)->nullable();
            $table->string('actor_name', 120)->nullable();
            $table->timestamps();

            $table->index(['expense_date', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('pos_invoice_items');
        Schema::dropIfExists('pos_invoices');

        Schema::table('product_orders', function (Blueprint $table) {
            $table->dropColumn(['cost_price', 'discount', 'paid_amount']);
        });

        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('cost_price');
        });
    }
};
