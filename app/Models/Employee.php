<?php

namespace App\Models;

use App\Casts\DateOnly;
use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Employee extends Model
{
    use Auditable;

    protected $fillable = ['user_id', 'name', 'phone', 'designation', 'joined_on', 'ended_on', 'salary_type', 'salary_amount', 'weekly_off', 'casual_allowance', 'sick_allowance', 'annual_allowance', 'emergency_contact', 'address'];

    protected function casts(): array
    {
        return ['joined_on' => DateOnly::class, 'ended_on' => DateOnly::class, 'salary_amount' => 'integer', 'weekly_off' => 'integer', 'casual_allowance' => 'integer', 'sick_allowance' => 'integer', 'annual_allowance' => 'integer'];
    }

    public function auditModuleName(): string
    {
        return 'employees';
    }

    public function auditWatchFields(): array
    {
        return ['name', 'designation', 'joined_on', 'ended_on', 'salary_type', 'salary_amount', 'casual_allowance', 'sick_allowance', 'annual_allowance'];
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(StaffAttendance::class);
    }

    public function leaves(): HasMany
    {
        return $this->hasMany(EmployeeLeave::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(EmployeePayment::class);
    }

    public function employedOn(string $date): bool
    {
        return $date >= $this->joined_on->toDateString() && (! $this->ended_on || $date <= $this->ended_on->toDateString());
    }

    public function toFrontendArray(): array
    {
        return ['id' => $this->id, 'code' => 'EMP-'.str_pad((string) $this->id, 4, '0', STR_PAD_LEFT), 'name' => $this->name, 'phone' => $this->phone ?? '', 'designation' => $this->designation ?? '', 'joinedOn' => $this->joined_on->toDateString(), 'endedOn' => $this->ended_on?->toDateString() ?? '', 'salaryType' => $this->salary_type, 'salaryAmount' => $this->salary_amount, 'weeklyOff' => $this->weekly_off, 'casualAllowance' => $this->casual_allowance, 'sickAllowance' => $this->sick_allowance, 'annualAllowance' => $this->annual_allowance, 'emergencyContact' => $this->emergency_contact ?? '', 'address' => $this->address ?? ''];
    }
}
