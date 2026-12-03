import { DataList, DataListEmpty, DataListFooter, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { AccountDialog } from '@/components/employees/account-dialog';
import { AttendanceRow } from '@/components/employees/attendance-row';
import { EmployeeEditor } from '@/components/employees/employee-editor';
import { EmployeeSelect } from '@/components/employees/employee-select';
import { LeaveEditor } from '@/components/employees/leave-editor';
import { LeaveRow } from '@/components/employees/leave-row';
import { PaymentEditor } from '@/components/employees/payment-editor';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { money, type Employee, type EmployeeFilters, type EmployeeTab, type LeaveRecord, type PageResult } from '@/types/employees';
import { Head, router } from '@inertiajs/react';
import { CalendarCheck2, CalendarDays, ChevronLeft, ChevronRight, Download, Loader2, Pencil, Plus, Search, Users, Wallet, X } from 'lucide-react';
import { useState } from 'react';

interface Props {
    filters: EmployeeFilters;
    filterCounts: { employees: Record<string, number>; leave: Record<string, number> };
    rows: PageResult<Employee | LeaveRecord>;
    summary: { active: number; presentToday: number; pendingLeaves: number; loanBalance: number };
    today: string;
    selectedEmployee: { id: number; name: string } | null;
}
const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Employees', href: '/admin/employees' },
];
const tabs = [
    { value: 'employees', label: 'Employees', icon: Users },
    { value: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
    { value: 'leave', label: 'Leave', icon: CalendarDays },
    { value: 'payroll', label: 'Payroll', icon: Wallet },
] as const;
const descriptions: Record<EmployeeTab, string> = {
    employees: 'People, pay settings and leave balances in one place.',
    attendance: 'Mark the day, review pay and save each employee’s attendance.',
    leave: 'Record and approve leave. Attendance and balances stay connected.',
    payroll: 'Review earned wages, pay salary and track advances and loans.',
};
export default function Employees({ filters, rows, filterCounts, summary, today, selectedEmployee }: Props) {
    const [search, setSearch] = useState(filters.q ?? '');
    const [loading, setLoading] = useState(false);
    const [editor, setEditor] = useState<Employee | 'new' | null>(null);
    const [leaveOpen, setLeaveOpen] = useState(false);
    const [paymentFor, setPaymentFor] = useState<{ id: number; name: string } | 'new' | null>(null);
    const [accountFor, setAccountFor] = useState<{ id: number; name: string } | null>(null);
    const visit = (changes: Partial<EmployeeFilters>) => {
        const query = Object.fromEntries(
            Object.entries({ ...filters, q: search, ...changes, page: undefined }).filter(
                ([, value]) => value !== null && value !== '' && value !== undefined,
            ),
        );
        router.get('/admin/employees', query, { preserveScroll: true, onStart: () => setLoading(true), onFinish: () => setLoading(false) });
    };
    const exportQuery = new URLSearchParams({
        month: filters.month,
        q: filters.q ?? '',
        state: filters.state,
        ...(filters.employee_id ? { employee_id: String(filters.employee_id) } : {}),
    }).toString();
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Employee Management" />
            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1">
                        <DashboardPageTitle>Employee Management</DashboardPageTitle>
                        <DashboardPageDescription>{descriptions[filters.tab]}</DashboardPageDescription>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {filters.tab === 'payroll' && (
                            <Button size="comfortable" variant="outline" asChild>
                                <a href={`/admin/employees/export?${exportQuery}`}>
                                    <Download className="size-4" />
                                    Export
                                </a>
                            </Button>
                        )}
                        <Button
                            size="comfortable"
                            onClick={() => {
                                if (filters.tab === 'employees' || filters.tab === 'attendance') setEditor('new');
                                else if (filters.tab === 'leave') setLeaveOpen(true);
                                else setPaymentFor('new');
                            }}
                        >
                            <Plus className="size-4" />
                            {filters.tab === 'leave' ? 'Record leave' : filters.tab === 'payroll' ? 'Add entry' : 'Add employee'}
                        </Button>
                    </div>
                </DashboardPageHeader>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                        { label: 'Active employees', value: summary.active, icon: Users },
                        { label: 'Present today', value: summary.presentToday, icon: CalendarCheck2 },
                        { label: 'Leave awaiting review', value: summary.pendingLeaves, icon: CalendarDays },
                        { label: 'Outstanding loans', value: money(summary.loanBalance), icon: Wallet },
                    ].map((item) => (
                        <Card key={item.label} variant="panel">
                            <CardContent className="flex items-start justify-between gap-2 p-4 sm:p-5">
                                <div className="min-w-0">
                                    <p className="text-muted-foreground text-xs sm:text-sm">{item.label}</p>
                                    <p className="mt-2 truncate text-2xl font-semibold tracking-tight tabular-nums">{item.value}</p>
                                </div>
                                <item.icon className="text-primary mt-0.5 size-4 shrink-0" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        <nav aria-label="Employee management" className="border-border grid grid-cols-2 gap-1 border-b p-2 sm:flex">
                            {tabs.map((tab) => (
                                <Button
                                    key={tab.value}
                                    type="button"
                                    variant={filters.tab === tab.value ? 'secondary' : 'ghost'}
                                    size="comfortable"
                                    aria-current={filters.tab === tab.value ? 'page' : undefined}
                                    disabled={loading}
                                    onClick={() => visit({ tab: tab.value, state: tab.value === 'employees' ? 'active' : 'all', status: 'all' })}
                                    className="min-w-0 justify-center sm:min-w-32"
                                >
                                    <tab.icon className="size-4" />
                                    {tab.label}
                                    {tab.value === 'leave' && summary.pendingLeaves > 0 && (
                                        <span className="bg-primary/10 text-primary rounded-md px-1.5 text-xs">{summary.pendingLeaves}</span>
                                    )}
                                </Button>
                            ))}
                        </nav>
                        <DataListToolbar className="flex flex-col gap-4">
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        visit({ q: search });
                                    }}
                                    className="flex min-w-0 flex-1 gap-2"
                                >
                                    <div className="relative min-w-0 flex-1">
                                        <Label htmlFor="employee-search" className="sr-only">
                                            Search employees
                                        </Label>
                                        <Search className="text-muted-foreground absolute top-4 left-3.5 size-4" />
                                        <Input
                                            id="employee-search"
                                            density="comfortable"
                                            value={search}
                                            maxLength={100}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder="Search name, phone or designation…"
                                            className="pl-10"
                                        />
                                    </div>
                                    <Button size="comfortable" type="submit" variant="outline" disabled={loading} aria-label="Search">
                                        {loading ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                                    </Button>
                                </form>
                                <div className="grid grid-cols-2 gap-3 lg:flex">
                                    <div className="min-w-0 space-y-1.5 lg:w-44">
                                        <Label htmlFor="employee-period">
                                            {filters.tab === 'attendance'
                                                ? 'Attendance date'
                                                : filters.tab === 'employees'
                                                  ? 'Leave balance month'
                                                  : 'Month'}
                                        </Label>
                                        <Input
                                            id="employee-period"
                                            density="comfortable"
                                            type={filters.tab === 'attendance' ? 'date' : 'month'}
                                            value={filters.tab === 'attendance' ? filters.date : filters.month}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (value && (filters.tab === 'attendance' ? /^\d{4}-\d{2}-\d{2}$/ : /^\d{4}-\d{2}$/).test(value))
                                                    visit(filters.tab === 'attendance' ? { date: value } : { month: value });
                                            }}
                                        />
                                    </div>
                                    <div className="min-w-0 space-y-1.5 lg:w-40">
                                        <Label htmlFor="employee-state">Employees</Label>
                                        <Select value={filters.state} onValueChange={(value) => visit({ state: value as EmployeeFilters['state'] })}>
                                            <SelectTrigger id="employee-state" density="comfortable">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All employees ({filterCounts.employees.all ?? 0})</SelectItem>
                                                <SelectItem value="active">Current ({filterCounts.employees.active ?? 0})</SelectItem>
                                                <SelectItem value="ended">Former ({filterCounts.employees.ended ?? 0})</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                            {filters.tab === 'leave' && (
                                <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl">
                                    <EmployeeSelect
                                        id="leave-filter-employee"
                                        value={filters.employee_id}
                                        initial={selectedEmployee}
                                        onChange={(id) => visit({ employee_id: id })}
                                    />
                                    <Select value={filters.status} onValueChange={(value) => visit({ status: value })}>
                                        <SelectTrigger aria-label="Leave status" density="comfortable">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((status) => (
                                                <SelectItem value={status} key={status}>
                                                    {status === 'all' ? 'All leave statuses' : status.charAt(0).toUpperCase() + status.slice(1)} (
                                                    {filterCounts.leave[status] ?? 0})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {(filters.q || filters.employee_id) && (
                                <div className="flex flex-wrap items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">
                                        {rows.total} result{rows.total === 1 ? '' : 's'}
                                        {selectedEmployee && ` · ${selectedEmployee.name}`}
                                    </span>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                            setSearch('');
                                            visit({ q: '', employee_id: null });
                                        }}
                                    >
                                        <X className="size-3.5" />
                                        Clear filters
                                    </Button>
                                </div>
                            )}
                        </DataListToolbar>
                        {filters.tab === 'attendance' && (
                            <p className="bg-muted/40 text-muted-foreground border-border border-b px-5 py-3 text-xs leading-relaxed">
                                {filters.date > today
                                    ? 'Future attendance cannot be saved. You can record future leave from the Leave tab.'
                                    : 'Pay is credited only after saving. Day pay is the amount earned for that status; commission / overtime is added separately. Approved leave is filled automatically.'}
                            </p>
                        )}
                        {filters.tab === 'payroll' && (
                            <p className="bg-muted/40 text-muted-foreground border-border border-b px-5 py-3 text-xs leading-relaxed">
                                Wages use saved attendance through today. Unmarked days are excluded. Advances count as salary already paid; loans
                                stay separate until repaid or deducted.
                            </p>
                        )}
                        <div aria-busy={loading} className={loading ? 'pointer-events-none opacity-60 transition-opacity' : ''}>
                            {rows.data.length === 0 ? (
                                <DataListEmpty>
                                    <Users className="text-muted-foreground mx-auto mb-3 size-7" />
                                    <p className="text-foreground font-medium">
                                        {filters.tab === 'leave' ? 'No leave requests for this month' : 'No employees to display'}
                                    </p>
                                    <p className="mt-1 text-sm">
                                        {filters.q || filters.employee_id
                                            ? 'Try another search or clear your filters.'
                                            : filters.tab === 'employees'
                                              ? 'Add your first employee to start tracking attendance and pay.'
                                              : 'Adjust your filters or add an employee to get started.'}
                                    </p>
                                </DataListEmpty>
                            ) : (
                                <DataList>
                                    {rows.data.map((row) => {
                                        if (filters.tab === 'leave') {
                                            const leave = row as LeaveRecord;
                                            return <LeaveRow key={`${leave.id}:${leave.status}`} leave={leave} />;
                                        }
                                        const employee = row as Employee;
                                        if (filters.tab === 'attendance')
                                            return (
                                                <AttendanceRow
                                                    key={`${employee.id}:${filters.date}:${JSON.stringify(employee.attendance)}`}
                                                    employee={employee}
                                                    date={filters.date}
                                                    future={filters.date > today}
                                                />
                                            );
                                        if (filters.tab === 'payroll') {
                                            const p = employee.payroll!;
                                            return (
                                                <DataListRow key={employee.id} className="space-y-4">
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <p className="font-semibold">{employee.name}</p>
                                                            <p className="text-muted-foreground mt-1 text-sm">
                                                                {employee.designation || employee.code} · {money(employee.salaryAmount)} /{' '}
                                                                {employee.salaryType === 'monthly' ? 'month' : 'day'}
                                                            </p>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Button size="comfortable" variant="outline" onClick={() => setAccountFor(employee)}>
                                                                History
                                                            </Button>
                                                            <Button size="comfortable" onClick={() => setPaymentFor(employee)}>
                                                                Add entry
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                                        <div>
                                                            <p className="text-muted-foreground text-xs">Earned pay</p>
                                                            <p className="mt-1 font-semibold tabular-nums">{money(p.net)}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground text-xs">Paid / advance</p>
                                                            <p className="mt-1 font-semibold tabular-nums">{money(p.paid)}</p>
                                                            {p.loanRecovered > 0 && (
                                                                <p className="text-muted-foreground mt-1 text-xs">
                                                                    + {money(p.loanRecovered)} loan deducted
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground text-xs">Salary due</p>
                                                            <p className="text-primary mt-1 font-semibold tabular-nums">{money(p.due)}</p>
                                                            {p.overpaid > 0 && (
                                                                <p className="text-muted-foreground mt-1 text-xs">{money(p.overpaid)} paid ahead</p>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground text-xs">Outstanding loan</p>
                                                            <p className="mt-1 font-semibold tabular-nums">{money(p.loanBalance)}</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
                                                        <span>
                                                            {p.presentDays} present · {p.leaveDays} leave · {p.absentDays} absent
                                                        </span>
                                                        {p.unmarkedDays > 0 && (
                                                            <span className="text-foreground font-medium">{p.unmarkedDays} days unmarked</span>
                                                        )}
                                                    </div>
                                                </DataListRow>
                                            );
                                        }
                                        return (
                                            <DataListRow
                                                key={employee.id}
                                                className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between"
                                            >
                                                <div className="min-w-0 space-y-1.5">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="font-semibold">{employee.name}</p>
                                                        <Badge variant={employee.endedOn && employee.endedOn < today ? 'secondary' : 'soft'}>
                                                            {employee.endedOn && employee.endedOn < today
                                                                ? 'Former'
                                                                : employee.joinedOn > today
                                                                  ? 'Joining soon'
                                                                  : 'Current'}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-muted-foreground text-sm">
                                                        {[employee.code, employee.designation, employee.phone].filter(Boolean).join(' · ')}
                                                    </p>
                                                    <p className="text-sm font-medium">
                                                        {money(employee.salaryAmount)}{' '}
                                                        <span className="text-muted-foreground font-normal">
                                                            / {employee.salaryType === 'monthly' ? 'month' : 'day'}
                                                        </span>
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                                                    {Object.entries(employee.leaveBalance ?? {})
                                                        .filter(([type]) => type !== 'unpaid')
                                                        .map(([type, balance]) => (
                                                            <div key={type}>
                                                                <p className="text-muted-foreground text-xs capitalize">
                                                                    {type === 'annual' ? 'Annual / earned' : type}
                                                                </p>
                                                                <p className="mt-1 font-medium">
                                                                    {balance.used} taken{' '}
                                                                    <span className="text-muted-foreground font-normal">/ {balance.allowance}</span>
                                                                </p>
                                                            </div>
                                                        ))}
                                                </div>
                                                <div className="flex shrink-0 gap-2">
                                                    <Button variant="outline" size="comfortable" onClick={() => setAccountFor(employee)}>
                                                        View account
                                                    </Button>
                                                    <Button variant="secondary" size="comfortable" onClick={() => setEditor(employee)}>
                                                        <Pencil className="size-4" />
                                                        Edit
                                                    </Button>
                                                </div>
                                            </DataListRow>
                                        );
                                    })}
                                </DataList>
                            )}
                        </div>
                        <DataListFooter className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-muted-foreground text-sm" role="status">
                                {loading ? 'Loading…' : rows.total ? `${rows.from}–${rows.to} of ${rows.total}` : '0 records'}
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="comfortable"
                                    disabled={!rows.prev_page_url || loading}
                                    aria-label="Previous page"
                                    onClick={() => {
                                        if (rows.prev_page_url)
                                            router.visit(rows.prev_page_url, { onStart: () => setLoading(true), onFinish: () => setLoading(false) });
                                    }}
                                >
                                    <ChevronLeft className="size-4" />
                                </Button>
                                <span className="text-muted-foreground px-1 text-sm">
                                    {rows.current_page} / {rows.last_page}
                                </span>
                                <Button
                                    variant="outline"
                                    size="comfortable"
                                    disabled={!rows.next_page_url || loading}
                                    aria-label="Next page"
                                    onClick={() => {
                                        if (rows.next_page_url)
                                            router.visit(rows.next_page_url, { onStart: () => setLoading(true), onFinish: () => setLoading(false) });
                                    }}
                                >
                                    <ChevronRight className="size-4" />
                                </Button>
                            </div>
                        </DataListFooter>
                    </CardContent>
                </Card>
                {editor && <EmployeeEditor employee={editor === 'new' ? null : editor} today={today} onClose={() => setEditor(null)} />}
                {leaveOpen && <LeaveEditor today={today} initial={selectedEmployee} onClose={() => setLeaveOpen(false)} />}
                {paymentFor && (
                    <PaymentEditor
                        today={today}
                        month={filters.month}
                        initial={paymentFor === 'new' ? selectedEmployee : paymentFor}
                        onClose={() => setPaymentFor(null)}
                    />
                )}
                {accountFor && (
                    <AccountDialog
                        employee={accountFor}
                        month={filters.month}
                        onClose={() => setAccountFor(null)}
                        onPayment={() => {
                            setPaymentFor(accountFor);
                            setAccountFor(null);
                        }}
                    />
                )}
            </DashboardPage>
        </AppLayout>
    );
}
