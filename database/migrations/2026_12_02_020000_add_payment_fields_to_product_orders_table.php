<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('product_orders', function (Blueprint $table) {
            $table->string('payment_method', 30)->default('cod')->after('payment_status');
            $table->string('payment_sender_number', 30)->nullable()->after('payment_method');
            $table->string('payment_trx_id', 80)->nullable()->after('payment_sender_number');
            $table->unsignedBigInteger('delivery_fee')->default(0)->after('unit_price');
        });
    }

    public function down(): void
    {
        Schema::table('product_orders', function (Blueprint $table) {
            $table->dropColumn([
                'payment_method',
                'payment_sender_number',
                'payment_trx_id',
                'delivery_fee',
            ]);
        });
    }
};
