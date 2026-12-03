import { DataList, DataListEmpty, DataListRow } from '@/components/dashboard/data-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { money, paymentLabels, readableDate, type EmployeePayment } from '@/types/employees';
import { useForm } from '@inertiajs/react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { EmployeeField, FormErrors } from './fields';
import { useEmployeeAccount } from './use-employee-account';
function VoidEntry({ entry, onClose, onSaved }: { entry: EmployeePayment; onClose: () => void; onSaved: () => void }) {
    const form = useForm({ reason: '' });
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) onClose();
            }}
        >
            <DialogContent variant="panel">
                <DialogHeader>
                    <DialogTitle>Void this entry?</DialogTitle>
                    <DialogDescription>
                        {paymentLabels[entry.type]} · {money(entry.amount)}. The original record stays in history. Balances will be recalculated.
                    </DialogDescription>
                </DialogHeader>
                <form
                    className="space-y-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.patch(`/admin/employees/payments/${entry.id}/void`, { preserveScroll: true, onSuccess: onSaved });
                    }}
                >
                    <EmployeeField id="void-reason" label="Reason *">
                        <Textarea
                            id="void-reason"
                            required
                            maxLength={250}
                            value={form.data.reason}
                            onChange={(e) => form.setData('reason', e.target.value)}
                        />
                    </EmployeeField>
                    <FormErrors errors={form.errors} />
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" size="comfortable" disabled={form.processing} onClick={onClose}>
                            Keep entry
                        </Button>
                        <Button size="comfortable" variant="destructive" disabled={form.processing}>
                            {form.processing && <Loader2 className="size-4 animate-spin" />}
                            {form.processing ? 'Voiding…' : 'Void entry'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
export function AccountDialog({
    employee,
    month,
    onClose,
    onPayment,
}: {
    employee: { id: number; name: string };
    month: string;
    onClose: () => void;
    onPayment: () => void;
}) {
    const [page, setPage] = useState(1);
    const [revision, setRevision] = useState(0);
    const [voidEntry, setVoidEntry] = useState<EmployeePayment | null>(null);
    const { data, loading, error } = useEmployeeAccount(employee.id, month, page, revision);
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent variant="panel" className="gap-5 sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{employee.name}</DialogTitle>
                    <DialogDescription>Employee account · salary month {month}</DialogDescription>
                </DialogHeader>
                {loading ? (
                    <div role="status" className="text-muted-foreground flex min-h-48 items-center justify-center gap-2">
                        <Loader2 className="size-5 animate-spin" />
                        Loading account…
                    </div>
                ) : error ? (
                    <div role="alert" className="space-y-3">
                        <p className="text-destructive text-sm">{error}</p>
                        <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>
                            Retry
                        </Button>
                    </div>
                ) : (
                    data && (
                        <>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {[
                                    ['Earned', data.payroll.net],
                                    ['Paid / advance', data.payroll.paid],
                                    ['Salary due', data.payroll.due],
                                    ['Loan balance', data.payroll.loanBalance],
                                ].map(([label, value]) => (
                                    <div key={label} className="bg-muted/60 min-w-0 rounded-xl p-4">
                                        <p className="text-muted-foreground text-xs">{label}</p>
                                        <p className="mt-1 truncate text-lg font-semibold tabular-nums">{money(Number(value))}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="text-muted-foreground space-y-1 text-xs leading-relaxed">
                                <p>
                                    Wages {money(data.payroll.wages)} + commission / OT {money(data.payroll.extras)} + bonus{' '}
                                    {money(data.payroll.bonus)} − deduction {money(data.payroll.deductions)}.
                                </p>
                                <p>
                                    {data.payroll.presentDays} days present · {data.payroll.leaveDays} on leave · {data.payroll.absentDays} absent ·{' '}
                                    {data.payroll.unmarkedDays} unmarked. Loan deducted from salary: {money(data.payroll.loanRecovered)}.
                                </p>
                                {data.payroll.overpaid > 0 && (
                                    <p className="text-foreground font-medium">Paid ahead of earned wages: {money(data.payroll.overpaid)}.</p>
                                )}
                            </div>
                            <div className="border-border rounded-xl border p-4">
                                <p className="mb-3 text-sm font-semibold">Leave balance · {month.slice(0, 4)}</p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {Object.entries(data.leaveBalance).map(([type, balance]) => (
                                        <div key={type}>
                                            <p className="text-muted-foreground text-xs capitalize">{type === 'annual' ? 'Annual / earned' : type}</p>
                                            <p className="mt-1 text-sm font-medium">
                                                {balance.used} taken
                                                {balance.remaining !== null && (
                                                    <span className="text-muted-foreground font-normal"> · {balance.remaining} left</span>
                                                )}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="text-sm font-semibold">Transaction history</h3>
                                    <Button type="button" variant="outline" size="sm" onClick={onPayment}>
                                        Add entry
                                    </Button>
                                </div>
                                <div className="border-border overflow-hidden rounded-xl border">
                                    <DataList>
                                        {data.payments.data.length ? (
                                            data.payments.data.map((entry) => (
                                                <DataListRow key={entry.id} className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0 space-y-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-sm font-medium">{paymentLabels[entry.type]}</span>
                                                            {entry.voided && <Badge variant="secondary">Voided</Badge>}
                                                        </div>
                                                        <p className="text-muted-foreground text-xs">
                                                            {readableDate(entry.paidOn)} · {entry.method}
                                                            {entry.payrollMonth && ` · Salary ${entry.payrollMonth}`} · #{entry.id}
                                                        </p>
                                                        {entry.loanRecovery > 0 && (
                                                            <p className="text-muted-foreground text-xs">
                                                                Loan deducted: {money(entry.loanRecovery)}
                                                            </p>
                                                        )}
                                                        {(entry.reference || entry.notes) && (
                                                            <p className="text-muted-foreground text-xs break-words">
                                                                {[entry.reference, entry.notes].filter(Boolean).join(' · ')}
                                                            </p>
                                                        )}
                                                        {entry.voided && (
                                                            <p className="text-muted-foreground text-xs break-words">Reason: {entry.voidReason}</p>
                                                        )}
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <span
                                                            className={`text-sm font-semibold tabular-nums ${entry.voided ? 'text-muted-foreground line-through' : ''}`}
                                                        >
                                                            {money(entry.amount)}
                                                        </span>
                                                        {!entry.voided && (
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                aria-label={`Void entry ${entry.id}`}
                                                                onClick={() => setVoidEntry(entry)}
                                                            >
                                                                <RotateCcw className="size-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </DataListRow>
                                            ))
                                        ) : (
                                            <DataListEmpty>No transactions yet.</DataListEmpty>
                                        )}
                                    </DataList>
                                </div>
                                {data.payments.last_page > 1 && (
                                    <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                                        <Button variant="outline" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
                                            Previous
                                        </Button>
                                        <span className="text-muted-foreground">
                                            {page} / {data.payments.last_page}
                                        </span>
                                        <Button
                                            variant="outline"
                                            disabled={page >= data.payments.last_page}
                                            onClick={() => setPage((value) => value + 1)}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button variant="outline" size="comfortable" asChild>
                                    <a href={`/admin/employees/export?month=${month}&employee_id=${employee.id}&state=all`}>
                                        <Download className="size-4" />
                                        Download monthly statement
                                    </a>
                                </Button>
                                <Button variant="outline" size="comfortable" onClick={onClose}>
                                    Close
                                </Button>
                            </div>
                        </>
                    )
                )}
                {voidEntry && (
                    <VoidEntry
                        entry={voidEntry}
                        onClose={() => setVoidEntry(null)}
                        onSaved={() => {
                            setVoidEntry(null);
                            setRevision((value) => value + 1);
                        }}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
