import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { money, paymentLabels, type PaymentType } from '@/types/employees';
import { useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { EmployeeSelect } from './employee-select';
import { EmployeeField, FormErrors } from './fields';
import { useEmployeeAccount } from './use-employee-account';
export function PaymentEditor({
    today,
    month,
    initial,
    onClose,
}: {
    today: string;
    month: string;
    initial?: { id: number; name: string } | null;
    onClose: () => void;
}) {
    const form = useForm({
        request_id: crypto.randomUUID(),
        employee_id: initial?.id ?? (null as number | null),
        type: 'salary' as PaymentType,
        paid_on: today,
        payroll_month: month,
        amount: '',
        loan_recovery: '0',
        method: 'cash',
        reference: '',
        notes: '',
    });
    const [revision, setRevision] = useState(0);
    const account = useEmployeeAccount(form.data.employee_id, form.data.payroll_month, 1, revision);
    const monthly = ['salary', 'advance', 'bonus', 'deduction'].includes(form.data.type);
    const adjustment = ['bonus', 'deduction'].includes(form.data.type);
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) onClose();
            }}
        >
            <DialogContent variant="panel" className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Update employee account</DialogTitle>
                    <DialogDescription>Record salary, advance, loan or a payroll adjustment.</DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/employees/payments', { preserveScroll: true, onSuccess: onClose });
                    }}
                    className="space-y-5"
                >
                    <EmployeeField id="payment-employee" label="Employee *">
                        <EmployeeSelect
                            id="payment-employee"
                            initial={initial}
                            value={form.data.employee_id}
                            onChange={(id) => form.setData('employee_id', id)}
                        />
                    </EmployeeField>
                    <EmployeeField id="payment-type" label="Entry type">
                        <Select
                            value={form.data.type}
                            onValueChange={(value) => {
                                form.setData('type', value as PaymentType);
                                form.setData('loan_recovery', '0');
                            }}
                        >
                            <SelectTrigger id="payment-type" density="comfortable">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(paymentLabels).map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </EmployeeField>
                    {monthly && (
                        <EmployeeField id="payment-month" label="Salary month *">
                            <Input
                                id="payment-month"
                                density="comfortable"
                                type="month"
                                required
                                value={form.data.payroll_month}
                                onChange={(e) => form.setData('payroll_month', e.target.value)}
                            />
                        </EmployeeField>
                    )}
                    {form.data.employee_id && (
                        <div className="bg-muted/60 rounded-xl px-4 py-3 text-sm" aria-live="polite" aria-busy={account.loading}>
                            {account.loading ? (
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Loader2 className="size-4 animate-spin" />
                                    Loading balances…
                                </span>
                            ) : account.error ? (
                                <div className="space-y-2">
                                    <p role="alert" className="text-destructive">
                                        {account.error}
                                    </p>
                                    <Button type="button" size="sm" variant="outline" onClick={() => setRevision((value) => value + 1)}>
                                        Retry
                                    </Button>
                                </div>
                            ) : (
                                account.data && (
                                    <div className="space-y-1">
                                        <p className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Salary due · {form.data.payroll_month}</span>
                                            <strong className="tabular-nums">{money(account.data.payroll.due)}</strong>
                                        </p>
                                        <p className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Outstanding loan</span>
                                            <strong className="tabular-nums">{money(account.data.payroll.loanBalance)}</strong>
                                        </p>
                                        {account.data.payroll.unmarkedDays > 0 && (
                                            <p className="text-muted-foreground pt-1 text-xs">
                                                {account.data.payroll.unmarkedDays} attendance days still unmarked. Only saved days are included in
                                                wages.
                                            </p>
                                        )}
                                    </div>
                                )
                            )}
                        </div>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <EmployeeField id="payment-amount" label={adjustment ? 'Adjustment amount (৳) *' : 'Cash / transfer amount (৳) *'}>
                            <Input
                                id="payment-amount"
                                type="number"
                                density="comfortable"
                                min={form.data.type === 'salary' ? 0 : 1}
                                max={10000000}
                                required
                                value={form.data.amount}
                                onChange={(e) => form.setData('amount', e.target.value)}
                            />
                        </EmployeeField>
                        <EmployeeField id="payment-date" label={adjustment ? 'Recorded date *' : 'Payment date *'}>
                            <Input
                                id="payment-date"
                                type="date"
                                density="comfortable"
                                max={today}
                                required
                                value={form.data.paid_on}
                                onChange={(e) => form.setData('paid_on', e.target.value)}
                            />
                        </EmployeeField>
                    </div>
                    {form.data.type === 'salary' && (
                        <EmployeeField
                            id="payment-recovery"
                            label="Loan deduction from this salary (৳)"
                            hint="Cash paid + loan deduction must fit within salary due. Loan deduction reduces the outstanding loan."
                        >
                            <Input
                                id="payment-recovery"
                                density="comfortable"
                                type="number"
                                min={0}
                                max={account.data?.payroll.loanBalance ?? 0}
                                value={form.data.loan_recovery}
                                onChange={(e) => form.setData('loan_recovery', e.target.value)}
                            />
                        </EmployeeField>
                    )}
                    {!adjustment && (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <EmployeeField id="payment-method" label="Payment method">
                                <Select value={form.data.method} onValueChange={(value) => form.setData('method', value)}>
                                    <SelectTrigger id="payment-method" density="comfortable">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[
                                            ['cash', 'Cash'],
                                            ['bkash', 'bKash'],
                                            ['nagad', 'Nagad'],
                                            ['bank', 'Bank transfer'],
                                        ].map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </EmployeeField>
                            <EmployeeField id="payment-reference" label="Transaction / reference ID">
                                <Input
                                    id="payment-reference"
                                    density="comfortable"
                                    maxLength={100}
                                    value={form.data.reference}
                                    onChange={(e) => form.setData('reference', e.target.value)}
                                />
                            </EmployeeField>
                        </div>
                    )}
                    <EmployeeField id="payment-notes" label={form.data.type === 'deduction' ? 'Reason *' : 'Note (optional)'}>
                        <Textarea
                            id="payment-notes"
                            required={form.data.type === 'deduction'}
                            maxLength={500}
                            rows={2}
                            value={form.data.notes}
                            onChange={(e) => form.setData('notes', e.target.value)}
                        />
                    </EmployeeField>
                    {form.data.type === 'advance' && (
                        <p className="text-muted-foreground text-xs">
                            Advance is assigned to the selected salary month and counted as money already paid. Use Loan issued for money to recover
                            over time.
                        </p>
                    )}
                    {['salary', 'advance'].includes(form.data.type) && (
                        <p className="text-muted-foreground text-xs">This entry also records a salary expense. Do not add it again in Expenses.</p>
                    )}
                    <FormErrors errors={form.errors} />
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" size="comfortable" disabled={form.processing} onClick={onClose}>
                            Cancel
                        </Button>
                        <Button size="comfortable" disabled={form.processing || !form.data.employee_id || account.loading || !account.data}>
                            {form.processing && <Loader2 className="size-4 animate-spin" />}
                            {form.processing ? 'Saving…' : 'Save entry'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
