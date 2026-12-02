import { Quote, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export interface ReviewItem {
    name: string;
    role: string;
    rating: number;
    comment: string;
}

interface CustomerReviewsProps {
    reviews?: ReviewItem[];
}

export function CustomerReviews({ reviews = [] }: CustomerReviewsProps) {
    if (reviews.length === 0) return null;

    const avgRating = (reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length).toFixed(1);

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

                    <div className="bg-card/95 inline-flex items-center gap-2.5 self-start rounded-full px-4 py-2 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.08)] backdrop-blur-md sm:self-auto">
                        <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            ))}
                        </div>
                        <span className="text-foreground font-mono text-xs font-extrabold">{avgRating} / 5.0</span>
                    </div>
                </div>

                {/* 3-Column Borderless Shadow-Driven Review Cards */}
                <div className="grid grid-cols-1 gap-6 text-left md:grid-cols-3">
                    {reviews.map((review, idx) => {
                        const initials = review.name
                            .split(' ')
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((w) => w[0]?.toUpperCase() ?? '')
                            .join('');

                        return (
                            <Card
                                key={idx}
                                className="bg-card/95 group flex h-full flex-col justify-between rounded-3xl border-0 p-6 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08),0_2px_10px_-3px_rgba(0,0,0,0.04)] backdrop-blur-xl transition-all duration-500 hover:shadow-[0_26px_56px_-14px_rgba(0,0,0,0.14),0_8px_20px_-6px_rgba(0,0,0,0.06)]"
                            >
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
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
