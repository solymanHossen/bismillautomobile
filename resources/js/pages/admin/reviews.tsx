import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ExternalLink, Eye, EyeOff, MessageSquareQuote, Search, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

interface AdminReviewItem {
    id: number;
    name: string;
    role: string;
    rating: number;
    comment: string;
    referenceType: string;
    isApproved: boolean;
    createdAt: string;
}

interface AdminReviewsProps {
    reviews: AdminReviewItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Customer Reviews', href: '/admin/reviews' },
];

export default function AdminReviews({ reviews }: AdminReviewsProps) {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<'all' | 'approved' | 'hidden'>('all');
    const [deleteTarget, setDeleteTarget] = useState<AdminReviewItem | null>(null);

    const filteredReviews = useMemo(() => {
        const q = search.trim().toLowerCase();
        return reviews.filter((r) => {
            if (filter === 'approved' && !r.isApproved) return false;
            if (filter === 'hidden' && r.isApproved) return false;
            if (!q) return true;
            return r.name.toLowerCase().includes(q) || r.role.toLowerCase().includes(q) || r.comment.toLowerCase().includes(q);
        });
    }, [reviews, search, filter]);

    const approvedCount = reviews.filter((r) => r.isApproved).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customer Reviews" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <MessageSquareQuote className="text-primary h-5 w-5" />
                            <DashboardPageTitle>Customer Reviews</DashboardPageTitle>
                            <Badge variant="secondary" className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold">
                                {approvedCount} Approved / {reviews.length} Total
                            </Badge>
                        </div>
                        <DashboardPageDescription>
                            Reviews submitted directly by customers after using workshop, spare parts, or rental services. Approve, hide, or remove
                            spam.
                        </DashboardPageDescription>
                    </div>

                    <Button variant="outline" size="comfortable" asChild className="gap-1.5 self-start sm:self-center">
                        <a href="/#reviews" target="_blank" rel="noreferrer">
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>View Live Reviews</span>
                        </a>
                    </Button>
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
                                        placeholder="Search customer, service, comment..."
                                        className="pl-9"
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {(['all', 'approved', 'hidden'] as const).map((f) => (
                                        <Button
                                            key={f}
                                            size="comfortable"
                                            variant={filter === f ? 'default' : 'outline'}
                                            onClick={() => setFilter(f)}
                                            className="capitalize"
                                        >
                                            {f === 'all'
                                                ? `All (${reviews.length})`
                                                : f === 'approved'
                                                  ? `Approved (${approvedCount})`
                                                  : `Hidden (${reviews.length - approvedCount})`}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </DataListToolbar>

                        {filteredReviews.length === 0 ? (
                            <DataListEmpty>No customer reviews found.</DataListEmpty>
                        ) : (
                            <DataList>
                                {filteredReviews.map((review) => (
                                    <DataListRow key={review.id} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="min-w-0 space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-foreground text-base font-bold">{review.name}</span>
                                                <span className="text-muted-foreground text-sm">({review.role})</span>
                                                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-sm font-bold text-amber-600 dark:text-amber-400">
                                                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                    {review.rating}/5
                                                </span>
                                                <Badge
                                                    variant={review.isApproved ? 'soft' : 'secondary'}
                                                    className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                >
                                                    {review.isApproved ? 'Visible' : 'Hidden'}
                                                </Badge>
                                                {review.createdAt && <span className="text-muted-foreground text-sm">• {review.createdAt}</span>}
                                            </div>
                                            <p className="text-muted-foreground text-sm leading-relaxed">&ldquo;{review.comment}&rdquo;</p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="comfortable"
                                                onClick={() =>
                                                    router.patch(
                                                        `/admin/reviews/${review.id}/toggle`,
                                                        {},
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                                className="gap-1.5"
                                            >
                                                {review.isApproved ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{review.isApproved ? 'Hide' : 'Approve'}</span>
                                            </Button>
                                            <Button
                                                aria-label="Delete item"
                                                variant="destructive"
                                                size="icon-lg"
                                                onClick={() => setDeleteTarget(review)}
                                            >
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

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Customer Review</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete the review by <strong>{deleteTarget?.name}</strong>?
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
                                router.delete(`/admin/reviews/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        setDeleteTarget(null);
                                    },
                                });
                            }}
                        >
                            Delete Review
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
