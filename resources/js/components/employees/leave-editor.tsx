import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { EmployeeSelect } from './employee-select';
import { EmployeeField, FormErrors } from './fields';
export function LeaveEditor({ today, initial, onClose }: { today: string; initial?: { id: number; name: string } | null; onClose: () => void }) {
    const form = useForm({ employee_id: initial?.id ?? (null as number | null), type: 'casual', starts_on: today, ends_on: today, reason: '' });
    const days =
        form.data.starts_on && form.data.ends_on
            ? Math.round((Date.parse(`${form.data.ends_on}T12:00:00Z`) - Date.parse(`${form.data.starts_on}T12:00:00Z`)) / 86400000) + 1
            : 0;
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
                className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl sm:p-0"
                data-employee-dialog="leave"
            >
                <DialogHeader className="border-border bg-muted/20 shrink-0 border-b px-5 py-5 pr-16 text-left sm:px-7 sm:py-6 sm:pr-16">
                    <DialogTitle className="text-xl">Record leave</DialogTitle>
                    <DialogDescription>Save a request, then approve it to update attendance.</DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/employees/leaves', { preserveScroll: true, onSuccess: onClose });
                    }}
                    aria-busy={form.processing}
                    className="flex min-h-0 flex-col"
                >
                    <fieldset disabled={form.processing} className="contents">
                        <div data-dialog-scroll className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-7">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <EmployeeField id="leave-employee" label="Employee *">
                                    <EmployeeSelect
                                        id="leave-employee"
                                        initial={initial}
                                        value={form.data.employee_id}
                                        onChange={(id) => form.setData('employee_id', id)}
                                    />
                                </EmployeeField>
                                <EmployeeField id="leave-type" label="Leave type">
                                    <Select value={form.data.type} onValueChange={(value) => form.setData('type', value)}>
                                        <SelectTrigger id="leave-type" density="comfortable">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="casual">Casual leave · paid</SelectItem>
                                            <SelectItem value="sick">Sick leave · paid</SelectItem>
                                            <SelectItem value="annual">Annual / earned leave · paid</SelectItem>
                                            <SelectItem value="unpaid">Unpaid leave</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </EmployeeField>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <EmployeeField id="leave-start" label="From *">
                                    <DatePicker
                                        id="leave-start"
                                        density="comfortable"
                                        value={form.data.starts_on}
                                        onChange={(value) => form.setData('starts_on', value)}
                                        today={today}
                                        required
                                        disabled={form.processing}
                                        aria-invalid={Boolean(form.errors.starts_on)}
                                    />
                                </EmployeeField>
                                <EmployeeField id="leave-end" label="To *">
                                    <DatePicker
                                        id="leave-end"
                                        density="comfortable"
                                        value={form.data.ends_on}
                                        onChange={(value) => form.setData('ends_on', value)}
                                        today={today}
                                        required
                                        disabled={form.processing}
                                        min={form.data.starts_on}
                                        aria-invalid={Boolean(form.errors.ends_on)}
                                    />
                                </EmployeeField>
                            </div>
                            <p className="bg-muted text-muted-foreground rounded-xl px-4 py-3 text-sm">
                                {days > 0 ? `${days} calendar day${days === 1 ? '' : 's'}` : 'Choose the leave dates'}. Every date in the range is
                                included, including weekly offs and holidays.
                            </p>
                            <EmployeeField id="leave-reason" label="Reason *">
                                <Textarea
                                    id="leave-reason"
                                    required
                                    maxLength={500}
                                    rows={3}
                                    placeholder="Brief reason or supporting reference"
                                    value={form.data.reason}
                                    onChange={(e) => form.setData('reason', e.target.value)}
                                />
                            </EmployeeField>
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
                            <Button size="comfortable" className="flex-1 sm:flex-none" disabled={form.processing || !form.data.employee_id}>
                                {form.processing && <Loader2 className="size-4 animate-spin" />}
                                {form.processing ? 'Saving…' : 'Save leave request'}
                            </Button>
                        </DialogFooter>
                    </fieldset>
                </form>
            </DialogContent>
        </Dialog>
    );
}
