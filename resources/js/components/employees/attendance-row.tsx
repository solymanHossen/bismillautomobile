import { DataListRow } from '@/components/dashboard/data-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type AttendanceStatus, type Employee } from '@/types/employees';
import { router, useForm } from '@inertiajs/react';
import { ChevronDown, Loader2, Save, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { FormErrors } from './fields';
const labels: Record<AttendanceStatus, string> = {
    present: 'Present',
    half_day: 'Half day',
    absent: 'Absent',
    weekly_off: 'Weekly off',
    holiday: 'Paid holiday',
    paid_leave: 'Paid leave',
    unpaid_leave: 'Unpaid leave',
};
export function AttendanceRow({ employee, date, future }: { employee: Employee; date: string; future: boolean }) {
    const record = employee.attendance!;
    const form = useForm({
        employee_id: employee.id,
        attendance_date: date,
        status: record.status,
        pay_amount: String(record.payAmount),
        commission_amount: String(record.commissionAmount),
        notes: record.notes,
    });
    const [clearing, setClearing] = useState(false);
    const [clearErrors, setClearErrors] = useState<Record<string, string>>({});
    const setStatus = (status: AttendanceStatus) => {
        const monthly = employee.salaryType === 'monthly';
        const days = new Date(`${date.slice(0, 7)}-01T12:00:00`);
        const daysInMonth = new Date(days.getFullYear(), days.getMonth() + 1, 0).getDate();
        const rate = employee.salaryAmount / (monthly ? daysInMonth : 1);
        const factor = status === 'present' ? 1 : status === 'half_day' ? 0.5 : monthly && ['weekly_off', 'holiday'].includes(status) ? 1 : 0;
        form.setData((data) => ({ ...data, status, pay_amount: (Math.round(rate * factor * 100) / 100).toString() }));
    };
    const disabled = future || !!record.leaveId || form.processing || clearing;
    return (
        <DataListRow className="px-4 py-5 sm:px-6">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post('/admin/employees/attendance', { preserveScroll: true, only: ['rows', 'summary'] });
                }}
                className="space-y-3"
            >
                <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                    <div className="min-w-0 space-y-1 xl:self-center">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">{employee.name}</span>
                            <Badge variant={form.isDirty ? 'outline' : record.recorded ? 'soft' : 'secondary'}>
                                {form.isDirty ? 'Unsaved' : record.recorded ? 'Saved' : 'Not marked'}
                            </Badge>
                        </div>
                        <p className="text-muted-foreground text-sm">
                            {[employee.code, employee.designation, employee.phone].filter(Boolean).join(' · ')}
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(8rem,1fr)_7rem_7rem_auto] xl:shrink-0">
                        <div className="space-y-2">
                            <Label htmlFor={`status-${employee.id}`}>Attendance</Label>
                            {record.leaveId ? (
                                <div className="border-border flex h-12 items-center rounded-xl border px-3 text-sm">{labels[record.status]}</div>
                            ) : (
                                <Select value={form.data.status} disabled={disabled} onValueChange={(value) => setStatus(value as AttendanceStatus)}>
                                    <SelectTrigger id={`status-${employee.id}`} density="comfortable">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(['present', 'half_day', 'absent', 'weekly_off', 'holiday'] as const).map((status) => (
                                            <SelectItem value={status} key={status}>
                                                {labels[status]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor={`pay-${employee.id}`}>Day pay (৳)</Label>
                            <Input
                                id={`pay-${employee.id}`}
                                density="comfortable"
                                type="number"
                                min={0}
                                max={10000000}
                                step="0.01"
                                required
                                disabled={disabled || form.data.status === 'absent'}
                                value={form.data.pay_amount}
                                onChange={(e) => form.setData('pay_amount', e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor={`extra-${employee.id}`}>Comm. / OT (৳)</Label>
                            <Input
                                id={`extra-${employee.id}`}
                                density="comfortable"
                                type="number"
                                min={0}
                                max={10000000}
                                required
                                disabled={disabled}
                                value={form.data.commission_amount}
                                onChange={(e) => form.setData('commission_amount', e.target.value)}
                            />
                        </div>
                        <Button size="comfortable" disabled={disabled} className="self-end">
                            {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                            {form.processing ? 'Saving…' : 'Save'}
                        </Button>
                    </div>
                </div>
                {record.leaveId ? (
                    <p className="text-muted-foreground text-xs">Managed by approved leave. Cancel it from the Leave tab to make changes.</p>
                ) : (
                    <Collapsible className="text-sm">
                        <CollapsibleTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="comfortable"
                                disabled={disabled}
                                className="group text-muted-foreground -ml-2 px-2"
                            >
                                Note & corrections
                                <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
                            </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="flex flex-col gap-3 pt-3 sm:flex-row">
                            <Input
                                aria-label={`Attendance note for ${employee.name}`}
                                disabled={disabled}
                                placeholder="Note (optional)"
                                maxLength={255}
                                value={form.data.notes}
                                onChange={(e) => form.setData('notes', e.target.value)}
                            />
                            {record.recorded && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={disabled}
                                    onClick={() => {
                                        setClearing(true);
                                        setClearErrors({});
                                        router.delete(`/admin/employees/${employee.id}/attendance/${date}`, {
                                            preserveScroll: true,
                                            only: ['rows', 'summary'],
                                            onError: (errors) => setClearErrors(errors),
                                            onFinish: () => setClearing(false),
                                        });
                                    }}
                                >
                                    {clearing ? <Loader2 className="size-4 animate-spin" /> : <Undo2 className="size-4" />}Clear attendance
                                </Button>
                            )}
                        </CollapsibleContent>
                    </Collapsible>
                )}
                <FormErrors errors={{ ...form.errors, ...clearErrors }} />
            </form>
        </DataListRow>
    );
}
