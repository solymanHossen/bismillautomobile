<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\EmployeePayment;
use App\Models\Expense;
use App\Services\AuditLogger;
use App\Services\Employees\EmployeePayroll;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class EmployeePaymentController extends Controller
{
    public function store(Request $request, EmployeePayroll $payroll): RedirectResponse
    {
        $data = $request->validate([
            'request_id' => ['required', 'uuid'], 'employee_id' => ['required', 'integer', 'exists:employees,id'],
            'type' => ['required', Rule::in(['salary', 'advance', 'loan', 'repayment', 'bonus', 'deduction'])],
            'paid_on' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.now('Asia/Dhaka')->toDateString()],
            'payroll_month' => ['nullable', 'required_if:type,salary,advance,bonus,deduction', 'date_format:Y-m'],
            'amount' => ['required', 'integer', 'min:0', 'max:10000000'],
            'loan_recovery' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            'method' => ['required', Rule::in(['cash', 'bkash', 'nagad', 'bank'])],
            'reference' => ['nullable', 'string', 'max:100'], 'notes' => ['nullable', 'required_if:type,deduction', 'string', 'max:500'],
        ]);
        DB::transaction(function () use ($data, $payroll, $request) {
            $employee = Employee::query()->lockForUpdate()->findOrFail($data['employee_id']);
            $existing = EmployeePayment::query()->where('request_id', $data['request_id'])->first();
            if ($existing) {
                if ($existing->employee_id !== $employee->id || $existing->type !== $data['type'] || $existing->amount !== (int) $data['amount'] || $existing->loan_recovery !== (int) ($data['loan_recovery'] ?? 0) || $existing->paid_on->toDateString() !== $data['paid_on'] || ($existing->payroll_month?->format('Y-m') ?? null) !== (in_array($data['type'], ['salary', 'advance', 'bonus', 'deduction'], true) ? $data['payroll_month'] : null) || $existing->method !== $data['method'] || $existing->reference !== ($data['reference'] ?? null) || $existing->notes !== ($data['notes'] ?? null)) {
                    throw ValidationException::withMessages(['amount' => 'This submission was already used. Close the form and try again.']);
                }

                return;
            }
            $recovery = (int) ($data['loan_recovery'] ?? 0);
            $amount = (int) $data['amount'];
            if (($amount === 0 && $recovery === 0) || ($data['type'] !== 'salary' && ($amount === 0 || $recovery > 0))) {
                throw ValidationException::withMessages(['amount' => 'Enter a positive amount. Loan deduction is available only with a salary payment.']);
            }
            $loan = (int) ($payroll->loanBalances([$employee->id])->get($employee->id) ?? 0);
            if ($recovery > $loan || ($data['type'] === 'repayment' && $amount > $loan)) {
                throw ValidationException::withMessages(['amount' => 'The repayment exceeds the outstanding loan.']);
            }
            $month = in_array($data['type'], ['salary', 'advance', 'bonus', 'deduction'], true) ? $data['payroll_month'].'-01' : null;
            if ($data['type'] === 'salary') {
                $summary = $payroll->summaries(collect([$employee]), $data['payroll_month'])->get($employee->id);
                if ($amount + $recovery > $summary['due']) {
                    throw ValidationException::withMessages(['amount' => 'Cash plus loan deduction exceeds the salary due. Use Advance for money paid before wages are earned.']);
                }
            }
            $payment = EmployeePayment::create(['request_id' => $data['request_id'], 'employee_id' => $employee->id, 'type' => $data['type'], 'paid_on' => $data['paid_on'], 'payroll_month' => $month, 'amount' => $amount, 'loan_recovery' => $recovery, 'method' => $data['method'], 'reference' => $data['reference'] ?? null, 'notes' => $data['notes'] ?? null, 'recorded_by' => $request->user()->id]);
            if (in_array($data['type'], ['salary', 'advance'], true)) {
                $expense = Expense::create(['title' => 'Payroll: '.$employee->name.' · '.$data['payroll_month'], 'category' => 'salary', 'amount' => $amount + $recovery, 'expense_date' => $data['paid_on'], 'notes' => 'Employee transaction #'.$payment->id.'; '.$data['type'].'; cash '.$amount.'; loan deduction '.$recovery, 'actor_name' => $request->user()->name]);
                $payment->update(['expense_id' => $expense->id]);
            }
            AuditLogger::log('created', 'employees', "{$data['type']} recorded: {$employee->name}", $payment, null, ['type' => $data['type'], 'amount' => $amount, 'loan_recovery' => $recovery, 'payroll_month' => $month]);
        });

        return back()->with('success', 'Employee account updated.');
    }

    public function void(Request $request, EmployeePayment $payment, EmployeePayroll $payroll): RedirectResponse
    {
        $data = $request->validate(['reason' => ['required', 'string', 'max:250']]);
        DB::transaction(function () use ($data, $payment, $payroll, $request) {
            Employee::query()->lockForUpdate()->findOrFail($payment->employee_id);
            $payment = EmployeePayment::query()->lockForUpdate()->findOrFail($payment->id);
            if ($payment->voided_at) {
                return;
            }
            $payment->update(['voided_at' => now(), 'voided_by' => $request->user()->id, 'void_reason' => $data['reason']]);
            if ((int) ($payroll->loanBalances([$payment->employee_id])->get($payment->employee_id) ?? 0) < 0) {
                throw ValidationException::withMessages(['reason' => 'This loan already has repayments. Void those repayments before voiding the loan.']);
            }
            if ($payment->expense_id) {
                Expense::query()->findOrFail($payment->expense_id)->delete();
            }
            AuditLogger::log('updated', 'employees', "Employee transaction voided: #{$payment->id}", $payment, null, ['voided' => true, 'reason' => $data['reason']]);
        });

        return back()->with('success', 'Transaction voided. The original record remains in history.');
    }
}
