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
        Schema::create('ledger_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80)->unique();
            $table->string('slug', 100)->unique();
            $table->string('color', 24)->default('slate');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('ledger_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained('ledger_categories')->nullOnDelete();
            $table->string('type', 10)->index(); // plus | minus
            $table->unsignedBigInteger('amount');
            $table->string('title', 180);
            $table->string('party_name', 120)->nullable()->index();
            $table->string('party_phone', 30)->nullable();
            $table->string('payment_method', 20)->default('cash'); // cash | bkash | nagad | bank | due
            $table->date('entry_date')->index();
            $table->string('notes', 500)->nullable();
            $table->string('actor_name', 120)->nullable();
            $table->timestamps();

            $table->index(['entry_date', 'id']);
        });

        $now = now();
        $defaults = [
            ['name' => 'Customer Due', 'color' => 'amber'],
            ['name' => 'Cash Deposit', 'color' => 'emerald'],
            ['name' => 'Shop Cash', 'color' => 'sky'],
            ['name' => 'Owner Draw', 'color' => 'violet'],
            ['name' => 'Advance & Loan', 'color' => 'orange'],
            ['name' => 'Daily Refreshments', 'color' => 'teal'],
            ['name' => 'Repairs & Maintenance', 'color' => 'rose'],
            ['name' => 'General', 'color' => 'slate'],
        ];

        $rows = [];
        foreach ($defaults as $idx => $cat) {
            $rows[] = [
                'name' => $cat['name'],
                'slug' => Str::slug($cat['name']),
                'color' => $cat['color'],
                'sort_order' => $idx + 1,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        DB::table('ledger_categories')->insert($rows);
    }

    public function down(): void
    {
        Schema::dropIfExists('ledger_entries');
        Schema::dropIfExists('ledger_categories');
    }
};
