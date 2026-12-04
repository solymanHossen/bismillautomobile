<?php

namespace App\Services\Employees;

use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\StaffAttendance;
use App\Services\AuditLogger;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class EmployeeLeaveService
{
    public function balances(Collection $employees, int $year): Collection
    {
        $start = sprintf('%04d-01-01', $year);
        $end = sprintf('%04d-12-31', $year);
        $leaves = EmployeeLeave::query()->whereIn('employee_id', $employees->pluck('id'))->where('status', 'approved')
            ->where('starts_on', '<=', $end)->where('ends_on', '>=', $start)->get()->groupBy('employee_id');

        return $employees->mapWithKeys(function (Employee $employee) use ($leaves, $start, $end) {
            $used = ['casual' => 0, 'sick' => 0, 'annual' => 0, 'unpaid' => 0];
            foreach ($leaves->get($employee->id, collect()) as $leave) {
                $first = max($start, $leave->starts_on->toDateString());
                $last = min($end, $leave->ends_on->toDateString());
                $used[$leave->type] += (int) CarbonImmutable::parse($first)->diffInDays($last) + 1;
            }

            return [$employee->id => collect($used)->mapWithKeys(fn ($days, $type) => [$type => ['used' => $days, 'allowance' => $type === 'unpaid' ? null : $employee->{$type.'_allowance'}, 'remaining' => $type === 'unpaid' ? null : max(0, $employee->{$type.'_allowance'} - $days)]])->all()];
        });
    }

    public function review(EmployeeLeave $leave, string $status, int $actorId): void
    {
        DB::transaction(function () use ($leave, $status, $actorId) {
            $employee = Employee::query()->lockForUpdate()->findOrFail($leave->employee_id);
            $leave = EmployeeLeave::query()->lockForUpdate()->findOrFail($leave->id);
            if ($leave->status === $status) {
                return;
            }
            if (($leave->status !== 'pending' && $status !== 'cancelled') || ($status === 'cancelled' && ! in_array($leave->status, ['pending', 'approved'], true))) {
                throw ValidationException::withMessages(['status' => 'This leave has already been reviewed.']);
            }
            if ($status === 'approved') {
                if (! $employee->employedOn($leave->starts_on->toDateString()) || ! $employee->employedOn($leave->ends_on->toDateString())) {
                    throw ValidationException::withMessages(['status' => 'Leave must be within the employment dates.']);
                }
                if (EmployeeLeave::query()->where('employee_id', $employee->id)->where('status', 'approved')->where('starts_on', '<=', $leave->ends_on)->where('ends_on', '>=', $leave->starts_on)->exists()) {
                    throw ValidationException::withMessages(['status' => 'These dates overlap another approved leave.']);
                }
                if (StaffAttendance::query()->where('employee_id', $employee->id)->whereBetween('attendance_date', [$leave->starts_on->toDateString(), $leave->ends_on->toDateString()])->exists()) {
                    throw ValidationException::withMessages(['status' => 'Attendance is already saved for these dates. Clear those attendance records before approving.']);
                }
                if ($leave->type !== 'unpaid') {
                    foreach (range($leave->starts_on->year, $leave->ends_on->year) as $year) {
                        $first = max("$year-01-01", $leave->starts_on->toDateString());
                        $last = min("$year-12-31", $leave->ends_on->toDateString());
                        $requested = (int) CarbonImmutable::parse($first)->diffInDays($last) + 1;
                        $balance = $this->balances(collect([$employee]), $year)->get($employee->id)[$leave->type]['remaining'];
                        if ($requested > $balance) {
                            throw ValidationException::withMessages(['status' => "Not enough {$leave->type} leave in {$year}. Update the allowance or record unpaid leave."]);
                        }
                    }
                }
                $payroll = app(EmployeePayroll::class);
                foreach (CarbonPeriod::create($leave->starts_on, $leave->ends_on) as $day) {
                    $attendanceStatus = $leave->type === 'unpaid' ? 'unpaid_leave' : 'paid_leave';
                    $pay = $payroll->dayPay($employee, $day->toDateString(), $attendanceStatus);
                    StaffAttendance::create(['employee_id' => $employee->id, 'user_id' => $employee->user_id, 'employee_leave_id' => $leave->id, 'attendance_date' => $day->toDateString(), 'status' => $attendanceStatus, 'daily_wage' => (int) round($pay), 'pay_amount' => $pay, 'commission_amount' => 0]);
                }
            } elseif ($status === 'cancelled' && $leave->status === 'approved') {
                StaffAttendance::query()->where('employee_leave_id', $leave->id)->delete();
            }
            $oldStatus = $leave->status;
            $leave->update(['status' => $status, 'reviewed_by' => $actorId, 'reviewed_at' => now()]);
            AuditLogger::log('updated', 'employees', "Leave {$status}: {$employee->name}", $leave, ['status' => $oldStatus], ['status' => $status, 'days' => $leave->days]);
        });
    }
}
