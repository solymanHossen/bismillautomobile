<?php

namespace App\Models;

use App\Casts\DateOnly;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeLeave extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['starts_on' => DateOnly::class, 'ends_on' => DateOnly::class, 'days' => 'integer', 'reviewed_at' => 'datetime'];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function toFrontendArray(): array
    {
        return ['id' => $this->id, 'employeeId' => $this->employee_id, 'employeeName' => $this->employee->name, 'type' => $this->type, 'startsOn' => $this->starts_on->toDateString(), 'endsOn' => $this->ends_on->toDateString(), 'days' => $this->days, 'status' => $this->status, 'reason' => $this->reason];
    }
}
