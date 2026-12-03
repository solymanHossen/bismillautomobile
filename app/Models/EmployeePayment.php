<?php

namespace App\Models;

use App\Casts\DateOnly;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeePayment extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['paid_on' => DateOnly::class, 'payroll_month' => DateOnly::class, 'amount' => 'integer', 'loan_recovery' => 'integer', 'voided_at' => 'datetime'];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function toFrontendArray(): array
    {
        return ['id' => $this->id, 'employeeId' => $this->employee_id, 'employeeName' => $this->employee->name, 'type' => $this->type, 'paidOn' => $this->paid_on->toDateString(), 'payrollMonth' => $this->payroll_month?->format('Y-m') ?? '', 'amount' => $this->amount, 'loanRecovery' => $this->loan_recovery, 'method' => $this->method, 'reference' => $this->reference ?? '', 'notes' => $this->notes ?? '', 'voided' => (bool) $this->voided_at, 'voidReason' => $this->void_reason ?? ''];
    }
}
