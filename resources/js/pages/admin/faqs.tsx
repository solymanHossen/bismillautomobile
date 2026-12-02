import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, HelpCircle, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

interface AdminFaqItem {
    question: string;
    answer: string;
    isActive: boolean;
}

interface AdminFaqsProps {
    faqs: AdminFaqItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'FAQ Management', href: '/admin/faqs' },
];

export default function AdminFaqs({ faqs }: AdminFaqsProps) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'hidden'>('all');

    const [formOpen, setFormOpen] = useState(false);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

    const indexedFaqs = useMemo(() => {
        const q = search.trim().toLowerCase();
        return faqs
            .map((item, idx) => ({ item, idx }))
            .filter(({ item }) => {
                if (statusFilter === 'active' && !item.isActive) return false;
                if (statusFilter === 'hidden' && item.isActive) return false;
                if (!q) return true;
                return (
                    item.question.toLowerCase().includes(q) ||
                    item.answer.toLowerCase().includes(q)
                );
            });
    }, [faqs, search, statusFilter]);

    const activeCount = faqs.filter((f) => f.isActive).length;

    const openCreate = () => {
        setEditingIndex(null);
        setQuestion('');
        setAnswer('');
        setFormOpen(true);
    };

    const openEdit = (idx: number, item: AdminFaqItem) => {
        setEditingIndex(idx);
        setQuestion(item.question);
        setAnswer(item.answer);
        setFormOpen(true);
    };

    const submitForm = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const payload = { question, answer };
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                toast.success(editingIndex === null ? 'FAQ added.' : 'FAQ updated.');
            },
            onError: (errors: Record<string, string>) => {
                const first = Object.values(errors)[0];
                if (first) toast.error(String(first));
            },
            onFinish: () => setSubmitting(false),
        };

        if (editingIndex === null) {
            router.post('/admin/faqs', payload, options);
        } else {
            router.put(`/admin/faqs/${editingIndex}`, payload, options);
        }
    };

    const isReorderingDisabled = Boolean(search) || statusFilter !== 'all';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="FAQ Management" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <HelpCircle className="text-primary h-5 w-5" />
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    FAQ Management
                                </CardTitle>
                                <Badge variant="secondary" className="text-xs font-semibold">
                                    {activeCount} Visible / {faqs.length} Total
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Add, edit, reorder, or hide Frequently Asked Questions displayed on the homepage.
                            </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                            <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold">
                                <a href="/#faq" target="_blank" rel="noreferrer">
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    <span>View Live FAQ</span>
                                </a>
                            </Button>
                            <Button onClick={openCreate} className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm">
                                <Plus className="h-4 w-4" />
                                <span>Add FAQ</span>
                            </Button>
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-4 p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-xs">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search questions or answers..."
                                    className="h-9 pl-9 text-sm"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(['all', 'active', 'hidden'] as const).map((filter) => (
                                    <Button
                                        key={filter}
                                        size="sm"
                                        variant={statusFilter === filter ? 'default' : 'outline'}
                                        onClick={() => setStatusFilter(filter)}
                                        className="h-8 rounded-full px-3.5 text-xs font-semibold capitalize"
                                    >
                                        {filter === 'all' ? `All (${faqs.length})` : filter === 'active' ? `Visible (${activeCount})` : `Hidden (${faqs.length - activeCount})`}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {indexedFaqs.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No FAQs found. Click <strong>Add FAQ</strong> to create one.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {indexedFaqs.map(({ item, idx }) => (
                                    <div
                                        key={idx}
                                        className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <span className="bg-muted text-muted-foreground mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold">
                                                {String(idx + 1).padStart(2, '0')}
                                            </span>
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-base font-bold text-foreground">{item.question}</span>
                                                    <Badge variant={item.isActive ? 'default' : 'secondary'} className="text-[11px]">
                                                        {item.isActive ? 'Visible' : 'Hidden'}
                                                    </Badge>
                                                </div>
                                                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                                    {item.answer}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={idx === 0 || isReorderingDisabled}
                                                onClick={() =>
                                                    router.patch(`/admin/faqs/${idx}/move`, { direction: 'up' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={idx === faqs.length - 1 || isReorderingDisabled}
                                                onClick={() =>
                                                    router.patch(`/admin/faqs/${idx}/move`, { direction: 'down' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => router.patch(`/admin/faqs/${idx}/toggle`, {}, { preserveScroll: true })}
                                                className="h-9 gap-1.5 px-3"
                                            >
                                                {item.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{item.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => openEdit(idx, item)}
                                                className="h-9 gap-1.5 px-3.5"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                <span>Edit</span>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
                                                onClick={() => setDeleteIndex(idx)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Add / Edit FAQ Dialog */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingIndex === null ? 'Add New FAQ' : `Edit FAQ #${editingIndex + 1}`}</DialogTitle>
                        <DialogDescription>
                            Keep questions clear and concise for website visitors.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="faq-question">Question</Label>
                            <Input
                                id="faq-question"
                                required
                                maxLength={250}
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="e.g. Do you use genuine OEM spare parts?"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="faq-answer">Answer</Label>
                            <textarea
                                id="faq-answer"
                                rows={4}
                                required
                                maxLength={1000}
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                placeholder="Write a clear, helpful answer..."
                                className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : editingIndex === null ? 'Add FAQ' : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteIndex !== null} onOpenChange={(open) => !open && setDeleteIndex(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete FAQ</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete{' '}
                            <strong>{deleteIndex !== null ? faqs[deleteIndex]?.question : ''}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteIndex(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (deleteIndex === null) return;
                                router.delete(`/admin/faqs/${deleteIndex}`, {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        setDeleteIndex(null);
                                        toast.success('FAQ deleted.');
                                    },
                                });
                            }}
                        >
                            Delete FAQ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
