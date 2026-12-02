import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ExternalLink, Eye, EyeOff, MessageSquareQuote, Search, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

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
            return (
                r.name.toLowerCase().includes(q) ||
                r.role.toLowerCase().includes(q) ||
                r.comment.toLowerCase().includes(q)
            );
        });
    }, [reviews, search, filter]);

    const approvedCount = reviews.filter((r) => r.isApproved).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customer Reviews" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <MessageSquareQuote className="text-primary h-5 w-5" />
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Customer Reviews
                                </CardTitle>
                                <Badge variant="secondary" className="text-xs font-semibold">
                                    {approvedCount} Approved / {reviews.length} Total
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Reviews submitted directly by customers after using workshop, spare parts, or rental services. Approve, hide, or remove spam.
                            </CardDescription>
                        </div>

                        <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 self-start rounded-full px-4 text-xs font-semibold sm:self-center">
                            <a href="/#reviews" target="_blank" rel="noreferrer">
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>View Live Reviews</span>
                            </a>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-4 p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-xs">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search customer, service, comment..."
                                    className="h-9 pl-9 text-sm"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(['all', 'approved', 'hidden'] as const).map((f) => (
                                    <Button
                                        key={f}
                                        size="sm"
                                        variant={filter === f ? 'default' : 'outline'}
                                        onClick={() => setFilter(f)}
                                        className="h-8 rounded-full px-3.5 text-xs font-semibold capitalize"
                                    >
                                        {f === 'all' ? `All (${reviews.length})` : f === 'approved' ? `Approved (${approvedCount})` : `Hidden (${reviews.length - approvedCount})`}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {filteredReviews.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No customer reviews found.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {filteredReviews.map((review) => (
                                    <div
                                        key={review.id}
                                        className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="min-w-0 space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-base font-bold text-foreground">{review.name}</span>
                                                <span className="text-xs text-muted-foreground">({review.role})</span>
                                                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                                                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                    {review.rating}/5
                                                </span>
                                                <Badge variant={review.isApproved ? 'default' : 'secondary'} className="text-[11px]">
                                                    {review.isApproved ? 'Visible' : 'Hidden'}
                                                </Badge>
                                                {review.createdAt && (
                                                    <span className="text-xs text-muted-foreground">• {review.createdAt}</span>
                                                )}
                                            </div>
                                            <p className="text-sm leading-relaxed text-muted-foreground">
                                                &ldquo;{review.comment}&rdquo;
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    router.patch(`/admin/reviews/${review.id}/toggle`, {}, {
                                                        preserveScroll: true,
                                                        onSuccess: () => toast.success(review.isApproved ? 'Review hidden.' : 'Review approved.'),
                                                    })
                                                }
                                                className="h-9 gap-1.5 px-3"
                                            >
                                                {review.isApproved ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{review.isApproved ? 'Hide' : 'Approve'}</span>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
                                                onClick={() => setDeleteTarget(review)}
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

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Customer Review</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete the review by <strong>{deleteTarget?.name}</strong>?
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
                                router.delete(`/admin/reviews/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        setDeleteTarget(null);
                                        toast.success('Review deleted.');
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
