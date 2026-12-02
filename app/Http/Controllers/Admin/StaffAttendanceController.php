<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\StaffAttendance;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StaffAttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $date = (string) $request->query('date', now()->toDateString());

        $staffMembers = User::query()
            ->whereIn('role', [UserRole::SuperAdmin->value, UserRole::Staff->value])
            ->orderBy('name')
            ->get(['id', 'name', 'phone', 'role']);

        $records = StaffAttendance::query()
            ->whereDate('attendance_date', $date)
            ->get()
            ->keyBy('user_id');

        $rows = $staffMembers->map(function (User $u) use ($records, $date): array {
            $rec = $records->get($u->id);

            return [
                'userId' => $u->id,
                'name' => $u->name,
                'phone' => $u->phone ?? '',
                'role' => $u->role->value,
                'attendanceDate' => $date,
                'status' => $rec?->status ?? 'present',
                'dailyWage' => (int) ($rec?->daily_wage ?? 0),
                'commissionAmount' => (int) ($rec?->commission_amount ?? 0),
                'notes' => $rec?->notes ?? '',
                'recorded' => (bool) $rec,
            ];
        })->values();

        $monthStart = now()->startOfMonth()->toDateString();
        $monthEnd = now()->endOfMonth()->toDateString();
        $monthPayroll = (int) StaffAttendance::query()
            ->whereBetween('attendance_date', [$monthStart, $monthEnd])
            ->selectRaw('COALESCE(SUM(daily_wage + commission_amount), 0) as total')
            ->value('total');

        return Inertia::render('admin/attendance', [
            'selectedDate' => $date,
            'rows' => $rows,
            'monthPayroll' => $monthPayroll,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'attendance_date' => ['required', 'date'],
            'status' => ['required', Rule::in(['present', 'half_day', 'absent'])],
            'daily_wage' => ['required', 'integer', 'min:0'],
            'commission_amount' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        StaffAttendance::updateOrCreate(
            [
                'user_id' => $validated['user_id'],
                'attendance_date' => $validated['attendance_date'],
            ],
            [
                'status' => $validated['status'],
                'daily_wage' => (int) $validated['daily_wage'],
                'commission_amount' => (int) ($validated['commission_amount'] ?? 0),
                'notes' => $validated['notes'] ?? null,
            ],
        );

        return back()->with('success', 'Attendance & wage saved.');
    }
}
