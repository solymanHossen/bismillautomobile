<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rent_cars', function (Blueprint $table) {
            $table->string('ac_label', 60)->nullable()->after('luggage');
            $table->unsignedTinyInteger('home_slot')->nullable()->after('sort_order');
            $table->index('home_slot');
        });
    }

    public function down(): void
    {
        Schema::table('rent_cars', function (Blueprint $table) {
            $table->dropIndex(['home_slot']);
            $table->dropColumn(['ac_label', 'home_slot']);
        });
    }
};
