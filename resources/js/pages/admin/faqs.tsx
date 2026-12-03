import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
                return item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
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

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <HelpCircle className="text-primary h-5 w-5" />
                            <DashboardPageTitle>FAQ Management</DashboardPageTitle>
                            <Badge variant="secondary" className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold">
                                {activeCount} Visible / {faqs.length} Total
                            </Badge>
                        </div>
                        <DashboardPageDescription>
                            Add, edit, reorder, or hide Frequently Asked Questions displayed on the homepage.
                        </DashboardPageDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                        <Button variant="outline" size="comfortable" asChild className="gap-1.5">
                            <a href="/#faq" target="_blank" rel="noreferrer">
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>View Live FAQ</span>
                            </a>
                        </Button>
                        <Button size="comfortable" onClick={openCreate} className="gap-1.5">
                            <Plus className="h-4 w-4" />
                            <span>Add FAQ</span>
                        </Button>
                    </div>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        <DataListToolbar>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="relative w-full sm:max-w-xs">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        density="comfortable"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search questions or answers..."
                                        className="pl-9"
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {(['all', 'active', 'hidden'] as const).map((filter) => (
                                        <Button
                                            key={filter}
                                            size="comfortable"
                                            variant={statusFilter === filter ? 'default' : 'outline'}
                                            onClick={() => setStatusFilter(filter)}
                                            className="capitalize"
                                        >
                                            {filter === 'all'
                                                ? `All (${faqs.length})`
                                                : filter === 'active'
                                                  ? `Visible (${activeCount})`
                                                  : `Hidden (${faqs.length - activeCount})`}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </DataListToolbar>

                        {indexedFaqs.length === 0 ? (
                            <DataListEmpty>
                                No FAQs found. Click <strong>Add FAQ</strong> to create one.
                            </DataListEmpty>
                        ) : (
                            <DataList>
                                {indexedFaqs.map(({ item, idx }) => (
                                    <DataListRow key={idx} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <span className="bg-muted text-muted-foreground mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold">
                                                {String(idx + 1).padStart(2, '0')}
                                            </span>
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-foreground text-base font-bold">{item.question}</span>
                                                    <Badge
                                                        variant={item.isActive ? 'soft' : 'secondary'}
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                    >
                                                        {item.isActive ? 'Visible' : 'Hidden'}
                                                    </Badge>
                                                </div>
                                                <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed sm:text-sm">{item.answer}</p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                            <Button
                                                aria-label="Move up"
                                                variant="outline"
                                                size="icon-lg"
                                                disabled={idx === 0 || isReorderingDisabled}
                                                onClick={() => router.patch(`/admin/faqs/${idx}/move`, { direction: 'up' }, { preserveScroll: true })}
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                aria-label="Move down"
                                                variant="outline"
                                                size="icon-lg"
                                                disabled={idx === faqs.length - 1 || isReorderingDisabled}
                                                onClick={() =>
                                                    router.patch(`/admin/faqs/${idx}/move`, { direction: 'down' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="comfortable"
                                                onClick={() => router.patch(`/admin/faqs/${idx}/toggle`, {}, { preserveScroll: true })}
                                                className="gap-1.5"
                                            >
                                                {item.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{item.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            <Button variant="secondary" size="comfortable" onClick={() => openEdit(idx, item)} className="gap-1.5">
                                                <Pencil className="h-3.5 w-3.5" />
                                                <span>Edit</span>
                                            </Button>
                                            <Button aria-label="Delete item" variant="destructive" size="icon-lg" onClick={() => setDeleteIndex(idx)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </DataListRow>
                                ))}
                            </DataList>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* Add / Edit FAQ Dialog */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent variant="panel" className="sm:max-w-2xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            {editingIndex === null ? 'Add New FAQ' : `Edit FAQ #${editingIndex + 1}`}
                        </DialogTitle>
                        <DialogDescription className="text-base leading-7">Keep questions clear and concise for website visitors.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitForm} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold" htmlFor="faq-question">
                                Question
                            </Label>
                            <Input
                                density="comfortable"
                                id="faq-question"
                                required
                                maxLength={250}
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="e.g. Do you use genuine OEM spare parts?"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold" htmlFor="faq-answer">
                                Answer
                            </Label>
                            <Textarea
                                density="comfortable"
                                id="faq-answer"
                                rows={4}
                                required
                                maxLength={1000}
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                placeholder="Write a clear, helpful answer..."
                                className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full border outline-none focus-visible:ring-[3px]"
                            />
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : editingIndex === null ? 'Add FAQ' : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteIndex !== null} onOpenChange={(open) => !open && setDeleteIndex(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete FAQ</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete <strong>{deleteIndex !== null ? faqs[deleteIndex]?.question : ''}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setDeleteIndex(null)}>
                            Cancel
                        </Button>
                        <Button
                            size="comfortable"
                            variant="destructive"
                            onClick={() => {
                                if (deleteIndex === null) return;
                                router.delete(`/admin/faqs/${deleteIndex}`, {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        setDeleteIndex(null);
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
