<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Services\AuditLogger;
use App\Services\Employees\EmployeeLeaveService;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class EmployeeLeaveController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate(['employee_id' => ['required', 'integer', 'exists:employees,id'], 'type' => ['required', Rule::in(['casual', 'sick', 'annual', 'unpaid'])], 'starts_on' => ['required', 'date_format:Y-m-d'], 'ends_on' => ['required', 'date_format:Y-m-d', 'after_or_equal:starts_on'], 'reason' => ['required', 'string', 'max:500']]);
        $days = (int) CarbonImmutable::parse($data['starts_on'])->diffInDays($data['ends_on']) + 1;
        if ($days > 366) {
            throw ValidationException::withMessages(['ends_on' => 'Record at most 366 days in one leave request.']);
        }
        DB::transaction(function () use ($data, $days) {
            $employee = Employee::query()->lockForUpdate()->findOrFail($data['employee_id']);
            if (! $employee->employedOn($data['starts_on']) || ! $employee->employedOn($data['ends_on'])) {
                throw ValidationException::withMessages(['starts_on' => 'Leave must be within the employment dates.']);
            }
            if (EmployeeLeave::query()->where('employee_id', $employee->id)->whereIn('status', ['pending', 'approved'])->where('starts_on', '<=', $data['ends_on'])->where('ends_on', '>=', $data['starts_on'])->exists()) {
                throw ValidationException::withMessages(['starts_on' => 'An active leave request already covers these dates.']);
            }
            $leave = EmployeeLeave::create([...$data, 'days' => $days, 'status' => 'pending']);
            AuditLogger::log('created', 'employees', "Leave requested: {$employee->name}", $leave, null, ['type' => $leave->type, 'days' => $days]);
        });

        return back()->with('success', 'Leave recorded. Approve it to update attendance and the leave balance.');
    }

    public function review(Request $request, EmployeeLeave $leave, EmployeeLeaveService $service): RedirectResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(['approved', 'rejected', 'cancelled'])]]);
        $service->review($leave, $data['status'], $request->user()->id);

        return back()->with('success', 'Leave '.$data['status'].'.');
    }
}
