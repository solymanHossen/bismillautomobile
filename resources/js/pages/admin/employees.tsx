import { DataList, DataListEmpty, DataListFooter, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { AccountDialog } from '@/components/employees/account-dialog';
import { AttendanceRow } from '@/components/employees/attendance-row';
import { EmployeeEditor } from '@/components/employees/employee-editor';
import { EmployeeProfileCard } from '@/components/employees/employee-profile-card';
import { EmployeeSelect } from '@/components/employees/employee-select';
import { LeaveEditor } from '@/components/employees/leave-editor';
import { LeaveRow } from '@/components/employees/leave-row';
import { PaymentEditor } from '@/components/employees/payment-editor';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MonthPicker } from '@/components/ui/month-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { money, type Employee, type EmployeeFilters, type EmployeeTab, type LeaveRecord, type PageResult } from '@/types/employees';
import { Head, router } from '@inertiajs/react';
import {
    CalendarCheck2,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Download,
    Info,
    Plus,
    Search,
    SlidersHorizontal,
    UserPlus,
    Users,
    Wallet,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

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
const sectionTitles: Record<EmployeeTab, string> = {
    employees: 'Your team',
    attendance: 'Daily attendance',
    leave: 'Leave requests',
    payroll: 'Payroll overview',
};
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
    useEffect(() => setSearch(filters.q ?? ''), [filters.q]);
    const defaultState = filters.tab === 'employees' ? 'active' : 'all';
    const hasFilters = Boolean(
        filters.q || filters.employee_id || filters.state !== defaultState || (filters.tab === 'leave' && filters.status !== 'all'),
    );
    const activeTab = tabs.find((tab) => tab.value === filters.tab)!;
    const ActiveIcon = activeTab.icon;
    const openPrimaryAction = () => {
        if (filters.tab === 'employees' || filters.tab === 'attendance') setEditor('new');
        else if (filters.tab === 'leave') setLeaveOpen(true);
        else setPaymentFor('new');
    };
    const actionLabel = filters.tab === 'leave' ? 'Record leave' : filters.tab === 'payroll' ? 'Add entry' : 'Add employee';
    const visit = (changes: Partial<EmployeeFilters>) => {
        if (loading) return;
        const query = Object.fromEntries(
            Object.entries({ ...filters, q: search, ...changes, page: undefined }).filter(
                ([, value]) => value !== null && value !== '' && value !== undefined,
            ),
        );
        router.get('/admin/employees', query, { preserveScroll: true, onStart: () => setLoading(true), onFinish: () => setLoading(false) });
    };
    const resetFilters = () => {
        setSearch('');
        visit({ q: '', employee_id: null, status: 'all', state: defaultState });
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
                <DashboardPageHeader className="gap-4 pb-0">
                    <div className="min-w-0">
                        <p className="text-primary mb-2 text-[11px] font-semibold tracking-[0.16em] uppercase">Team workspace</p>
                        <DashboardPageTitle>Employee management</DashboardPageTitle>
                        <DashboardPageDescription>Manage your team, daily attendance and pay in one place.</DashboardPageDescription>
                    </div>
                    <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">
                        {filters.tab === 'payroll' && (
                            <Button size="comfortable" variant="outline" asChild className="flex-1 sm:flex-none">
                                <a href={`/admin/employees/export?${exportQuery}`}>
                                    <Download className="size-4" />
                                    Export payroll
                                </a>
                            </Button>
                        )}
                        <Button size="comfortable" onClick={openPrimaryAction} className="flex-1 sm:flex-none">
                            {filters.tab === 'employees' || filters.tab === 'attendance' ? (
                                <UserPlus className="size-4" />
                            ) : (
                                <Plus className="size-4" />
                            )}
                            {actionLabel}
                        </Button>
                    </div>
                </DashboardPageHeader>
                <section aria-label="Team overview" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {[
                        { label: 'Active employees', value: summary.active, hint: 'On the current team', icon: Users },
                        { label: 'Present today', value: summary.presentToday, hint: 'Present or half day', icon: CalendarCheck2 },
                        { label: 'Pending leave', value: summary.pendingLeaves, hint: 'Awaiting your review', icon: CalendarDays },
                        { label: 'Outstanding loans', value: money(summary.loanBalance), hint: 'Employee loan balance', icon: Wallet },
                    ].map((item) => (
                        <Card key={item.label} variant="panel" className="shadow-xs">
                            <CardContent className="p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-muted-foreground text-xs leading-5 font-medium sm:text-sm">{item.label}</p>
                                    <span className="bg-primary/6 text-primary flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-9">
                                        <item.icon className="size-4 sm:size-4.5" />
                                    </span>
                                </div>
                                <p className="mt-1 truncate text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{item.value}</p>
                                <p className="text-muted-foreground mt-1 text-[11px] leading-5 sm:text-xs">{item.hint}</p>
                            </CardContent>
                        </Card>
                    ))}
                </section>
                <Card variant="panel" className="@container overflow-hidden rounded-2xl shadow-xs sm:rounded-3xl">
                    <CardContent className="p-0">
                        <nav
                            aria-label="Employee management"
                            className="border-border bg-muted/25 grid grid-cols-2 gap-1 border-b p-2 sm:flex sm:gap-2 sm:px-4"
                        >
                            {tabs.map((tab) => (
                                <Button
                                    key={tab.value}
                                    type="button"
                                    variant="ghost"
                                    size="comfortable"
                                    aria-current={filters.tab === tab.value ? 'page' : undefined}
                                    disabled={loading}
                                    onClick={() => visit({ tab: tab.value, state: tab.value === 'employees' ? 'active' : 'all', status: 'all' })}
                                    className={`min-w-0 gap-2 rounded-xl px-3 sm:min-w-32 ${filters.tab === tab.value ? 'bg-primary/7 text-primary hover:bg-primary/10 hover:text-primary shadow-none' : 'text-muted-foreground'}`}
                                >
                                    <tab.icon className="size-4 shrink-0" />
                                    {tab.label}
                                    {tab.value === 'leave' && summary.pendingLeaves > 0 && (
                                        <span className="bg-primary/10 text-primary rounded-md px-1.5 text-xs tabular-nums">
                                            {summary.pendingLeaves}
                                        </span>
                                    )}
                                </Button>
                            ))}
                        </nav>
                        <div className="flex items-center gap-3 px-4 pt-5 sm:px-6 sm:pt-5">
                            <div className="bg-muted/70 text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
                                <ActiveIcon className="size-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-base font-semibold tracking-tight sm:text-lg">{sectionTitles[filters.tab]}</h2>
                                    <Badge variant="secondary" className="tabular-nums">
                                        {rows.total}
                                    </Badge>
                                </div>
                                <p className="text-muted-foreground mt-1 text-xs leading-5 sm:text-sm">{descriptions[filters.tab]}</p>
                            </div>
                        </div>
                        <DataListToolbar className="space-y-4 px-4 py-5 sm:px-6">
                            <fieldset
                                disabled={loading}
                                className={`grid min-w-0 gap-3 sm:grid-cols-2 ${filters.tab === 'leave' ? '@5xl:grid-cols-[minmax(0,1fr)_11rem_12rem_12rem]' : '@3xl:grid-cols-[minmax(0,1fr)_11rem_13rem]'}`}
                            >
                                <legend className="sr-only">Filter {activeTab.label.toLowerCase()}</legend>
                                <form
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        visit({ q: search });
                                    }}
                                    className={`min-w-0 space-y-2 ${filters.tab === 'leave' ? 'sm:col-span-2 @5xl:col-span-1' : 'sm:col-span-2 @3xl:col-span-1'}`}
                                >
                                    <Label htmlFor="employee-search">Search team</Label>
                                    <div className="relative">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-4 left-3.5 size-4" />
                                        <Input
                                            id="employee-search"
                                            density="comfortable"
                                            value={search}
                                            maxLength={100}
                                            onChange={(event) => setSearch(event.target.value)}
                                            placeholder="Name, phone or role…"
                                            className="pr-14 pl-10"
                                        />
                                        <Button
                                            size="icon"
                                            type="submit"
                                            variant="ghost"
                                            disabled={loading}
                                            aria-label="Search employees"
                                            className="absolute top-1 right-1 size-10 rounded-lg"
                                        >
                                            {loading ? <Spinner className="size-4" /> : <Search className="size-4" />}
                                        </Button>
                                    </div>
                                </form>
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="employee-period">
                                        {filters.tab === 'attendance' ? 'Attendance date' : filters.tab === 'employees' ? 'Balance month' : 'Month'}
                                    </Label>
                                    {filters.tab === 'attendance' ? (
                                        <DatePicker
                                            id="employee-period"
                                            density="comfortable"
                                            value={filters.date}
                                            onChange={(date) => visit({ date })}
                                            today={today}
                                            required
                                            disabled={loading}
                                        />
                                    ) : (
                                        <MonthPicker
                                            id="employee-period"
                                            density="comfortable"
                                            value={filters.month}
                                            onChange={(month) => visit({ month })}
                                            today={today}
                                            required
                                            disabled={loading}
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="employee-state">Employment</Label>
                                    <Select
                                        disabled={loading}
                                        value={filters.state}
                                        onValueChange={(value) => visit({ state: value as EmployeeFilters['state'] })}
                                    >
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
                                {filters.tab === 'leave' && (
                                    <div className="min-w-0 space-y-2 sm:col-span-2 @5xl:col-span-1">
                                        <Label htmlFor="leave-filter-employee">Employee</Label>
                                        <EmployeeSelect
                                            id="leave-filter-employee"
                                            value={filters.employee_id}
                                            initial={selectedEmployee}
                                            onChange={(id) => visit({ employee_id: id })}
                                            disabled={loading}
                                            placeholder="All employees"
                                            allowClear
                                        />
                                    </div>
                                )}
                            </fieldset>
                            {filters.tab === 'leave' && (
                                <div className="border-border/70 border-t pt-4">
                                    <ToggleGroup
                                        type="single"
                                        value={filters.status}
                                        disabled={loading}
                                        onValueChange={(status) => {
                                            if (status) visit({ status });
                                        }}
                                        aria-label="Leave status"
                                        className="flex-wrap justify-start gap-1.5"
                                    >
                                        {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((status) => (
                                            <ToggleGroupItem
                                                value={status}
                                                key={status}
                                                className="text-muted-foreground data-[state=on]:bg-primary/7 data-[state=on]:text-primary min-h-11 gap-2 rounded-xl px-3 text-xs sm:text-sm"
                                            >
                                                {status === 'all' ? 'All requests' : status.charAt(0).toUpperCase() + status.slice(1)}
                                                <span className="bg-muted text-muted-foreground min-w-5 rounded-md px-1.5 py-0.5 text-center text-[11px] tabular-nums">
                                                    {filterCounts.leave[status] ?? 0}
                                                </span>
                                            </ToggleGroupItem>
                                        ))}
                                    </ToggleGroup>
                                </div>
                            )}
                            {hasFilters && (
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-muted-foreground flex min-w-0 items-center gap-2 text-xs sm:text-sm">
                                        <SlidersHorizontal className="size-3.5 shrink-0" />
                                        <span className="break-words">
                                            {rows.total} matching {filters.tab === 'leave' ? 'request' : 'employee'}
                                            {rows.total === 1 ? '' : 's'}
                                            {selectedEmployee && ` · ${selectedEmployee.name}`}
                                        </span>
                                    </p>
                                    <Button size="sm" variant="ghost" onClick={resetFilters} disabled={loading} className="h-9 text-xs">
                                        <X className="size-3.5" />
                                        Reset filters
                                    </Button>
                                </div>
                            )}
                        </DataListToolbar>
                        {(filters.tab === 'attendance' || filters.tab === 'payroll') && (
                            <div className="border-border border-b px-4 py-3 sm:px-6">
                                <Alert role="note" className="bg-muted/35 rounded-xl border-0 px-3 py-3">
                                    <Info className="size-4" />
                                    <AlertDescription className="text-muted-foreground text-xs leading-6">
                                        {filters.tab === 'attendance'
                                            ? filters.date > today
                                                ? 'Future attendance cannot be saved. Record planned time off from Leave.'
                                                : 'Pay is credited after saving. Day pay and commission / overtime are separate. Approved leave is filled automatically.'
                                            : 'Wages include saved attendance through today. Unmarked days are excluded. Advances count as salary paid; loans stay separate until recovered.'}
                                    </AlertDescription>
                                </Alert>
                            </div>
                        )}
                        <div aria-busy={loading} className={loading ? 'pointer-events-none opacity-60 transition-opacity' : ''}>
                            {rows.data.length === 0 ? (
                                <DataListEmpty className="px-4 py-12 sm:py-16">
                                    <div className="bg-muted/60 text-muted-foreground mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl">
                                        <ActiveIcon className="size-6" />
                                    </div>
                                    <p className="text-foreground text-base font-semibold">
                                        {filters.tab === 'leave'
                                            ? filters.status === 'all'
                                                ? 'No leave requests this month'
                                                : `No ${filters.status} leave requests`
                                            : hasFilters
                                              ? 'No matching employees'
                                              : 'No employees to display'}
                                    </p>
                                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6">
                                        {hasFilters
                                            ? 'Try a different search or reset your filters to see more results.'
                                            : filters.tab === 'leave'
                                              ? 'New requests will appear here. Record leave when a team member needs time off.'
                                              : filters.tab === 'attendance'
                                                ? 'Try another date or add a team member to start recording attendance.'
                                                : 'Add an employee to start managing attendance, leave and pay.'}
                                    </p>
                                    <Button
                                        size="comfortable"
                                        variant="outline"
                                        className="mt-5"
                                        onClick={hasFilters ? resetFilters : openPrimaryAction}
                                        disabled={loading}
                                    >
                                        {hasFilters ? <X className="size-4" /> : <Plus className="size-4" />}
                                        {hasFilters ? 'Reset filters' : actionLabel}
                                    </Button>
                                </DataListEmpty>
                            ) : (
                                <DataList
                                    className={
                                        filters.tab === 'employees'
                                            ? 'bg-muted/20 grid gap-4 divide-y-0 p-4 sm:p-5 @3xl:grid-cols-2 @7xl:grid-cols-3'
                                            : undefined
                                    }
                                >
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
                                                <DataListRow key={employee.id} className="space-y-4 px-4 py-5 sm:px-6">
                                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <p className="font-semibold">{employee.name}</p>
                                                            <p className="text-muted-foreground mt-1 text-sm">
                                                                {employee.designation || employee.code} · {money(employee.salaryAmount)} /{' '}
                                                                {employee.salaryType === 'monthly' ? 'month' : 'day'}
                                                            </p>
                                                        </div>
                                                        <div className="flex w-full gap-2 sm:w-auto">
                                                            <Button size="comfortable" variant="outline" onClick={() => setAccountFor(employee)}>
                                                                History
                                                            </Button>
                                                            <Button size="comfortable" onClick={() => setPaymentFor(employee)}>
                                                                Add entry
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <div className="bg-muted/30 grid grid-cols-2 gap-4 rounded-xl p-4 sm:grid-cols-4">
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
                                            <EmployeeProfileCard
                                                key={employee.id}
                                                employee={employee}
                                                today={today}
                                                onAccount={() => setAccountFor(employee)}
                                                onEdit={() => setEditor(employee)}
                                                onPayment={() => setPaymentFor(employee)}
                                            />
                                        );
                                    })}
                                </DataList>
                            )}
                        </div>
                        <DataListFooter className="bg-muted/20 flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
                            <p className="text-muted-foreground text-sm" role="status">
                                {loading ? 'Updating results…' : rows.total ? `Showing ${rows.from}–${rows.to} of ${rows.total}` : '0 records'}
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
                                <span className="text-muted-foreground px-1 text-xs tabular-nums sm:text-sm">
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
