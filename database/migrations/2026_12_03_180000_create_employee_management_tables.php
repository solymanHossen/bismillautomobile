<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->string('name', 160);
            $table->string('phone', 30)->nullable();
            $table->string('designation', 100)->nullable();
            $table->date('joined_on');
            $table->date('ended_on')->nullable();
            $table->string('salary_type', 12)->default('daily');
            $table->unsignedInteger('salary_amount')->default(0);
            $table->unsignedTinyInteger('weekly_off')->nullable();
            $table->unsignedSmallInteger('casual_allowance')->default(10);
            $table->unsignedSmallInteger('sick_allowance')->default(14);
            $table->unsignedSmallInteger('annual_allowance')->default(0);
            $table->string('emergency_contact', 160)->nullable();
            $table->string('address', 500)->nullable();
            $table->timestamps();
            $table->index(['ended_on', 'name']);
        });
        Schema::create('employee_leaves', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained()->restrictOnDelete();
            $table->string('type', 16);
            $table->date('starts_on');
            $table->date('ends_on');
            $table->unsignedSmallInteger('days');
            $table->string('status', 16)->default('pending');
            $table->string('reason', 500);
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->index(['employee_id', 'status', 'starts_on', 'ends_on']);
            $table->index(['status', 'starts_on']);
        });
        Schema::table('staff_attendances', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->unsignedBigInteger('user_id')->nullable()->change();
            $table->foreign('user_id')->references('id')->on('users')->nullOnDelete();
            $table->foreignId('employee_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('employee_leave_id')->nullable()->constrained()->restrictOnDelete();
            $table->decimal('pay_amount', 12, 2)->nullable();
            $table->unique(['employee_id', 'attendance_date']);
            $table->index('attendance_date');
        });
        Schema::create('employee_payments', function (Blueprint $table) {
            $table->id();
            $table->uuid('request_id')->unique();
            $table->foreignId('expense_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('employee_id')->constrained()->restrictOnDelete();
            $table->string('type', 16);
            $table->date('paid_on');
            $table->date('payroll_month')->nullable();
            $table->unsignedInteger('amount');
            $table->unsignedInteger('loan_recovery')->default(0);
            $table->string('method', 16)->default('cash');
            $table->string('reference', 100)->nullable();
            $table->string('notes', 500)->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('voided_at')->nullable();
            $table->foreignId('voided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('void_reason', 250)->nullable();
            $table->timestamps();
            $table->index(['employee_id', 'payroll_month', 'voided_at']);
            $table->index(['employee_id', 'voided_at', 'type']);
            $table->index(['employee_id', 'paid_on', 'id']);
        });
        // Keep existing staff and every historical wage record, including former roles.
        DB::table('users')->where(function ($q) {
            $q->whereIn('role', ['super-admin', 'staff'])->orWhereIn('id', DB::table('staff_attendances')->select('user_id'));
        })->orderBy('id')->each(function ($user) {
            $firstAttendance = DB::table('staff_attendances')->where('user_id', $user->id)->min('attendance_date');
            $id = DB::table('employees')->insertGetId([
                'user_id' => $user->id, 'name' => $user->name, 'phone' => $user->phone,
                'joined_on' => substr($firstAttendance ?? $user->created_at, 0, 10),
                'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('staff_attendances')->where('user_id', $user->id)->update(['employee_id' => $id]);
        });
        DB::table('staff_attendances')->update(['pay_amount' => DB::raw('daily_wage'), 'attendance_date' => DB::raw('DATE(attendance_date)')]);
        // HR access is separate from access to the cash counter.
    }

    public function down(): void
    {
        // user_id stays nullable so records for employees without login accounts survive rollback.
        Schema::dropIfExists('employee_payments');
        Schema::table('staff_attendances', function (Blueprint $table) {
            $table->dropForeign(['employee_leave_id']);
            $table->dropForeign(['employee_id']);
            $table->dropUnique(['employee_id', 'attendance_date']);
            $table->dropIndex(['attendance_date']);
            $table->dropColumn(['employee_leave_id', 'employee_id', 'pay_amount']);
        });
        Schema::dropIfExists('employee_leaves');
        Schema::dropIfExists('employees');
    }
};
