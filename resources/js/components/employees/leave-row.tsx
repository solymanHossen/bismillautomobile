import { DataListRow } from '@/components/dashboard/data-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { readableDate, type LeaveRecord } from '@/types/employees';
import { useForm } from '@inertiajs/react';
import { Check, Loader2, X } from 'lucide-react';
import { useState } from 'react';
import { FormErrors } from './fields';
export function LeaveRow({ leave }: { leave: LeaveRecord }) {
    const form = useForm({ status: '' });
    const [confirm, setConfirm] = useState(false);
    const review = (status: string) => {
        form.transform(() => ({ status }));
        form.patch(`/admin/employees/leaves/${leave.id}`, { preserveScroll: true, onSuccess: () => setConfirm(false) });
    };
    return (
        <DataListRow className="space-y-3">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{leave.employeeName}</p>
                        <Badge variant={leave.status === 'approved' ? 'soft' : 'secondary'} className="capitalize">
                            {leave.status}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm">
                        <span className="capitalize">{leave.type === 'annual' ? 'Annual / earned' : leave.type}</span> ·{' '}
                        {readableDate(leave.startsOn)}
                        {leave.endsOn !== leave.startsOn && ` – ${readableDate(leave.endsOn)}`} · {leave.days} day{leave.days === 1 ? '' : 's'}
                    </p>
                    <p className="text-muted-foreground text-sm break-words">{leave.reason}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                    {leave.status === 'pending' && (
                        <>
                            <Button size="comfortable" disabled={form.processing} onClick={() => review('approved')}>
                                {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}Approve
                            </Button>
                            <Button size="comfortable" variant="outline" disabled={form.processing} onClick={() => review('rejected')}>
                                <X className="size-4" />
                                Reject
                            </Button>
                        </>
                    )}
                    {['pending', 'approved'].includes(leave.status) && (
                        <Button size="comfortable" variant="ghost" disabled={form.processing} onClick={() => setConfirm(true)}>
                            Cancel leave
                        </Button>
                    )}
                </div>
            </div>
            <FormErrors errors={form.errors} />
            <Dialog
                open={confirm}
                onOpenChange={(open) => {
                    if (!form.processing) setConfirm(open);
                }}
            >
                <DialogContent variant="panel">
                    <DialogHeader>
                        <DialogTitle>Cancel this leave?</DialogTitle>
                        <DialogDescription>
                            Its leave allowance will be restored and its generated attendance will be cleared. Payroll balances may change.
                        </DialogDescription>
                    </DialogHeader>
                    <FormErrors errors={form.errors} />
                    <DialogFooter className="gap-2">
                        <Button size="comfortable" variant="outline" disabled={form.processing} onClick={() => setConfirm(false)}>
                            Keep leave
                        </Button>
                        <Button size="comfortable" variant="destructive" disabled={form.processing} onClick={() => review('cancelled')}>
                            {form.processing && <Loader2 className="size-4 animate-spin" />}Cancel leave
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </DataListRow>
    );
}
