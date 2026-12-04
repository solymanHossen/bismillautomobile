<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\EmployeeRequest;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\EmployeePayment;
use App\Models\StaffAttendance;
use App\Services\AuditLogger;
use App\Services\Employees\EmployeeLeaveService;
use App\Services\Employees\EmployeePayroll;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EmployeeController extends Controller
{
    private function filters(Request $request): array
    {
        return $request->validate(['tab' => ['sometimes', Rule::in(['employees', 'attendance', 'leave', 'payroll'])], 'date' => ['sometimes', 'date_format:Y-m-d'], 'month' => ['sometimes', 'date_format:Y-m'], 'q' => ['nullable', 'string', 'max:100'], 'state' => ['sometimes', Rule::in(['active', 'ended', 'all'])], 'status' => ['sometimes', Rule::in(['all', 'pending', 'approved', 'rejected', 'cancelled'])], 'employee_id' => ['nullable', 'integer', 'exists:employees,id'], 'page' => ['sometimes', 'integer', 'min:1']]) + ['tab' => 'employees', 'date' => now('Asia/Dhaka')->toDateString(), 'month' => now('Asia/Dhaka')->format('Y-m'), 'q' => '', 'state' => $request->query('tab', 'employees') === 'employees' ? 'active' : 'all', 'status' => 'all', 'employee_id' => null];
    }

    private function employees(array $filters): Builder
    {
        return Employee::query()->when($filters['q'], fn ($q, $term) => $q->where(fn ($search) => $search->where('name', 'like', '%'.$term.'%')->orWhere('phone', 'like', '%'.$term.'%')->orWhere('designation', 'like', '%'.$term.'%')))
            ->when($filters['employee_id'], fn ($q, $id) => $q->whereKey($id))
            ->when($filters['state'] === 'active', fn ($q) => $q->where(fn ($q) => $q->whereNull('ended_on')->orWhere('ended_on', '>=', now('Asia/Dhaka')->toDateString())))
            ->when($filters['state'] === 'ended', fn ($q) => $q->where('ended_on', '<', now('Asia/Dhaka')->toDateString()));
    }

    public function index(Request $request, EmployeePayroll $payroll, EmployeeLeaveService $leaveService): Response
    {
        $filters = $this->filters($request);
        $query = $this->employees($filters);
        $monthStart = $filters['month'].'-01';
        $leaveQuery = EmployeeLeave::query()->whereHas('employee', fn ($q) => $q->whereIn('id', (clone $query)->select('id')))
            ->where('starts_on', '<=', CarbonImmutable::parse($monthStart)->endOfMonth()->toDateString())
            ->where('ends_on', '>=', $monthStart);
        $leaveCounts = $filters['tab'] === 'leave'
            ? (clone $leaveQuery)->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status')->map(fn ($count) => (int) $count)->all()
            : [];
        $leaveCounts['all'] = array_sum($leaveCounts);
        $stateQuery = $this->employees(array_replace($filters, ['state' => 'all']));
        if ($filters['tab'] === 'attendance') {
            $stateQuery->where('joined_on', '<=', $filters['date'])->where(fn ($q) => $q->whereNull('ended_on')->orWhere('ended_on', '>=', $filters['date']));
        }
        $currentDate = now('Asia/Dhaka')->toDateString();
        $employeeCounts = [
            'all' => (clone $stateQuery)->count(),
            'active' => (clone $stateQuery)->where(fn ($q) => $q->whereNull('ended_on')->orWhere('ended_on', '>=', $currentDate))->count(),
            'ended' => (clone $stateQuery)->where('ended_on', '<', $currentDate)->count(),
        ];
        $rows = match ($filters['tab']) {
            'leave' => (clone $leaveQuery)->with('employee:id,name')->when($filters['status'] !== 'all', fn ($q) => $q->where('status', $filters['status']))->latest('id')->paginate(25)->withQueryString()->through(fn ($record) => $record->toFrontendArray()),
            default => $query->when($filters['tab'] === 'attendance', fn ($q) => $q->where('joined_on', '<=', $filters['date'])->where(fn ($q) => $q->whereNull('ended_on')->orWhere('ended_on', '>=', $filters['date'])))->orderBy('name')->orderBy('id')->paginate(25)->withQueryString(),
        };
        if ($filters['tab'] !== 'leave') {
            $employees = $rows->getCollection();
            $balances = $filters['tab'] === 'employees' ? $leaveService->balances($employees, (int) substr($filters['month'], 0, 4)) : collect();
            $summaries = $filters['tab'] === 'payroll' ? $payroll->summaries($employees, $filters['month']) : collect();
            $attendance = $filters['tab'] === 'attendance' ? StaffAttendance::query()->whereIn('employee_id', $employees->pluck('id'))->where('attendance_date', $filters['date'])->get()->keyBy('employee_id') : collect();
            $rows->setCollection($employees->map(function (Employee $employee) use ($balances, $summaries, $attendance, $filters, $payroll) {
                $row = $employee->toFrontendArray();
                if ($filters['tab'] === 'employees') {
                    $row['leaveBalance'] = $balances->get($employee->id);
                }
                if ($summaries->has($employee->id)) {
                    $row['payroll'] = $summaries->get($employee->id);
                }
                if ($filters['tab'] === 'attendance') {
                    $record = $attendance->get($employee->id);
                    $status = $record?->status ?? ($employee->weekly_off === (int) date('w', strtotime($filters['date'])) ? 'weekly_off' : 'present');
                    $row['attendance'] = ['recorded' => (bool) $record, 'status' => $status, 'payAmount' => $record ? (float) ($record->pay_amount ?? $record->daily_wage) : $payroll->dayPay($employee, $filters['date'], $status), 'commissionAmount' => (int) ($record?->commission_amount ?? 0), 'notes' => $record?->notes ?? '', 'leaveId' => $record?->employee_leave_id];
                }

                return $row;
            }));
        }
        $today = now('Asia/Dhaka')->toDateString();
        $summary = ['active' => Employee::query()->where('joined_on', '<=', $today)->where(fn ($q) => $q->whereNull('ended_on')->orWhere('ended_on', '>=', $today))->count(), 'presentToday' => StaffAttendance::query()->where('attendance_date', $today)->whereIn('status', ['present', 'half_day'])->count(), 'pendingLeaves' => EmployeeLeave::query()->where('status', 'pending')->count(), 'loanBalance' => (int) EmployeePayment::query()->whereNull('voided_at')->selectRaw("COALESCE(SUM(CASE WHEN type = 'loan' THEN amount WHEN type = 'repayment' THEN -amount ELSE 0 END - loan_recovery), 0) AS balance")->value('balance')];

        return Inertia::render('admin/employees', ['filters' => $filters, 'rows' => $rows, 'filterCounts' => ['employees' => $employeeCounts, 'leave' => $leaveCounts], 'summary' => $summary, 'today' => $today, 'selectedEmployee' => $filters['employee_id'] ? Employee::query()->find($filters['employee_id'], ['id', 'name']) : null]);
    }

    public function store(EmployeeRequest $request): RedirectResponse
    {
        Employee::create($request->validated());

        return back()->with('success', 'Employee added. No login account is required.');
    }

    public function update(EmployeeRequest $request, Employee $employee): RedirectResponse
    {
        DB::transaction(function () use ($request, $employee) {
            $employee = Employee::query()->lockForUpdate()->findOrFail($employee->id);
            $data = $request->validated();
            $records = StaffAttendance::query()->where('employee_id', $employee->id);
            if ((clone $records)->where('attendance_date', '<', $data['joined_on'])->exists() || (! empty($data['ended_on']) && (clone $records)->where('attendance_date', '>', $data['ended_on'])->exists()) || EmployeeLeave::query()->where('employee_id', $employee->id)->whereIn('status', ['pending', 'approved'])->where(fn ($q) => $q->where('starts_on', '<', $data['joined_on'])->when(! empty($data['ended_on']), fn ($q) => $q->orWhere('ends_on', '>', $data['ended_on'])))->exists()) {
                throw ValidationException::withMessages(['joined_on' => 'Employment dates cannot exclude existing attendance or active leave. Correct those records first.']);
            }
            $employee->update($data);
        });

        return back()->with('success', 'Employee updated. Existing attendance pay remains unchanged.');
    }

    public function options(Request $request): JsonResponse
    {
        $data = $request->validate(['q' => ['nullable', 'string', 'max:100']]);

        return response()->json(['employees' => Employee::query()->when($data['q'] ?? '', fn ($q, $search) => $q->where(fn ($q) => $q->where('name', 'like', '%'.$search.'%')->orWhere('phone', 'like', '%'.$search.'%')))->orderBy('name')->limit(20)->get(['id', 'name', 'designation'])]);
    }

    public function account(Request $request, Employee $employee, EmployeePayroll $payroll, EmployeeLeaveService $leaveService): JsonResponse
    {
        $filters = $this->filters($request);
        $payments = $employee->payments()->with('employee:id,name')->latest('paid_on')->latest('id')->paginate(20)->through(fn ($record) => $record->toFrontendArray());

        return response()->json(['employee' => $employee->toFrontendArray(), 'payroll' => $payroll->summaries(collect([$employee]), $filters['month'])->get($employee->id), 'leaveBalance' => $leaveService->balances(collect([$employee]), (int) substr($filters['month'], 0, 4))->get($employee->id), 'payments' => $payments]);
    }

    public function export(Request $request, EmployeePayroll $payroll): StreamedResponse
    {
        $filters = $this->filters($request);
        AuditLogger::log('exported', 'employees', 'Employee payroll exported: '.$filters['month']);

        return response()->streamDownload(function () use ($filters, $payroll) {
            $stream = fopen('php://output', 'w');
            fwrite($stream, "\xEF\xBB\xBF");
            fputcsv($stream, ['Employee ID', 'Name', 'Month', 'Wages BDT', 'Commission / OT BDT', 'Bonus BDT', 'Deduction BDT', 'Net BDT', 'Cash paid / advance BDT', 'Loan deducted BDT', 'Due BDT', 'Overpaid BDT', 'Loan balance BDT', 'Unmarked days'], escape: '');
            $this->employees($filters)->orderBy('id')->chunkById(100, function ($employees) use ($stream, $payroll, $filters) {
                $summaries = $payroll->summaries($employees, $filters['month']);
                foreach ($employees as $employee) {
                    $p = $summaries->get($employee->id);
                    $name = preg_match('/^[=+@\-\t\r\n]/u', $employee->name) ? "'".$employee->name : $employee->name;
                    fputcsv($stream, ['EMP-'.$employee->id, $name, $filters['month'], $p['wages'], $p['extras'], $p['bonus'], $p['deductions'], $p['net'], $p['paid'], $p['loanRecovered'], $p['due'], $p['overpaid'], $p['loanBalance'], $p['unmarkedDays']], escape: '');
                }
            });
            fclose($stream);
        }, 'employee-payroll-'.$filters['month'].'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
