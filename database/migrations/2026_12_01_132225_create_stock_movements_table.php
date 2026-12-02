<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('type', 24)->default('adjustment'); // in | out | adjustment
            $table->integer('quantity_change');
            $table->unsignedInteger('previous_qty');
            $table->unsignedInteger('new_qty');
            $table->string('reason', 160);
            $table->string('reference_code', 40)->nullable();
            $table->string('actor_name', 120)->nullable();
            $table->timestamps();

            $table->index(['product_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
