import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MonthPicker } from '@/components/ui/month-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { money, paymentLabels, type PaymentType } from '@/types/employees';
import { useForm } from '@inertiajs/react';
import { ArrowDownLeft, Info, ReceiptText, Save, Wallet } from 'lucide-react';
import { useState } from 'react';
import { EmployeeSelect } from './employee-select';
import { EmployeeField, FormErrors } from './fields';
import { useEmployeeAccount } from './use-employee-account';

const entryHints: Record<PaymentType, string> = {
    salary: 'Cash paid and loan deduction together settle the selected month’s salary.',
    advance: 'Assigned to this salary month and counted as salary already paid.',
    loan: 'Adds to the outstanding loan. Salary paid stays separate.',
    repayment: 'Reduces the outstanding loan without counting as a salary payment.',
    bonus: 'Adds to earned pay for the selected month. No cash transfer is recorded.',
    deduction: 'Reduces earned pay for the selected month. A reason is required.',
};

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
    const amount = Math.max(0, Number(form.data.amount) || 0);
    const recovery = form.data.type === 'salary' ? Math.max(0, Number(form.data.loan_recovery) || 0) : 0;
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
                className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl sm:p-0"
                data-employee-dialog="payment"
            >
                <DialogHeader className="border-border bg-muted/20 shrink-0 border-b px-5 py-5 pr-16 text-left sm:px-7 sm:py-6 sm:pr-16">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/7 text-primary flex size-11 shrink-0 items-center justify-center rounded-2xl">
                            <Wallet className="size-5" />
                        </span>
                        <div className="space-y-1.5">
                            <DialogTitle className="text-xl">Update employee account</DialogTitle>
                            <DialogDescription>Record pay, advances and adjustments with a clear account summary.</DialogDescription>
                        </div>
                    </div>
                </DialogHeader>
                <form
                    aria-busy={form.processing}
                    className="flex min-h-0 flex-col"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!form.processing) form.post('/admin/employees/payments', { preserveScroll: true, onSuccess: onClose });
                    }}
                >
                    <fieldset disabled={form.processing} className="contents">
                        <div data-dialog-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
                            <FormErrors errors={form.errors} />
                            <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_16rem] lg:gap-7">
                                <div className="min-w-0 space-y-6">
                                    <section aria-labelledby="entry-person-title" className="space-y-4">
                                        <div>
                                            <h3 id="entry-person-title" className="text-sm font-semibold">
                                                Employee & entry
                                            </h3>
                                            <p className="text-muted-foreground mt-1 text-xs">
                                                Choose who this entry belongs to and what it records.
                                            </p>
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <EmployeeField id="payment-employee" label="Employee *" error={form.errors.employee_id}>
                                                <EmployeeSelect
                                                    id="payment-employee"
                                                    initial={initial}
                                                    value={form.data.employee_id}
                                                    disabled={form.processing}
                                                    onChange={(id) => form.setData('employee_id', id)}
                                                />
                                            </EmployeeField>
                                            <EmployeeField id="payment-type" label="Entry type" error={form.errors.type}>
                                                <Select
                                                    disabled={form.processing}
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
                                        </div>
                                    </section>
                                    <Separator />
                                    <section aria-labelledby="entry-details-title" className="space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h3 id="entry-details-title" className="text-sm font-semibold">
                                                Entry details
                                            </h3>
                                            {form.data.type === 'salary' && account.data && account.data.payroll.due > 0 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-primary h-8 px-2 text-xs"
                                                    disabled={account.loading || form.processing}
                                                    onClick={() => form.setData('amount', String(Math.max(0, account.data!.payroll.due - recovery)))}
                                                >
                                                    <ArrowDownLeft className="size-3.5" />
                                                    Use remaining salary
                                                </Button>
                                            )}
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <EmployeeField
                                                id="payment-amount"
                                                label={adjustment ? 'Adjustment amount (৳) *' : 'Cash / transfer amount (৳) *'}
                                                error={form.errors.amount}
                                            >
                                                <Input
                                                    id="payment-amount"
                                                    type="number"
                                                    inputMode="numeric"
                                                    density="comfortable"
                                                    min={form.data.type === 'salary' ? 0 : 1}
                                                    max={10000000}
                                                    required
                                                    placeholder="0"
                                                    aria-invalid={Boolean(form.errors.amount)}
                                                    value={form.data.amount}
                                                    onChange={(event) => form.setData('amount', event.target.value)}
                                                />
                                            </EmployeeField>
                                            <EmployeeField
                                                id="payment-date"
                                                label={adjustment ? 'Recorded date *' : 'Payment date *'}
                                                error={form.errors.paid_on}
                                            >
                                                <DatePicker
                                                    id="payment-date"
                                                    density="comfortable"
                                                    value={form.data.paid_on}
                                                    onChange={(value) => form.setData('paid_on', value)}
                                                    max={today}
                                                    today={today}
                                                    required
                                                    disabled={form.processing}
                                                    aria-invalid={Boolean(form.errors.paid_on)}
                                                />
                                            </EmployeeField>
                                            {monthly && (
                                                <EmployeeField id="payment-month" label="Salary month *" error={form.errors.payroll_month}>
                                                    <MonthPicker
                                                        id="payment-month"
                                                        density="comfortable"
                                                        value={form.data.payroll_month}
                                                        onChange={(value) => form.setData('payroll_month', value)}
                                                        today={today}
                                                        required
                                                        disabled={form.processing}
                                                        aria-invalid={Boolean(form.errors.payroll_month)}
                                                    />
                                                </EmployeeField>
                                            )}
                                            {form.data.type === 'salary' && (
                                                <EmployeeField
                                                    id="payment-recovery"
                                                    label="Loan deduction (৳)"
                                                    error={form.errors.loan_recovery}
                                                    hint="Recovered from this salary payment."
                                                >
                                                    <Input
                                                        id="payment-recovery"
                                                        density="comfortable"
                                                        type="number"
                                                        inputMode="numeric"
                                                        min={0}
                                                        max={account.data?.payroll.loanBalance ?? 0}
                                                        value={form.data.loan_recovery}
                                                        onChange={(event) => form.setData('loan_recovery', event.target.value)}
                                                    />
                                                </EmployeeField>
                                            )}
                                        </div>
                                    </section>
                                    <Separator />
                                    <section aria-labelledby="entry-payment-title" className="space-y-4">
                                        <h3 id="entry-payment-title" className="text-sm font-semibold">
                                            {adjustment ? 'Supporting details' : 'Payment & reference'}
                                        </h3>
                                        {!adjustment && (
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <EmployeeField id="payment-method" label="Payment method" error={form.errors.method}>
                                                    <Select
                                                        disabled={form.processing}
                                                        value={form.data.method}
                                                        onValueChange={(value) => form.setData('method', value)}
                                                    >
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
                                                <EmployeeField id="payment-reference" label="Reference ID (optional)" error={form.errors.reference}>
                                                    <Input
                                                        id="payment-reference"
                                                        density="comfortable"
                                                        maxLength={100}
                                                        placeholder="Transaction or receipt ID"
                                                        value={form.data.reference}
                                                        onChange={(event) => form.setData('reference', event.target.value)}
                                                    />
                                                </EmployeeField>
                                            </div>
                                        )}
                                        <EmployeeField
                                            id="payment-notes"
                                            label={form.data.type === 'deduction' ? 'Reason *' : 'Note (optional)'}
                                            error={form.errors.notes}
                                        >
                                            <Textarea
                                                id="payment-notes"
                                                required={form.data.type === 'deduction'}
                                                maxLength={500}
                                                rows={2}
                                                className="min-h-20 resize-y rounded-xl"
                                                placeholder={
                                                    form.data.type === 'deduction'
                                                        ? 'Explain this salary deduction'
                                                        : 'Add a short note for the record'
                                                }
                                                value={form.data.notes}
                                                onChange={(event) => form.setData('notes', event.target.value)}
                                            />
                                        </EmployeeField>
                                    </section>
                                </div>
                                <aside aria-label="Entry summary" className="min-w-0 space-y-4 md:sticky md:top-0">
                                    <Card variant="panel" className="bg-muted/30 overflow-hidden shadow-none">
                                        <CardContent className="space-y-4 p-4 sm:p-5">
                                            <div className="flex items-center gap-2">
                                                <ReceiptText className="text-primary size-4" />
                                                <h3 className="text-sm font-semibold">Account snapshot</h3>
                                            </div>
                                            <div aria-live="polite" aria-busy={account.loading}>
                                                {!form.data.employee_id ? (
                                                    <p className="text-muted-foreground text-xs leading-6">
                                                        Choose an employee to view salary due and loan balances.
                                                    </p>
                                                ) : account.loading ? (
                                                    <p role="status" className="text-muted-foreground flex items-center gap-2 text-xs">
                                                        <Spinner className="size-4" />
                                                        Loading balances…
                                                    </p>
                                                ) : account.error ? (
                                                    <div className="space-y-3">
                                                        <p role="alert" className="text-destructive text-xs leading-5">
                                                            {account.error}
                                                        </p>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => setRevision((value) => value + 1)}
                                                        >
                                                            Retry
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    account.data && (
                                                        <div className="space-y-4">
                                                            <div>
                                                                <p className="text-muted-foreground text-xs">
                                                                    Salary due · {form.data.payroll_month}
                                                                </p>
                                                                <p
                                                                    data-salary-due
                                                                    className="mt-1 text-2xl font-semibold tracking-tight tabular-nums"
                                                                >
                                                                    {money(account.data.payroll.due)}
                                                                </p>
                                                            </div>
                                                            <Separator />
                                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                                <span className="text-muted-foreground">Outstanding loan</span>
                                                                <strong className="tabular-nums">{money(account.data.payroll.loanBalance)}</strong>
                                                            </div>
                                                            {account.data.payroll.unmarkedDays > 0 && (
                                                                <p className="text-muted-foreground bg-background rounded-lg px-3 py-2 text-[11px] leading-5">
                                                                    {account.data.payroll.unmarkedDays} attendance days unmarked. Only saved
                                                                    attendance is included in wages.
                                                                </p>
                                                            )}
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                    <Card variant="panel" className="border-primary/10 bg-primary/[0.025] shadow-none">
                                        <CardContent className="space-y-3 p-4 sm:p-5">
                                            <Badge variant="soft" className="font-medium">
                                                {paymentLabels[form.data.type]}
                                            </Badge>
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                <span className="text-muted-foreground">{adjustment ? 'Adjustment' : 'Cash / transfer'}</span>
                                                <strong className="tabular-nums">{money(amount)}</strong>
                                            </div>
                                            {form.data.type === 'salary' && (
                                                <>
                                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                        <span className="text-muted-foreground">Loan recovered</span>
                                                        <strong className="tabular-nums">{money(recovery)}</strong>
                                                    </div>
                                                    <Separator />
                                                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                                        <span className="font-medium">Salary settled</span>
                                                        <strong data-salary-settled className="tabular-nums">
                                                            {money(amount + recovery)}
                                                        </strong>
                                                    </div>
                                                </>
                                            )}
                                            <p className="text-muted-foreground text-[11px] leading-5">{entryHints[form.data.type]}</p>
                                        </CardContent>
                                    </Card>
                                    {['salary', 'advance'].includes(form.data.type) && (
                                        <p className="text-muted-foreground flex items-start gap-2 px-1 text-[11px] leading-5">
                                            <Info className="mt-0.5 size-3.5 shrink-0" />
                                            <span>This entry also creates a salary expense. It does not need another entry in Expenses.</span>
                                        </p>
                                    )}
                                </aside>
                            </div>
                        </div>
                        <DialogFooter className="border-border bg-background shrink-0 flex-row items-center justify-between gap-3 border-t px-5 py-4 sm:justify-between sm:space-x-0 sm:px-7">
                            <p className="text-muted-foreground hidden text-xs sm:block">Review the details before saving.</p>
                            <div className="flex w-full gap-2 sm:w-auto">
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
                                <Button
                                    size="comfortable"
                                    className="flex-1 sm:flex-none"
                                    disabled={form.processing || !form.data.employee_id || account.loading || !account.data}
                                >
                                    {form.processing ? <Spinner className="size-4" /> : <Save className="size-4" />}
                                    {form.processing ? 'Saving…' : 'Save entry'}
                                </Button>
                            </div>
                        </DialogFooter>
                    </fieldset>
                </form>
            </DialogContent>
        </Dialog>
    );
}
