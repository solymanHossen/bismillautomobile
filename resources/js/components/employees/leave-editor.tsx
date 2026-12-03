import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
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
            <DialogContent variant="panel" className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Record leave</DialogTitle>
                    <DialogDescription>Save a request, then approve it to update attendance.</DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/employees/leaves', { preserveScroll: true, onSuccess: onClose });
                    }}
                    className="space-y-5"
                >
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
                    <div className="grid grid-cols-2 gap-4">
                        <EmployeeField id="leave-start" label="From *">
                            <Input
                                id="leave-start"
                                type="date"
                                density="comfortable"
                                required
                                value={form.data.starts_on}
                                onChange={(e) => form.setData('starts_on', e.target.value)}
                            />
                        </EmployeeField>
                        <EmployeeField id="leave-end" label="To *">
                            <Input
                                id="leave-end"
                                type="date"
                                density="comfortable"
                                required
                                min={form.data.starts_on}
                                value={form.data.ends_on}
                                onChange={(e) => form.setData('ends_on', e.target.value)}
                            />
                        </EmployeeField>
                    </div>
                    <p className="bg-muted text-muted-foreground rounded-xl px-4 py-3 text-sm">
                        {days > 0 ? `${days} calendar day${days === 1 ? '' : 's'}` : 'Choose the leave dates'}. Every date in the range is included,
                        including weekly offs and holidays.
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
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" size="comfortable" disabled={form.processing} onClick={onClose}>
                            Cancel
                        </Button>
                        <Button size="comfortable" disabled={form.processing || !form.data.employee_id}>
                            {form.processing && <Loader2 className="size-4 animate-spin" />}
                            {form.processing ? 'Saving…' : 'Save leave request'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
