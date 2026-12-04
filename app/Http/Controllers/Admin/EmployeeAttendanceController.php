<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\StaffAttendance;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\Employees\EmployeePayroll;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class EmployeeAttendanceController extends Controller
{
    public function store(Request $request, EmployeePayroll $payroll): RedirectResponse
    {
        $data = $request->validate([
            'employee_id' => ['nullable', 'required_without:user_id', 'integer', 'exists:employees,id'],
            'user_id' => ['nullable', 'required_without:employee_id', Rule::exists('users', 'id')->whereIn('role', [UserRole::Staff->value, UserRole::SuperAdmin->value])],
            'attendance_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.now('Asia/Dhaka')->toDateString()],
            'status' => ['required', Rule::in(['present', 'half_day', 'absent', 'weekly_off', 'holiday'])],
            'pay_amount' => ['nullable', 'numeric', 'min:0', 'max:10000000', 'decimal:0,2'],
            'daily_wage' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            'commission_amount' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);
        DB::transaction(function () use ($data, $payroll) {
            if (! empty($data['employee_id'])) {
                $employee = Employee::query()->lockForUpdate()->findOrFail($data['employee_id']);
            } else {
                $user = User::query()->lockForUpdate()->findOrFail($data['user_id']);
                $employee = Employee::query()->firstOrCreate(['user_id' => $user->id], ['name' => $user->name, 'phone' => $user->phone, 'joined_on' => $data['attendance_date'], 'salary_type' => 'daily', 'salary_amount' => 0]);
                $employee = Employee::query()->lockForUpdate()->findOrFail($employee->id);
            }
            if (! $employee->employedOn($data['attendance_date'])) {
                throw ValidationException::withMessages(['attendance_date' => 'Select a date within this employee’s employment.']);
            }
            $record = StaffAttendance::query()->where('employee_id', $employee->id)->where('attendance_date', $data['attendance_date'])->first();
            if ($record?->employee_leave_id) {
                throw ValidationException::withMessages(['status' => 'This date belongs to approved leave. Cancel the leave first to change it.']);
            }
            $pay = (float) ($data['pay_amount'] ?? $data['daily_wage'] ?? $payroll->dayPay($employee, $data['attendance_date'], $data['status']));
            if ($data['status'] === 'absent') {
                $pay = 0;
            }
            $record = StaffAttendance::updateOrCreate(['employee_id' => $employee->id, 'attendance_date' => $data['attendance_date']], ['user_id' => $employee->user_id, 'status' => $data['status'], 'daily_wage' => (int) round($pay), 'pay_amount' => $pay, 'commission_amount' => (int) ($data['commission_amount'] ?? 0), 'notes' => $data['notes'] ?? null]);
            AuditLogger::log('updated', 'employees', "Attendance saved: {$employee->name}", $record, null, ['date' => $data['attendance_date'], 'status' => $data['status'], 'pay_amount' => $pay, 'commission_amount' => $record->commission_amount]);
        });

        return back()->with('success', 'Attendance saved.');
    }

    public function destroy(Employee $employee, string $date): RedirectResponse
    {
        validator(['date' => $date], ['date' => ['required', 'date_format:Y-m-d']])->validate();
        DB::transaction(function () use ($employee, $date) {
            Employee::query()->lockForUpdate()->findOrFail($employee->id);
            $record = StaffAttendance::query()->where('employee_id', $employee->id)->where('attendance_date', $date)->first();
            if (! $record) {
                return;
            }
            if ($record->employee_leave_id) {
                throw ValidationException::withMessages(['status' => 'Cancel the approved leave to clear this record.']);
            }
            AuditLogger::log('deleted', 'employees', "Attendance cleared: {$employee->name}", $record, ['date' => $date, 'status' => $record->status]);
            $record->delete();
        });

        return back()->with('success', 'Attendance cleared.');
    }
}
