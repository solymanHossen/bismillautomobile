<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\EmployeePayment;
use App\Models\RolePermission;
use App\Models\User;
use App\Services\Employees\EmployeeLeaveService;
use App\Services\Employees\EmployeePayroll;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EmployeeManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->travelTo(now()->setDate(2026, 12, 3)->setTime(12, 0));
        $this->admin = User::factory()->create(['role' => UserRole::SuperAdmin]);
    }

    private function employee(array $data = []): Employee
    {
        return Employee::create($data + ['name' => 'Workshop Mechanic', 'phone' => '01712345678', 'designation' => 'Mechanic', 'joined_on' => '2026-01-01', 'salary_type' => 'daily', 'salary_amount' => 1000, 'casual_allowance' => 10, 'sick_allowance' => 14, 'annual_allowance' => 12]);
    }

    private function profile(array $data = []): array
    {
        return $data + ['name' => 'New Mechanic', 'phone' => '01712345678', 'designation' => 'Mechanic', 'joined_on' => '2026-01-01', 'ended_on' => null, 'salary_type' => 'daily', 'salary_amount' => 1000, 'weekly_off' => 5, 'casual_allowance' => 10, 'sick_allowance' => 14, 'annual_allowance' => 12, 'emergency_contact' => 'Brother 01812345678', 'address' => 'Gazipur'];
    }

    private function mark(Employee $employee, string $date, string $status = 'present', array $data = []): void
    {
        $this->actingAs($this->admin)->post('/admin/employees/attendance', $data + ['employee_id' => $employee->id, 'attendance_date' => $date, 'status' => $status])->assertSessionHasNoErrors()->assertRedirect();
    }

    private function payment(Employee $employee, string $type, int $amount, array $data = []): array
    {
        return $data + ['request_id' => (string) Str::uuid(), 'employee_id' => $employee->id, 'type' => $type, 'amount' => $amount, 'loan_recovery' => 0, 'paid_on' => '2026-12-03', 'payroll_month' => '2026-12', 'method' => 'cash'];
    }

    private function pay(array $data): void
    {
        $this->actingAs($this->admin)->post('/admin/employees/payments', $data)->assertSessionHasNoErrors()->assertRedirect();
    }

    private function summary(Employee $employee, string $month = '2026-12'): array
    {
        return app(EmployeePayroll::class)->summaries(collect([$employee]), $month)->get($employee->id);
    }

    public function test_employee_permissions_are_separate_from_cash_counter_access(): void
    {
        $employee = $this->employee();
        $this->get('/admin/employees')->assertRedirect('/login');
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $customer = User::factory()->create(['role' => UserRole::Customer]);
        RolePermission::create(['role' => 'staff', 'permission' => 'manage_pos_accounts', 'granted' => true]);
        foreach ([$staff, $customer] as $user) {
            $this->actingAs($user)->get('/admin/employees')->assertForbidden();
            $this->get('/admin/employees/options')->assertForbidden();
            $this->get('/admin/employees/export')->assertForbidden();
            $this->get("/admin/employees/{$employee->id}/account")->assertForbidden();
            $this->post('/admin/employees/attendance', [])->assertForbidden();
            $this->post('/admin/employees/leaves', [])->assertForbidden();
            $this->post('/admin/employees/payments', [])->assertForbidden();
            $this->get('/admin/attendance')->assertForbidden();
        }
        RolePermission::create(['role' => 'staff', 'permission' => 'manage_employees', 'granted' => true]);
        $this->actingAs($staff)->get('/admin/employees')->assertOk();
        $this->get('/admin/roles')->assertForbidden();
        $this->post('/admin/employees', $this->profile())->assertSessionHasNoErrors();
    }

    public function test_profiles_do_not_create_accounts_and_validate_required_fields(): void
    {
        $this->actingAs($this->admin)->post('/admin/employees', $this->profile())->assertSessionHasNoErrors();
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseHas('employees', ['name' => 'New Mechanic', 'salary_amount' => 1000]);
        $this->post('/admin/employees', $this->profile(['salary_amount' => -1, 'ended_on' => '2025-01-01', 'phone' => '<script>']))->assertSessionHasErrors(['salary_amount', 'ended_on', 'phone']);
    }

    public function test_tabs_paginate_records_and_disable_caching(): void
    {
        for ($i = 0; $i < 27; $i++) {
            $this->employee(['name' => sprintf('Employee %02d', $i)]);
        }
        foreach (['employees', 'attendance', 'leave', 'payroll'] as $tab) {
            $this->actingAs($this->admin)->get('/admin/employees?tab='.$tab)->assertOk()->assertHeader('Pragma', 'no-cache')->assertInertia(fn (Assert $p) => $p->component('admin/employees')->where('filters.tab', $tab)->has('rows.data', $tab === 'leave' ? 0 : 25));
        }
        $this->get('/admin/employees?q=Employee%2005')->assertInertia(fn (Assert $p) => $p->has('rows.data', 1)->where('rows.data.0.name', 'Employee 05'));
        $this->get('/admin/employees?tab=wrong')->assertSessionHasErrors('tab');
        $this->get('/admin/employees?date=garbage')->assertSessionHasErrors('date');
    }

    public function test_legacy_attendance_url_preserves_existing_workflows_and_rejects_customers(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $customer = User::factory()->create(['role' => UserRole::Customer]);
        $this->actingAs($this->admin)->get('/admin/attendance?date=2026-12-02')->assertRedirect('/admin/employees?tab=attendance&date=2026-12-02');
        $this->post('/admin/attendance', ['user_id' => $staff->id, 'attendance_date' => '2026-12-02', 'status' => 'present', 'daily_wage' => 700, 'commission_amount' => 200])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('staff_attendances', ['user_id' => $staff->id, 'daily_wage' => 700, 'pay_amount' => 700, 'commission_amount' => 200]);
        $this->post('/admin/attendance', ['user_id' => $customer->id, 'attendance_date' => '2026-12-02', 'status' => 'present'])->assertSessionHasErrors('user_id');
    }

    public function test_attendance_calculates_monthly_half_day_and_prevents_future_or_outside_employment(): void
    {
        $employee = $this->employee(['salary_type' => 'monthly', 'salary_amount' => 31000, 'joined_on' => '2026-12-01']);
        $this->mark($employee, '2026-12-01', 'half_day', ['commission_amount' => 50]);
        $this->assertDatabaseHas('staff_attendances', ['employee_id' => $employee->id, 'pay_amount' => 500]);
        $summary = $this->summary($employee);
        $this->assertSame(550, $summary['net']);
        $this->assertSame(2, $summary['unmarkedDays']);
        $this->mark($employee, '2026-12-02', 'absent', ['pay_amount' => 900]);
        $this->assertDatabaseHas('staff_attendances', ['employee_id' => $employee->id, 'attendance_date' => '2026-12-02', 'pay_amount' => 0]);
        $this->post('/admin/employees/attendance', ['employee_id' => $employee->id, 'attendance_date' => '2026-12-04', 'status' => 'present'])->assertSessionHasErrors('attendance_date');
        $this->post('/admin/employees/attendance', ['employee_id' => $employee->id, 'attendance_date' => '2026-11-30', 'status' => 'present'])->assertSessionHasErrors('attendance_date');
    }

    public function test_monthly_day_rounding_reconciles_to_full_salary_and_rate_edits_keep_history(): void
    {
        $employee = $this->employee(['salary_type' => 'monthly', 'salary_amount' => 10000]);
        for ($day = 1; $day <= 30; $day++) {
            $this->mark($employee, sprintf('2026-11-%02d', $day));
        }
        $this->assertSame(10000, $this->summary($employee, '2026-11')['net']);
        $this->put('/admin/employees/'.$employee->id, $this->profile(['salary_type' => 'monthly', 'salary_amount' => 20000]))->assertSessionHasNoErrors();
        $this->assertSame(10000, $this->summary($employee->fresh(), '2026-11')['net']);
        $this->put('/admin/employees/'.$employee->id, $this->profile(['joined_on' => '2026-11-15']))->assertSessionHasErrors('joined_on');
    }

    public function test_approved_leave_updates_attendance_and_cancellation_restores_balance(): void
    {
        $employee = $this->employee();
        $this->actingAs($this->admin)->post('/admin/employees/leaves', ['employee_id' => $employee->id, 'type' => 'casual', 'starts_on' => '2026-12-01', 'ends_on' => '2026-12-02', 'reason' => 'Family matter'])->assertSessionHasNoErrors();
        $leave = EmployeeLeave::firstOrFail();
        $this->assertDatabaseCount('staff_attendances', 0);
        $this->patch('/admin/employees/leaves/'.$leave->id, ['status' => 'approved'])->assertSessionHasNoErrors();
        $this->assertDatabaseCount('staff_attendances', 2);
        $this->assertSame(2000, $this->summary($employee)['net']);
        $balance = app(EmployeeLeaveService::class)->balances(collect([$employee]), 2026)->get($employee->id);
        $this->assertSame(8, $balance['casual']['remaining']);
        $this->post('/admin/employees/attendance', ['employee_id' => $employee->id, 'attendance_date' => '2026-12-01', 'status' => 'absent'])->assertSessionHasErrors('status');
        $this->delete('/admin/employees/'.$employee->id.'/attendance/2026-12-01')->assertSessionHasErrors('status');
        $this->patch('/admin/employees/leaves/'.$leave->id, ['status' => 'cancelled'])->assertSessionHasNoErrors();
        $this->assertDatabaseCount('staff_attendances', 0);
        $this->assertSame(0, $this->summary($employee)['net']);
        $this->assertSame(10, app(EmployeeLeaveService::class)->balances(collect([$employee]), 2026)->get($employee->id)['casual']['remaining']);
    }

    public function test_overlaps_allowance_and_saved_attendance_are_checked_atomically(): void
    {
        $employee = $this->employee(['casual_allowance' => 1]);
        $leave = EmployeeLeave::create(['employee_id' => $employee->id, 'type' => 'casual', 'starts_on' => '2026-12-01', 'ends_on' => '2026-12-02', 'days' => 2, 'status' => 'pending', 'reason' => 'Family']);
        $this->actingAs($this->admin)->patch('/admin/employees/leaves/'.$leave->id, ['status' => 'approved'])->assertSessionHasErrors('status');
        $this->assertDatabaseCount('staff_attendances', 0);
        $this->assertSame('pending', $leave->fresh()->status);
        $employee->update(['casual_allowance' => 10]);
        $this->mark($employee, '2026-12-01');
        $this->patch('/admin/employees/leaves/'.$leave->id, ['status' => 'approved'])->assertSessionHasErrors('status');
        $this->assertDatabaseCount('staff_attendances', 1);
        $this->post('/admin/employees/leaves', ['employee_id' => $employee->id, 'type' => 'unpaid', 'starts_on' => '2026-12-02', 'ends_on' => '2026-12-03', 'reason' => 'Overlap'])->assertSessionHasErrors('starts_on');
    }

    public function test_leave_spans_years_and_future_days_do_not_earn_wages_early(): void
    {
        $employee = $this->employee(['casual_allowance' => 2]);
        $leave = EmployeeLeave::create(['employee_id' => $employee->id, 'type' => 'casual', 'starts_on' => '2026-12-31', 'ends_on' => '2027-01-02', 'days' => 3, 'status' => 'pending', 'reason' => 'Family']);
        $this->actingAs($this->admin)->patch('/admin/employees/leaves/'.$leave->id, ['status' => 'approved'])->assertSessionHasNoErrors();
        $service = app(EmployeeLeaveService::class);
        $this->assertSame(1, $service->balances(collect([$employee]), 2026)->get($employee->id)['casual']['used']);
        $this->assertSame(2, $service->balances(collect([$employee]), 2027)->get($employee->id)['casual']['used']);
        $this->assertSame(0, $this->summary($employee)['net']);
        $this->assertSame(0, $this->summary($employee, '2027-01')['net']);
    }

    public function test_salary_advance_loan_and_cash_repayment_reconcile_without_double_deductions(): void
    {
        $employee = $this->employee();
        for ($day = 1; $day <= 3; $day++) {
            $this->mark($employee, '2026-12-0'.$day);
        }
        $this->pay($this->payment($employee, 'loan', 1000));
        $this->pay($this->payment($employee, 'advance', 500));
        $salary = $this->payment($employee, 'salary', 2000, ['loan_recovery' => 500, 'method' => 'bkash', 'reference' => 'TEST-TXN']);
        $this->pay($salary);
        $this->pay($salary);
        $this->assertDatabaseCount('employee_payments', 3);
        $this->assertDatabaseCount('expenses', 2);
        $this->assertSame(3000, (int) DB::table('expenses')->sum('amount'));
        $summary = $this->summary($employee);
        $this->assertSame(0, $summary['due']);
        $this->assertSame(500, $summary['loanBalance']);
        $this->assertSame(2500, $summary['paid']);
        $this->pay($this->payment($employee, 'repayment', 500));
        $this->assertSame(0, $this->summary($employee)['loanBalance']);
        $this->post('/admin/employees/payments', $this->payment($employee, 'repayment', 1))->assertSessionHasErrors('amount');
        $this->post('/admin/employees/payments', $this->payment($employee, 'salary', 1))->assertSessionHasErrors('amount');
        $this->post('/admin/employees/payments', [...$salary, 'payroll_month' => '2026-11'])->assertSessionHasErrors('amount');
    }

    public function test_voids_restore_salary_and_loan_balances_and_remove_linked_expense(): void
    {
        $employee = $this->employee();
        $this->mark($employee, '2026-12-01');
        $this->pay($this->payment($employee, 'loan', 1000));
        $loan = EmployeePayment::where('type', 'loan')->firstOrFail();
        $this->pay($this->payment($employee, 'salary', 500, ['loan_recovery' => 500]));
        $salary = EmployeePayment::where('type', 'salary')->firstOrFail();
        $this->delete('/admin/expenses/'.$salary->expense_id)->assertSessionHasErrors('expense');
        $this->patch('/admin/employees/payments/'.$loan->id.'/void', ['reason' => 'Wrong loan'])->assertSessionHasErrors('reason');
        $this->assertNull($loan->fresh()->voided_at);
        $this->patch('/admin/employees/payments/'.$salary->id.'/void', ['reason' => 'Wrong payment'])->assertSessionHasNoErrors();
        $this->assertSame(1000, $this->summary($employee)['due']);
        $this->assertSame(1000, $this->summary($employee)['loanBalance']);
        $this->assertDatabaseCount('expenses', 0);
        $this->patch('/admin/employees/payments/'.$loan->id.'/void', ['reason' => 'Wrong loan'])->assertSessionHasNoErrors();
        $this->assertSame(0, $this->summary($employee)['loanBalance']);
        $this->assertDatabaseCount('employee_payments', 2);
    }

    public function test_bonus_deduction_and_zero_cash_salary_recovery_are_supported(): void
    {
        $employee = $this->employee();
        $this->mark($employee, '2026-12-01');
        $this->pay($this->payment($employee, 'bonus', 200));
        $this->pay($this->payment($employee, 'deduction', 100, ['notes' => 'Agreed adjustment']));
        $this->pay($this->payment($employee, 'loan', 500));
        $this->pay($this->payment($employee, 'salary', 0, ['loan_recovery' => 500]));
        $this->assertSame(1100, $this->summary($employee)['net']);
        $this->assertSame(600, $this->summary($employee)['due']);
        $this->assertSame(0, $this->summary($employee)['loanBalance']);
        $this->assertDatabaseCount('expenses', 1);
        $this->post('/admin/employees/payments', $this->payment($employee, 'deduction', 50))->assertSessionHasErrors('notes');
        $this->post('/admin/employees/payments', $this->payment($employee, 'loan', 0))->assertSessionHasErrors('amount');
    }

    public function test_history_and_money_survive_account_deletion_and_former_employees_remain_in_payroll(): void
    {
        $user = User::factory()->create(['role' => UserRole::Staff]);
        $employee = $this->employee(['ended_on' => '2026-12-02']);
        $employee->forceFill(['user_id' => $user->id])->save();
        $this->mark($employee, '2026-12-01');
        $user->delete();
        $this->assertNull($employee->fresh()->user_id);
        $this->assertDatabaseCount('staff_attendances', 1);
        $this->get('/admin/employees?tab=payroll')->assertInertia(fn (Assert $p) => $p->has('rows.data', 1));
        $this->get('/admin/employees?tab=attendance&date=2026-12-01')->assertInertia(fn (Assert $p) => $p->has('rows.data', 1));
        $this->get('/admin/employees?tab=attendance&date=2026-12-03')->assertInertia(fn (Assert $p) => $p->has('rows.data', 0));
    }

    public function test_export_uses_selected_month_and_neutralizes_spreadsheet_formulas(): void
    {
        $employee = $this->employee(['name' => '=HYPERLINK("bad")']);
        $this->mark($employee, '2026-11-01');
        $this->mark($employee, '2026-12-01', 'half_day');
        $response = $this->get('/admin/employees/export?month=2026-11&state=all');
        $response->assertOk()->assertDownload('employee-payroll-2026-11.csv');
        $content = $response->streamedContent();
        $this->assertStringContainsString("'=HYPERLINK", $content);
        $this->assertStringContainsString(',2026-11,1000,', $content);
        $this->get('/admin/employees/'.$employee->id.'/account?month=2026-12')->assertOk()->assertJsonPath('payroll.wages', 500)->assertHeader('Pragma', 'no-cache');
    }

    public function test_migration_backfills_legacy_records_without_changing_wages(): void
    {
        $migration = require database_path('migrations/2026_12_03_180000_create_employee_management_tables.php');
        $migration->down();
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        DB::table('staff_attendances')->insert(['user_id' => $staff->id, 'attendance_date' => '2025-03-04', 'status' => 'half_day', 'daily_wage' => 700, 'commission_amount' => 200, 'created_at' => now(), 'updated_at' => now()]);
        $migration->up();
        $employee = Employee::where('user_id', $staff->id)->firstOrFail();
        $this->assertSame('2025-03-04', $employee->joined_on->toDateString());
        $this->assertDatabaseHas('staff_attendances', ['employee_id' => $employee->id, 'daily_wage' => 700, 'pay_amount' => 700, 'commission_amount' => 200, 'status' => 'half_day']);
        $staff->delete();
        $this->assertDatabaseCount('staff_attendances', 1);
    }
}
