<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Expense extends Model
{
    use Auditable;

    protected $fillable = [
        'title',
        'category',
        'amount',
        'expense_date',
        'notes',
        'actor_name',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'expense_date' => 'date',
        ];
    }

    public function employeePayment(): HasOne
    {
        return $this->hasOne(EmployeePayment::class);
    }

    public function auditModuleName(): string
    {
        return 'expenses';
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['title', 'category', 'amount', 'expense_date'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'category' => $this->category,
            'amount' => $this->amount,
            'expenseDate' => $this->expense_date?->format('Y-m-d') ?? '',
            'expenseDateFormatted' => $this->expense_date?->format('d M Y') ?? '',
            'notes' => $this->notes ?? '',
            'actorName' => $this->actor_name ?? 'Admin',
            'payrollLinked' => (bool) ($this->employee_payment_exists ?? false),
        ];
    }
}
