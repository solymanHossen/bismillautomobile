<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pos_invoices', function (Blueprint $table) {
            if (! Schema::hasColumn('pos_invoices', 'source_type')) {
                $table->string('source_type', 32)->nullable()->after('invoice_code');
            }
            if (! Schema::hasColumn('pos_invoices', 'source_id')) {
                $table->unsignedBigInteger('source_id')->nullable()->after('source_type');
            }
            if (! Schema::hasColumn('pos_invoices', 'source_reference')) {
                $table->string('source_reference', 40)->nullable()->after('source_id');
            }
            if (! Schema::hasColumn('pos_invoices', 'customer_email')) {
                $table->string('customer_email', 255)->nullable()->after('customer_phone');
            }
            if (! Schema::hasColumn('pos_invoices', 'email_sent_at')) {
                $table->timestamp('email_sent_at')->nullable()->after('actor_name');
            }

            $table->index(['source_type', 'source_id'], 'pos_invoices_source_idx');
        });

        Schema::table('pos_invoice_items', function (Blueprint $table) {
            if (! Schema::hasColumn('pos_invoice_items', 'item_type')) {
                $table->string('item_type', 24)->default('product')->after('product_id');
            }
            if (! Schema::hasColumn('pos_invoice_items', 'deduct_stock')) {
                $table->boolean('deduct_stock')->default(true)->after('line_total');
            }
        });

        Schema::table('product_orders', function (Blueprint $table) {
            if (! Schema::hasColumn('product_orders', 'customer_email')) {
                $table->string('customer_email', 255)->nullable()->after('customer_phone');
            }
        });

        Schema::table('rent_car_bookings', function (Blueprint $table) {
            if (! Schema::hasColumn('rent_car_bookings', 'customer_email')) {
                $table->string('customer_email', 255)->nullable()->after('customer_phone');
            }
        });

        Schema::table('job_cards', function (Blueprint $table) {
            if (! Schema::hasColumn('job_cards', 'customer_email')) {
                $table->string('customer_email', 255)->nullable()->after('customer_phone');
            }
        });

        // Backfill customer_email on existing records linked to registered users or bookings
        $usersById = DB::table('users')
            ->whereNotNull('email')
            ->pluck('email', 'id');

        if ($usersById->isNotEmpty()) {
            DB::table('product_orders')
                ->whereNull('customer_email')
                ->whereNotNull('user_id')
                ->get(['id', 'user_id'])
                ->each(function ($row) use ($usersById): void {
                    $email = $usersById->get($row->user_id);
                    if (filled($email)) {
                        DB::table('product_orders')->where('id', $row->id)->update(['customer_email' => $email]);
                    }
                });

            DB::table('rent_car_bookings')
                ->whereNull('customer_email')
                ->whereNotNull('user_id')
                ->get(['id', 'user_id'])
                ->each(function ($row) use ($usersById): void {
                    $email = $usersById->get($row->user_id);
                    if (filled($email)) {
                        DB::table('rent_car_bookings')->where('id', $row->id)->update(['customer_email' => $email]);
                    }
                });
        }

        $bookings = DB::table('bookings')
            ->whereNotNull('email')
            ->get(['id', 'reference_code', 'email']);

        foreach ($bookings as $booking) {
            DB::table('job_cards')
                ->where('booking_id', $booking->id)
                ->whereNull('customer_email')
                ->update(['customer_email' => $booking->email]);

            DB::table('rent_car_bookings')
                ->where('reference_code', $booking->reference_code)
                ->whereNull('customer_email')
                ->update(['customer_email' => $booking->email]);
        }
    }

    public function down(): void
    {
        Schema::table('job_cards', function (Blueprint $table) {
            if (Schema::hasColumn('job_cards', 'customer_email')) {
                $table->dropColumn('customer_email');
            }
        });

        Schema::table('rent_car_bookings', function (Blueprint $table) {
            if (Schema::hasColumn('rent_car_bookings', 'customer_email')) {
                $table->dropColumn('customer_email');
            }
        });

        Schema::table('product_orders', function (Blueprint $table) {
            if (Schema::hasColumn('product_orders', 'customer_email')) {
                $table->dropColumn('customer_email');
            }
        });

        Schema::table('pos_invoice_items', function (Blueprint $table) {
            $drop = array_values(array_filter(['item_type', 'deduct_stock'], fn (string $c) => Schema::hasColumn('pos_invoice_items', $c)));
            if ($drop !== []) {
                $table->dropColumn($drop);
            }
        });

        Schema::table('pos_invoices', function (Blueprint $table) {
            $table->dropIndex('pos_invoices_source_idx');
            $drop = array_values(array_filter(
                ['source_type', 'source_id', 'source_reference', 'customer_email', 'email_sent_at'],
                fn (string $c) => Schema::hasColumn('pos_invoices', $c),
            ));
            if ($drop !== []) {
                $table->dropColumn($drop);
            }
        });
    }
};
