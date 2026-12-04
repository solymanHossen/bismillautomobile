import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
    payrollLinked: boolean;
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

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex items-center gap-2">
                            <Wallet className="text-primary h-5 w-5" />
                            <DashboardPageTitle>Expenses</DashboardPageTitle>
                        </div>
                        <DashboardPageDescription>
                            Record daily workshop, utility, salary, and shop expenses for accurate Profit &amp; Loss.
                        </DashboardPageDescription>
                    </div>

                    <Button size="comfortable" onClick={() => setDialogOpen(true)} className="gap-1.5 self-start sm:self-center">
                        <Plus className="h-4 w-4" />
                        <span>Add Expense</span>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        <DataListToolbar className="space-y-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <Card variant="panel" className="p-5">
                                    <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Today&apos;s Expense</p>
                                    <p className="text-destructive mt-2.5 font-sans text-2xl leading-tight font-extrabold tracking-tight tabular-nums sm:text-3xl">
                                        ৳{summary.todayTotal.toLocaleString()}
                                    </p>
                                </Card>
                                <Card variant="panel" className="p-5">
                                    <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">This Month</p>
                                    <p className="text-foreground mt-2.5 font-sans text-2xl leading-tight font-extrabold tracking-tight tabular-nums sm:text-3xl">
                                        ৳{summary.thisMonthTotal.toLocaleString()}
                                    </p>
                                </Card>
                                <Card variant="panel" className="p-5">
                                    <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Filtered Total</p>
                                    <p className="text-primary mt-2.5 font-sans text-2xl leading-tight font-extrabold tracking-tight tabular-nums sm:text-3xl">
                                        ৳{summary.filteredTotal.toLocaleString()}
                                    </p>
                                </Card>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                                    <Button
                                        key={key}
                                        type="button"
                                        size="comfortable"
                                        variant={activeCategory === key ? 'default' : 'outline'}
                                        onClick={() =>
                                            router.get('/admin/expenses', key === 'all' ? {} : { category: key }, { preserveScroll: true })
                                        }
                                    >
                                        {label}
                                    </Button>
                                ))}
                            </div>
                        </DataListToolbar>

                        {expenses.length === 0 ? (
                            <DataListEmpty>
                                No expenses recorded yet. Click <strong>Add Expense</strong> to log one.
                            </DataListEmpty>
                        ) : (
                            <DataList>
                                {expenses.map((exp) => (
                                    <DataListRow key={exp.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-foreground font-bold">{exp.title}</span>
                                                <Badge
                                                    variant="outline"
                                                    className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                >
                                                    {CATEGORY_LABELS[exp.category] ?? exp.category}
                                                </Badge>
                                                <span className="text-muted-foreground text-sm">• {exp.expenseDateFormatted}</span>
                                            </div>
                                            {exp.payrollLinked && (
                                                <p className="text-muted-foreground text-xs">
                                                    Managed in Employees · void the payroll entry to correct this expense.
                                                </p>
                                            )}
                                            {exp.notes && <p className="text-muted-foreground text-sm">{exp.notes}</p>}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-3">
                                            <span className="text-destructive font-mono text-base font-extrabold">
                                                -৳{exp.amount.toLocaleString()}
                                            </span>
                                            <Button
                                                aria-label="Delete item"
                                                variant="destructive"
                                                size="icon-lg"
                                                disabled={exp.payrollLinked}
                                                title={exp.payrollLinked ? 'Correct this payment from Employees' : 'Delete expense'}
                                                onClick={() => setDeleteTarget(exp)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </DataListRow>
                                ))}
                            </DataList>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Add Expense</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Record a shop, utility, salary, or parts purchase expense.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitExpense} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Expense Title</Label>
                            <Input
                                density="comfortable"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Electricity Bill / Mechanic Tea"
                            />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Category</Label>
                                <Select value={category} onValueChange={(v) => setCategory(v as ExpenseRecord['category'])}>
                                    <SelectTrigger density="comfortable">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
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
                                <Label className="text-sm leading-6 font-semibold">Amount (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={1}
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Date</Label>
                            <DatePicker
                                density="comfortable"
                                value={expenseDate}
                                onChange={(val) => setExpenseDate(val || new Date().toISOString().slice(0, 10))}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Notes (Optional)</Label>
                            <Input density="comfortable" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional details" />
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Expense'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Expense</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete <strong>{deleteTarget?.title}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            size="comfortable"
                            variant="destructive"
                            onClick={() => {
                                if (!deleteTarget) return;
                                router.delete(`/admin/expenses/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                    onError: (errors) => {
                                        const message = Object.values(errors)[0];
                                        if (message) toast.error(String(message));
                                    },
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
