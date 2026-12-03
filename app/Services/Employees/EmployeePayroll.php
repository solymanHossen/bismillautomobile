<?php

namespace App\Services\Employees;

use App\Models\Employee;
use App\Models\EmployeePayment;
use App\Models\StaffAttendance;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

class EmployeePayroll
{
    public function dayPay(Employee $employee, string $date, string $status): float
    {
        $rate = $employee->salary_type === 'monthly' ? $employee->salary_amount / CarbonImmutable::parse($date)->daysInMonth : $employee->salary_amount;
        $factor = match ($status) {
            'present', 'paid_leave' => 1,
            'half_day' => 0.5,
            'weekly_off', 'holiday' => $employee->salary_type === 'monthly' ? 1 : 0,
            default => 0,
        };

        return round($rate * $factor, 2);
    }

    public function loanBalances(array $ids): Collection
    {
        return EmployeePayment::query()->whereIn('employee_id', $ids)->whereNull('voided_at')
            ->selectRaw("employee_id, SUM(CASE WHEN type = 'loan' THEN amount WHEN type = 'repayment' THEN -amount ELSE 0 END - loan_recovery) AS balance")
            ->groupBy('employee_id')->pluck('balance', 'employee_id');
    }

    public function summaries(Collection $employees, string $month): Collection
    {
        $start = CarbonImmutable::createFromFormat('!Y-m', $month);
        $end = $start->endOfMonth();
        $asOf = min($end->toDateString(), now('Asia/Dhaka')->toDateString());
        $ids = $employees->pluck('id')->all();
        $attendance = StaffAttendance::query()->whereIn('employee_id', $ids)->whereBetween('attendance_date', [$start->toDateString(), $asOf])
            ->selectRaw("employee_id, SUM(COALESCE(pay_amount, daily_wage)) AS wages, SUM(commission_amount) AS extras, COUNT(*) AS marked, SUM(CASE WHEN status = 'present' THEN 1 WHEN status = 'half_day' THEN 0.5 ELSE 0 END) AS present_days, SUM(CASE WHEN status IN ('paid_leave','unpaid_leave') THEN 1 ELSE 0 END) AS leave_days, SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent_days")
            ->groupBy('employee_id')->get()->keyBy('employee_id');
        $payments = EmployeePayment::query()->whereIn('employee_id', $ids)->whereNull('voided_at')->where('payroll_month', $start->toDateString())
            ->selectRaw("employee_id, SUM(CASE WHEN type IN ('salary','advance') THEN amount ELSE 0 END) AS paid, SUM(loan_recovery) AS recovered, SUM(CASE WHEN type = 'bonus' THEN amount ELSE 0 END) AS bonus, SUM(CASE WHEN type = 'deduction' THEN amount ELSE 0 END) AS deductions")
            ->groupBy('employee_id')->get()->keyBy('employee_id');
        $loans = $this->loanBalances($ids);

        return $employees->mapWithKeys(function (Employee $employee) use ($start, $asOf, $attendance, $payments, $loans) {
            $a = $attendance->get($employee->id);
            $p = $payments->get($employee->id);
            $wages = (int) round((float) ($a?->wages ?? 0));
            $extras = (int) ($a?->extras ?? 0);
            $bonus = (int) ($p?->bonus ?? 0);
            $deductions = (int) ($p?->deductions ?? 0);
            $net = max(0, $wages + $extras + $bonus - $deductions);
            $paid = (int) ($p?->paid ?? 0);
            $recovered = (int) ($p?->recovered ?? 0);
            $first = max($start->toDateString(), $employee->joined_on->toDateString());
            $last = min($asOf, $employee->ended_on?->toDateString() ?? $asOf);
            $eligibleDays = $first <= $last ? (int) CarbonImmutable::parse($first)->diffInDays($last) + 1 : 0;

            return [$employee->id => ['wages' => $wages, 'extras' => $extras, 'bonus' => $bonus, 'deductions' => $deductions, 'net' => $net, 'paid' => $paid, 'loanRecovered' => $recovered, 'due' => max(0, $net - $paid - $recovered), 'overpaid' => max(0, $paid + $recovered - $net), 'loanBalance' => (int) ($loans[$employee->id] ?? 0), 'presentDays' => (float) ($a?->present_days ?? 0), 'leaveDays' => (int) ($a?->leave_days ?? 0), 'absentDays' => (int) ($a?->absent_days ?? 0), 'unmarkedDays' => max(0, $eligibleDays - (int) ($a?->marked ?? 0))]];
        });
    }
}
