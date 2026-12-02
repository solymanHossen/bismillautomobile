import { MessageSquarePlus, Quote, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { router } from '@inertiajs/react';

export interface ReviewItem {
    id?: number;
    name: string;
    role: string;
    rating: number;
    comment: string;
}

interface CustomerReviewsProps {
    reviews?: ReviewItem[];
}

export function CustomerReviews({ reviews = [] }: CustomerReviewsProps) {
    const [carouselApi, setCarouselApi] = useState<CarouselApi>();
    const [isPaused, setIsPaused] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [customerName, setCustomerName] = useState('');
    const [serviceOrItem, setServiceOrItem] = useState('');
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!carouselApi || isPaused || reviewOpen || reviews.length <= 1) {
            return;
        }

        const timer = window.setInterval(() => {
            if (carouselApi.canScrollNext()) {
                carouselApi.scrollNext();
            } else {
                carouselApi.scrollTo(0);
            }
        }, 3800);

        return () => window.clearInterval(timer);
    }, [carouselApi, isPaused, reviewOpen, reviews.length]);

    if (reviews.length === 0) return null;

    const avgRating = (reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length).toFixed(1);

    const submitReview = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/reviews',
            {
                customer_name: customerName,
                service_or_item: serviceOrItem,
                rating,
                comment,
                reference_type: 'general',
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setReviewOpen(false);
                    setCustomerName('');
                    setServiceOrItem('');
                    setRating(5);
                    setComment('');
                    toast.success('Thank you! Your review has been submitted for admin approval.');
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
        <section id="reviews" className="text-foreground border-border/70 relative overflow-hidden border-b py-16 font-sans sm:py-24">
            {/* Soft Overall Primary-Tinted Premium Gradient Background */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 3.5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 14% 25%, color-mix(in oklch, var(--primary) 6%, transparent) 0%, transparent 45%), radial-gradient(circle at 86% 80%, color-mix(in oklch, var(--primary) 5%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                {/* Minimal World-Class Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-1.5 text-left">
                        <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                            Client Feedback
                        </span>
                        <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                            Trusted by Drivers Across Gazipur
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            Real experiences from workshop servicing, spare parts, and Sky Net Rent A Car clients.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                        <div className="bg-card/95 inline-flex items-center gap-2.5 rounded-full px-4 py-2 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.08)] backdrop-blur-md">
                            <div className="flex items-center gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                ))}
                            </div>
                            <span className="text-foreground font-mono text-xs font-extrabold">{avgRating} / 5.0</span>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setReviewOpen(true)}
                            className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold shadow-xs"
                        >
                            <MessageSquarePlus className="h-3.5 w-3.5" />
                            <span>Write a Review</span>
                        </Button>
                    </div>
                </div>

                {/* Full-Width Aligned Autoplay Review Carousel */}
                <div
                    className="relative"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    <Carousel
                        setApi={setCarouselApi}
                        opts={{
                            align: 'start',
                            loop: true,
                        }}
                        className="w-full"
                    >
                        <CarouselContent className="-ml-5 items-stretch py-3">
                            {reviews.map((review, idx) => {
                                const initials = review.name
                                    .split(' ')
                                    .filter(Boolean)
                                    .slice(0, 2)
                                    .map((w) => w[0]?.toUpperCase() ?? '')
                                    .join('');

                                return (
                                    <CarouselItem
                                        key={review.id ?? idx}
                                        className="flex basis-full pl-5 text-left md:basis-1/2 lg:basis-1/3"
                                    >
                                        <Card className="bg-card/95 border-border/65 group flex h-full w-full flex-col justify-between rounded-2xl border p-6 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.08)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-[0_20px_42px_-14px_color-mix(in_oklch,var(--primary)_18%,transparent),0_8px_18px_-8px_rgba(0,0,0,0.08)]">
                                            <CardContent className="flex h-full flex-col justify-between space-y-5 p-0">
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-1">
                                                            {Array.from({ length: 5 }).map((_, starIdx) => (
                                                                <Star
                                                                    key={starIdx}
                                                                    className={`h-4 w-4 ${
                                                                        starIdx < (review.rating || 5)
                                                                            ? 'fill-amber-400 text-amber-400'
                                                                            : 'text-muted-foreground/30'
                                                                    }`}
                                                                />
                                                            ))}
                                                        </div>
                                                        <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-xl">
                                                            <Quote className="h-4 w-4" />
                                                        </div>
                                                    </div>

                                                    <p className="text-foreground/90 text-[14px] leading-relaxed">
                                                        &ldquo;{review.comment}&rdquo;
                                                    </p>
                                                </div>

                                                <div className="bg-muted/40 flex items-center gap-3 rounded-2xl p-3 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
                                                    <div className="bg-primary/15 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold">
                                                        {initials || 'BA'}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-bold text-foreground">{review.name}</p>
                                                        <p className="truncate text-xs text-muted-foreground">{review.role}</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </CarouselItem>
                                );
                            })}
                        </CarouselContent>
                        <CarouselPrevious className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground -left-4 hidden cursor-pointer shadow-md xl:-left-5 sm:flex" />
                        <CarouselNext className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground -right-4 hidden cursor-pointer shadow-md xl:-right-5 sm:flex" />
                    </Carousel>
                </div>
            </div>

            <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Share Your Experience</DialogTitle>
                        <DialogDescription>
                            Rate our workshop service, spare parts, or Sky Net Rent A Car trip.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitReview} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Your Rating</Label>
                            <div className="flex items-center gap-1.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() => setRating(n)}
                                        className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110"
                                    >
                                        <Star
                                            className={`h-6 w-6 ${
                                                n <= rating
                                                    ? 'fill-amber-400 text-amber-400'
                                                    : 'text-muted-foreground/30'
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="public-review-name">Your Name</Label>
                            <Input
                                id="public-review-name"
                                required
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="e.g. Md. Tanvir Hasan"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="public-review-service">Service / Vehicle / Product Used</Label>
                            <Input
                                id="public-review-service"
                                required
                                value={serviceOrItem}
                                onChange={(e) => setServiceOrItem(e.target.value)}
                                placeholder="e.g. Dent & Paint — Toyota Premio"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="public-review-comment">Your Review</Label>
                            <textarea
                                id="public-review-comment"
                                rows={3}
                                required
                                minLength={5}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Tell us about your experience..."
                                className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setReviewOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Submitting...' : 'Submit Review'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </section>
    );
}
