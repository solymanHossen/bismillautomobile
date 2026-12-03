import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { type Employee } from '@/types/employees';
import { useForm } from '@inertiajs/react';
import { Loader2, Save } from 'lucide-react';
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
        </EmployeeField>
    );
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) onClose();
            }}
        >
            <DialogContent variant="panel" className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{employee ? 'Edit employee' : 'Add employee'}</DialogTitle>
                    <DialogDescription>Keep the essentials together. A login account is optional.</DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const options = { preserveScroll: true, onSuccess: onClose };
                        if (employee) form.put(`/admin/employees/${employee.id}`, options);
                        else form.post('/admin/employees', options);
                    }}
                    className="space-y-6"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        {input('name', 'Full name *')}
                        {input('phone', 'Mobile number', 'tel')}
                        {input('designation', 'Designation')}
                        {input('joined_on', 'Joining date *', 'date')}
                    </div>
                    <fieldset className="border-border space-y-4 border-t pt-5">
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
                            {input('salary_amount', form.data.salary_type === 'monthly' ? 'Monthly salary (৳) *' : 'Daily rate (৳) *', 'number')}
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
                                        {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => (
                                            <SelectItem key={day} value={String(index)}>
                                                {day}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </EmployeeField>
                            {input('ended_on', 'Last working date', 'date', 'Leave blank for current employees. History is always retained.')}
                        </div>
                        <p className="text-muted-foreground text-xs leading-relaxed">
                            Pay uses saved attendance. Monthly day rate = salary ÷ calendar days in that month; half day = 50%. Mark paid weekly offs
                            and holidays too. Rate changes apply to new records.
                        </p>
                    </fieldset>
                    <fieldset className="border-border space-y-4 border-t pt-5">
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
                            Days per calendar year. Enter the approved annual / earned leave allocation, including any opening balance. Accrual and
                            carry-forward are managed manually.
                        </p>
                    </fieldset>
                    <details className="border-border rounded-xl border p-4">
                        <summary className="cursor-pointer text-sm font-medium">Emergency contact & address</summary>
                        <div className="mt-4 space-y-4">
                            {input('emergency_contact', 'Emergency contact (name & phone)')}
                            <EmployeeField id="employee-address" label="Address">
                                <Textarea
                                    id="employee-address"
                                    maxLength={500}
                                    value={form.data.address}
                                    onChange={(e) => form.setData('address', e.target.value)}
                                />
                            </EmployeeField>
                        </div>
                    </details>
                    <FormErrors errors={form.errors} />
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" size="comfortable" disabled={form.processing} onClick={onClose}>
                            Cancel
                        </Button>
                        <Button size="comfortable" disabled={form.processing}>
                            {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                            {form.processing ? 'Saving…' : 'Save employee'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
