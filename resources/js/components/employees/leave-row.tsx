import { DataListRow } from '@/components/dashboard/data-list';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { readableDate, type LeaveRecord } from '@/types/employees';
import { useForm } from '@inertiajs/react';
import { CalendarDays, Check, X } from 'lucide-react';
import { useState } from 'react';
import { FormErrors } from './fields';

const statusStyles: Record<LeaveRecord['status'], string> = {
    pending: 'border-amber-200/70 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200',
    approved: 'border-emerald-200/70 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    rejected: 'border-primary/15 bg-primary/5 text-primary',
    cancelled: 'border-border bg-muted/60 text-muted-foreground',
};

export function LeaveRow({ leave }: { leave: LeaveRecord }) {
    const form = useForm({ status: '' });
    const [confirm, setConfirm] = useState(false);
    const review = (status: string) => {
        if (form.processing) return;
        form.transform(() => ({ status }));
        form.patch(`/admin/employees/leaves/${leave.id}`, { preserveScroll: true, onSuccess: () => setConfirm(false) });
    };
    return (
        <DataListRow className="space-y-4 px-4 py-5 sm:px-6" aria-busy={form.processing}>
            <div className="flex flex-col justify-between gap-4 @3xl:flex-row @3xl:items-start">
                <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="size-11 shrink-0 rounded-2xl">
                        <AvatarFallback className="bg-muted text-muted-foreground rounded-2xl text-sm font-semibold">
                            {leave.employeeName
                                .split(' ')
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((part) => part[0])
                                .join('')}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold break-words">{leave.employeeName}</p>
                            <Badge variant="outline" className={`capitalize ${statusStyles[leave.status]}`}>
                                {leave.status}
                            </Badge>
                        </div>
                        <p className="text-muted-foreground mt-1 text-sm capitalize">
                            {leave.type === 'annual' ? 'Annual / earned' : leave.type} leave
                        </p>
                    </div>
                </div>
                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs sm:text-sm @3xl:justify-end">
                    <CalendarDays className="size-4 shrink-0" />
                    <span>
                        {readableDate(leave.startsOn)}
                        {leave.endsOn !== leave.startsOn && ` – ${readableDate(leave.endsOn)}`}
                    </span>
                    <Badge variant="secondary" className="font-medium tabular-nums">
                        {leave.days} day{leave.days === 1 ? '' : 's'}
                    </Badge>
                </div>
            </div>
            <p className="text-muted-foreground border-border/70 border-l-2 pl-3 text-sm leading-6 break-words">{leave.reason}</p>
            {['pending', 'approved'].includes(leave.status) && (
                <div className="flex flex-wrap items-center gap-2">
                    {leave.status === 'pending' && (
                        <>
                            <Button size="comfortable" disabled={form.processing} onClick={() => review('approved')}>
                                {form.processing ? <Spinner className="size-4" /> : <Check className="size-4" />}Approve
                            </Button>
                            <Button size="comfortable" variant="outline" disabled={form.processing} onClick={() => review('rejected')}>
                                <X className="size-4" />
                                Reject
                            </Button>
                        </>
                    )}
                    <Button size="comfortable" variant="ghost" disabled={form.processing} onClick={() => setConfirm(true)}>
                        Cancel leave
                    </Button>
                </div>
            )}
            <FormErrors errors={form.errors} />
            <AlertDialog
                open={confirm}
                onOpenChange={(open) => {
                    if (!form.processing) setConfirm(open);
                }}
            >
                <AlertDialogContent className="w-[calc(100vw-2rem)] rounded-2xl sm:rounded-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Cancel this leave?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Its leave allowance will be restored and its generated attendance will be cleared. Payroll balances may change.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <FormErrors errors={form.errors} />
                    <AlertDialogFooter className="gap-2">
                        <AlertDialogCancel asChild>
                            <Button size="comfortable" variant="outline" disabled={form.processing}>
                                Keep leave
                            </Button>
                        </AlertDialogCancel>
                        <Button size="comfortable" variant="destructive" disabled={form.processing} onClick={() => review('cancelled')}>
                            {form.processing && <Spinner className="size-4" />}
                            {form.processing ? 'Cancelling…' : 'Cancel leave'}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </DataListRow>
    );
}
