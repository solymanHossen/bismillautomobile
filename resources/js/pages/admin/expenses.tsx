import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface ExpenseRecord {
    id: number;
    title: string;
    category: 'shop_rent' | 'utility' | 'salary' | 'parts_purchase' | 'maintenance' | 'other';
    amount: number;
    expenseDate: string;
    expenseDateFormatted: string;
    notes: string;
    actorName: string;
}

interface AdminExpensesProps {
    expenses: ExpenseRecord[];
    summary: {
        todayTotal: number;
        thisMonthTotal: number;
        filteredTotal: number;
    };
    activeCategory: string;
}

const CATEGORY_LABELS: Record<string, string> = {
    all: 'All',
    shop_rent: 'Shop Rent',
    utility: 'Electricity / Utility',
    salary: 'Staff Salary',
    parts_purchase: 'Parts Purchase',
    maintenance: 'Maintenance',
    other: 'Other',
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Expenses', href: '/admin/expenses' },
];

export default function AdminExpenses({ expenses, summary, activeCategory }: AdminExpensesProps) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState<ExpenseRecord['category']>('other');
    const [amount, setAmount] = useState('');
    const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<ExpenseRecord | null>(null);

    const submitExpense = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/admin/expenses',
            {
                title,
                category,
                amount: Number(amount || 0),
                expense_date: expenseDate,
                notes: notes || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDialogOpen(false);
                    setTitle('');
                    setAmount('');
                    setNotes('');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Expenses" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <Wallet className="h-5 w-5 text-primary" />
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">Expenses</CardTitle>
                            </div>
                            <CardDescription className="text-sm">
                                Record daily workshop, utility, salary, and shop expenses for accurate Profit &amp; Loss.
                            </CardDescription>
                        </div>

                        <Button onClick={() => setDialogOpen(true)} className="h-9 gap-1.5 self-start rounded-full px-4 text-xs font-semibold sm:self-center sm:text-sm">
                            <Plus className="h-4 w-4" />
                            <span>Add Expense</span>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-5 p-6">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Today&apos;s Expense</p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-destructive">৳{summary.todayTotal.toLocaleString()}</p>
                            </div>
                            <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">This Month</p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-foreground">৳{summary.thisMonthTotal.toLocaleString()}</p>
                            </div>
                            <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Filtered Total</p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-primary">৳{summary.filteredTotal.toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                                <Button
                                    key={key}
                                    type="button"
                                    size="sm"
                                    variant={activeCategory === key ? 'default' : 'outline'}
                                    onClick={() =>
                                        router.get('/admin/expenses', key === 'all' ? {} : { category: key }, { preserveScroll: true })
                                    }
                                    className="h-8 rounded-full px-3 text-xs font-semibold"
                                >
                                    {label}
                                </Button>
                            ))}
                        </div>

                        {expenses.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No expenses recorded yet. Click <strong>Add Expense</strong> to log one.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {expenses.map((exp) => (
                                    <div key={exp.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-bold text-foreground">{exp.title}</span>
                                                <Badge variant="outline" className="text-[11px]">
                                                    {CATEGORY_LABELS[exp.category] ?? exp.category}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">• {exp.expenseDateFormatted}</span>
                                            </div>
                                            {exp.notes && <p className="text-xs text-muted-foreground">{exp.notes}</p>}
                                        </div>

                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="font-mono text-base font-extrabold text-destructive">
                                                -৳{exp.amount.toLocaleString()}
                                            </span>
                                            <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => setDeleteTarget(exp)}>
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Expense</DialogTitle>
                        <DialogDescription>Record a shop, utility, salary, or parts purchase expense.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitExpense} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Expense Title</Label>
                            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Electricity Bill / Mechanic Tea" />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Category</Label>
                                <Select value={category} onValueChange={(v) => setCategory(v as ExpenseRecord['category'])}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="shop_rent">Shop Rent</SelectItem>
                                        <SelectItem value="utility">Electricity / Utility</SelectItem>
                                        <SelectItem value="salary">Staff Salary</SelectItem>
                                        <SelectItem value="parts_purchase">Parts Purchase</SelectItem>
                                        <SelectItem value="maintenance">Maintenance</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Amount (৳)</Label>
                                <Input type="number" min={1} required value={amount} onChange={(e) => setAmount(e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Date</Label>
                            <DatePicker value={expenseDate} onChange={(val) => setExpenseDate(val || new Date().toISOString().slice(0, 10))} />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Notes (Optional)</Label>
                            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional details" />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Expense'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Expense</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{deleteTarget?.title}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (!deleteTarget) return;
                                router.delete(`/admin/expenses/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete Expense
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
