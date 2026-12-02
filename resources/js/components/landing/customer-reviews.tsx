import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { router } from '@inertiajs/react';
import { MessageSquarePlus, Quote, Star } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { toast } from 'sonner';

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
    const [reducedMotion, setReducedMotion] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [customerName, setCustomerName] = useState('');
    const [serviceOrItem, setServiceOrItem] = useState('');
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const reviewButtonRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);
    const handleCarouselKey = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            if (event.key === 'ArrowLeft') carouselApi?.scrollPrev(reducedMotion);
            else carouselApi?.scrollNext(reducedMotion);
        }
    };
    const avgRating = reviews.length ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1) : null;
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
        <section
            id="reviews"
            aria-labelledby="reviews-heading"
            className="bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-14 font-sans sm:py-20"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
                style={{
                    background:
                        'radial-gradient(ellipse at 0% 0%, color-mix(in oklch, var(--primary) 3.5%, transparent), transparent 60%), linear-gradient(180deg, transparent, color-mix(in oklch, var(--muted) 50%, transparent))',
                }}
            />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-7 flex flex-col justify-between gap-5 sm:mb-9 lg:flex-row lg:items-end lg:gap-8">
                    <div className="max-w-xl">
                        <p className="text-primary mb-2 text-sm font-extrabold tracking-[0.14em] uppercase">Client feedback</p>
                        <h2 id="reviews-heading" className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                            Trusted by drivers across Gazipur
                        </h2>
                        <p className="text-muted-foreground mt-3 text-base leading-7">
                            Experiences from our workshop, spare parts and car rental customers.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        {avgRating && (
                            <div className="bg-card flex min-h-12 items-center gap-3 rounded-2xl px-4 py-2.5 shadow-xs">
                                <Star className="size-5 fill-amber-500 text-amber-500" aria-hidden="true" />
                                <div>
                                    <p className="text-base font-extrabold tabular-nums">
                                        {avgRating}
                                        <span className="text-muted-foreground font-medium"> / 5</span>
                                    </p>
                                    <p className="text-muted-foreground text-xs">
                                        {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                                    </p>
                                </div>
                            </div>
                        )}
                        <Button
                            ref={reviewButtonRef}
                            type="button"
                            onClick={() => setReviewOpen(true)}
                            className="h-12 gap-2 rounded-xl px-5 text-sm font-bold shadow-none"
                        >
                            <MessageSquarePlus className="size-4" aria-hidden="true" />
                            Write a review
                        </Button>
                    </div>
                </div>
                {reviews.length > 0 ? (
                    <Carousel
                        setApi={setCarouselApi}
                        opts={{ align: 'start', loop: false, containScroll: 'trimSnaps', duration: reducedMotion ? 0 : 25 }}
                        tabIndex={0}
                        aria-label="Customer reviews"
                        aria-describedby="reviews-instructions"
                        onKeyDownCapture={handleCarouselKey}
                        className="focus-visible:ring-ring rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
                    >
                        <p id="reviews-instructions" className="sr-only">
                            Swipe to browse reviews. With the carousel focused, use left and right arrow keys. Reviews stay still until you navigate.
                        </p>
                        <CarouselContent className="-my-3 -ml-5 items-stretch py-3">
                            {reviews.map((review, index) => {
                                const initials =
                                    review.name
                                        .trim()
                                        .split(/\s+/)
                                        .slice(0, 2)
                                        .map((word) => word[0]?.toUpperCase())
                                        .join('') || 'BA';
                                return (
                                    <CarouselItem
                                        key={review.id ?? index}
                                        aria-label={`${index + 1} of ${reviews.length}`}
                                        className="flex basis-[92%] pl-5 text-left md:basis-1/2 xl:basis-1/3"
                                    >
                                        <figure className="bg-card flex h-full w-full min-w-0 flex-col rounded-3xl border-0 p-5 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] sm:p-6">
                                            <div className="mb-5 flex items-center justify-between gap-3">
                                                <div role="img" aria-label={`${review.rating} out of 5 stars`} className="flex gap-1">
                                                    {Array.from({ length: 5 }, (_, i) => (
                                                        <Star
                                                            key={i}
                                                            aria-hidden="true"
                                                            className={`size-4 ${i < review.rating ? 'fill-amber-500 text-amber-500' : 'text-muted-foreground/35'}`}
                                                        />
                                                    ))}
                                                </div>
                                                <span
                                                    className="bg-primary/7 text-primary flex size-10 items-center justify-center rounded-xl"
                                                    aria-hidden="true"
                                                >
                                                    <Quote className="size-5" />
                                                </span>
                                            </div>
                                            <blockquote className="mb-6 text-base leading-7 break-words">{review.comment}</blockquote>
                                            <figcaption className="mt-auto flex items-start gap-3">
                                                <span
                                                    className="bg-primary/7 text-primary flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                                                    aria-hidden="true"
                                                >
                                                    {initials}
                                                </span>
                                                <div className="min-w-0 pt-0.5">
                                                    <p className="text-sm leading-6 font-extrabold break-words">{review.name}</p>
                                                    <p className="text-muted-foreground text-sm leading-6 break-words">{review.role}</p>
                                                </div>
                                            </figcaption>
                                        </figure>
                                    </CarouselItem>
                                );
                            })}
                        </CarouselContent>
                        <div className="mt-5 flex justify-end gap-2">
                            <CarouselPrevious
                                aria-label="Previous reviews"
                                className="text-foreground hover:bg-primary hover:text-primary-foreground bg-card static size-11 translate-y-0 rounded-full border-0 shadow-xs transition-colors motion-reduce:transition-none"
                            />
                            <CarouselNext
                                aria-label="Next reviews"
                                className="text-foreground hover:bg-primary hover:text-primary-foreground bg-card static size-11 translate-y-0 rounded-full border-0 shadow-xs transition-colors motion-reduce:transition-none"
                            />
                        </div>
                    </Carousel>
                ) : (
                    <div className="bg-card rounded-3xl p-6 sm:p-8">
                        <h3 className="text-xl font-extrabold">Be the first to share your experience</h3>
                        <p className="text-muted-foreground mt-2 text-base leading-7">
                            Used our workshop, parts or rental service? Tell us how it went.
                        </p>
                    </div>
                )}
            </div>
            <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
                <DialogContent
                    className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        reviewButtonRef.current?.focus();
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>Share Your Experience</DialogTitle>
                        <DialogDescription>Rate our workshop service, spare parts, or Sky Net Rent A Car trip.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitReview} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label id="public-review-rating-label">Your Rating</Label>
                            <div role="group" aria-labelledby="public-review-rating-label" className="flex flex-wrap items-center gap-1">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() => setRating(n)}
                                        aria-label={`Rate ${n} out of 5`}
                                        aria-pressed={rating === n}
                                        className="focus-visible:ring-ring hover:bg-muted flex size-11 items-center justify-center rounded-xl outline-none focus-visible:ring-2"
                                    >
                                        <Star
                                            aria-hidden="true"
                                            className={`h-6 w-6 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`}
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
                                className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-base shadow-xs outline-none focus-visible:ring-[3px]"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" className="min-h-11" onClick={() => setReviewOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" className="min-h-11" disabled={submitting}>
                                {submitting ? 'Submitting...' : 'Submit Review'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </section>
    );
}
