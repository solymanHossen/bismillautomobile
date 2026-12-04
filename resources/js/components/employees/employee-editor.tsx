import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { type Employee } from '@/types/employees';
import { useForm } from '@inertiajs/react';
import { ChevronDown, Loader2, Save } from 'lucide-react';
import { EmployeeField, FormErrors } from './fields';

export function EmployeeEditor({ employee, today, onClose }: { employee: Employee | null; today: string; onClose: () => void }) {
    const form = useForm({
        name: employee?.name ?? '',
        phone: employee?.phone ?? '',
        designation: employee?.designation ?? '',
        joined_on: employee?.joinedOn ?? today,
        ended_on: employee?.endedOn ?? '',
        salary_type: employee?.salaryType ?? 'monthly',
        salary_amount: String(employee?.salaryAmount ?? ''),
        weekly_off: employee?.weeklyOff === null || employee?.weeklyOff === undefined ? '' : String(employee.weeklyOff),
        casual_allowance: String(employee?.casualAllowance ?? 10),
        sick_allowance: String(employee?.sickAllowance ?? 14),
        annual_allowance: String(employee?.annualAllowance ?? 0),
        emergency_contact: employee?.emergencyContact ?? '',
        address: employee?.address ?? '',
    });
    const input = (key: keyof typeof form.data, label: string, type = 'text', hint?: string) => (
        <EmployeeField id={`employee-${key}`} label={label} error={form.errors[key]} hint={hint}>
            {type === 'date' ? (
                <DatePicker
                    id={`employee-${key}`}
                    density="comfortable"
                    value={form.data[key]}
                    onChange={(value) => form.setData(key, value)}
                    today={today}
                    required={key === 'joined_on'}
                    disabled={form.processing}
                    aria-invalid={Boolean(form.errors[key])}
                />
            ) : (
                <Input
                    id={`employee-${key}`}
                    density="comfortable"
                    type={type}
                    value={form.data[key]}
                    onChange={(e) => form.setData(key, e.target.value)}
                    required={['name', 'joined_on', 'salary_amount'].includes(key)}
                    min={type === 'number' ? 0 : undefined}
                    max={type === 'number' ? 10000000 : undefined}
                    maxLength={key === 'name' ? 160 : key === 'phone' ? 30 : 160}
                />
            )}
        </EmployeeField>
    );
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) onClose();
            }}
        >
            <DialogContent
                closeDisabled={form.processing}
                variant="panel"
                className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl sm:p-0"
                data-employee-dialog="profile"
            >
                <DialogHeader className="border-border bg-muted/20 shrink-0 border-b px-5 py-5 pr-16 text-left sm:px-7 sm:py-6 sm:pr-16">
                    <DialogTitle className="text-xl">{employee ? 'Edit employee' : 'Add employee'}</DialogTitle>
                    <DialogDescription>Keep the essentials together. A login account is optional.</DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const options = { preserveScroll: true, onSuccess: onClose };
                        if (employee) form.put(`/admin/employees/${employee.id}`, options);
                        else form.post('/admin/employees', options);
                    }}
                    aria-busy={form.processing}
                    className="flex min-h-0 flex-col"
                >
                    <fieldset disabled={form.processing} className="contents">
                        <div data-dialog-scroll className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-7">
                            <h3 className="text-sm font-semibold">Personal details</h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {input('name', 'Full name *')}
                                {input('phone', 'Mobile number', 'tel')}
                                {input('designation', 'Designation')}
                                {input('joined_on', 'Joining date *', 'date')}
                            </div>
                            <div className="grid items-start gap-6 md:grid-cols-2">
                                <fieldset className="border-border min-w-0 space-y-4 rounded-2xl border p-4">
                                    <legend className="px-1 text-sm font-semibold">Pay & weekly off</legend>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <EmployeeField id="employee-salary_type" label="Salary basis">
                                            <Select
                                                value={form.data.salary_type}
                                                onValueChange={(value) => form.setData('salary_type', value as 'daily' | 'monthly')}
                                            >
                                                <SelectTrigger id="employee-salary_type" density="comfortable">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="monthly">Monthly</SelectItem>
                                                    <SelectItem value="daily">Daily wage</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </EmployeeField>
                                        {input(
                                            'salary_amount',
                                            form.data.salary_type === 'monthly' ? 'Monthly salary (৳) *' : 'Daily rate (৳) *',
                                            'number',
                                        )}
                                        <EmployeeField id="employee-weekly_off" label="Weekly off">
                                            <Select
                                                value={form.data.weekly_off || 'none'}
                                                onValueChange={(value) => form.setData('weekly_off', value === 'none' ? '' : value)}
                                            >
                                                <SelectTrigger id="employee-weekly_off" density="comfortable">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Not set</SelectItem>
                                                    {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
                                                        (day, index) => (
                                                            <SelectItem key={day} value={String(index)}>
                                                                {day}
                                                            </SelectItem>
                                                        ),
                                                    )}
                                                </SelectContent>
                                            </Select>
                                        </EmployeeField>
                                        {input(
                                            'ended_on',
                                            'Last working date',
                                            'date',
                                            'Leave blank for current employees. History is always retained.',
                                        )}
                                    </div>
                                    <p className="text-muted-foreground text-xs leading-relaxed">
                                        Pay uses saved attendance. Monthly day rate = salary ÷ calendar days in that month; half day = 50%. Mark paid
                                        weekly offs and holidays too. Rate changes apply to new records.
                                    </p>
                                </fieldset>
                                <div className="min-w-0 space-y-5">
                                    <fieldset className="border-border min-w-0 space-y-4 rounded-2xl border p-4">
                                        <legend className="px-1 text-sm font-semibold">Yearly leave allowance</legend>
                                        <div className="grid grid-cols-3 gap-3">
                                            {(['casual', 'sick', 'annual'] as const).map((type) => (
                                                <EmployeeField
                                                    key={type}
                                                    id={`employee-${type}_allowance`}
                                                    label={type === 'annual' ? 'Annual / earned' : type === 'casual' ? 'Casual' : 'Sick'}
                                                    error={form.errors[`${type}_allowance`]}
                                                >
                                                    <Input
                                                        id={`employee-${type}_allowance`}
                                                        density="comfortable"
                                                        type="number"
                                                        min={0}
                                                        max={366}
                                                        value={form.data[`${type}_allowance`]}
                                                        onChange={(e) => form.setData(`${type}_allowance`, e.target.value)}
                                                        required
                                                    />
                                                </EmployeeField>
                                            ))}
                                        </div>
                                        <p className="text-muted-foreground text-xs leading-relaxed">
                                            Days per calendar year. Enter the approved annual / earned leave allocation, including any opening
                                            balance. Accrual and carry-forward are managed manually.
                                        </p>
                                    </fieldset>
                                    <Collapsible className="border-border rounded-xl border p-3">
                                        <CollapsibleTrigger asChild>
                                            <Button type="button" variant="ghost" size="comfortable" className="group w-full justify-between px-2">
                                                Emergency contact & address
                                                <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
                                            </Button>
                                        </CollapsibleTrigger>
                                        <CollapsibleContent className="space-y-4 px-1 pt-4 pb-1">
                                            {input('emergency_contact', 'Emergency contact (name & phone)')}
                                            <EmployeeField id="employee-address" label="Address">
                                                <Textarea
                                                    id="employee-address"
                                                    maxLength={500}
                                                    value={form.data.address}
                                                    onChange={(e) => form.setData('address', e.target.value)}
                                                />
                                            </EmployeeField>
                                        </CollapsibleContent>
                                    </Collapsible>
                                </div>
                            </div>
                            <FormErrors errors={form.errors} />
                        </div>
                        <DialogFooter className="border-border bg-background shrink-0 flex-row gap-2 border-t px-5 py-4 sm:px-7">
                            <Button
                                type="button"
                                variant="outline"
                                size="comfortable"
                                className="flex-1 sm:flex-none"
                                disabled={form.processing}
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button size="comfortable" className="flex-1 sm:flex-none" disabled={form.processing}>
                                {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                                {form.processing ? 'Saving…' : 'Save employee'}
                            </Button>
                        </DialogFooter>
                    </fieldset>
                </form>
            </DialogContent>
        </Dialog>
    );
}
