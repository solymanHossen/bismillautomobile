<?php

namespace App\Models;

use App\Casts\DateOnly;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StaffAttendance extends Model
{
    protected $fillable = [
        'user_id',
        'employee_id',
        'employee_leave_id',
        'pay_amount',
        'attendance_date',
        'status',
        'daily_wage',
        'commission_amount',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'employee_id' => 'integer',
            'employee_leave_id' => 'integer',
            'pay_amount' => 'decimal:2',
            'attendance_date' => DateOnly::class,
            'daily_wage' => 'integer',
            'commission_amount' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'userId' => $this->user_id,
            'userName' => $this->user?->name ?? 'Staff',
            'userRole' => $this->user?->role?->value ?? 'staff',
            'attendanceDate' => $this->attendance_date?->format('Y-m-d') ?? '',
            'status' => $this->status,
            'dailyWage' => $this->daily_wage,
            'commissionAmount' => $this->commission_amount,
            'notes' => $this->notes ?? '',
        ];
    }
}
