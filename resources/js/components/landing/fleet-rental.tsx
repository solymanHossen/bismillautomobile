import { Link } from '@inertiajs/react';
import { ArrowRight, Luggage, Phone, Snowflake, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';

interface FleetRentalProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function FleetRental({ onSelectBookingMode }: FleetRentalProps) {
    const fleet = [
        {
            id: 'private',
            category: 'Private Car',
            models: 'Toyota Allion, Premio, Corolla Axio',
            seats: '4 Seats',
            luggage: '3 Bags',
            ac: 'Ice-Cold AC',
            image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
            desc: 'Executive air-conditioned sedans with plush interiors for city commuting, corporate delegations, and airport drops.',
        },
        {
            id: 'noah',
            category: 'Noah Microbus',
            models: 'Toyota Noah, Voxy Deluxe 7-8 Seater',
            seats: '7–8 Seats',
            luggage: '5 Bags',
            ac: 'Dual AC',
            image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
            desc: 'Spacious multi-purpose microbus with dual central AC and captain reclining seats for family vacations.',
        },
        {
            id: 'hiace',
            category: 'HiAce Van',
            models: 'Toyota HiAce Super GL / Commuter',
            seats: '11–14 Seats',
            luggage: 'High Cargo',
            ac: 'Dual AC',
            image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80',
            desc: 'Heavy-duty commercial commuter van built for factory groups, corporate shuttles, and long-distance tours.',
        },
    ];

    const handleSelect = (category: string) => {
        onSelectBookingMode('rental', category);
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="fleet" className="text-foreground border-border/70 relative overflow-hidden border-b py-16 font-sans sm:py-24">
            {/* Soft Overall Primary-Tinted Premium Gradient Background */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 4.5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 12% 20%, color-mix(in oklch, var(--primary) 7%, transparent) 0%, transparent 45%), radial-gradient(circle at 90% 80%, color-mix(in oklch, var(--primary) 5.5%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                {/* Minimal World-Class Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-1.5 text-left">
                        <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                            Sky Net Rent A Car
                        </span>
                        <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                            3 Rental Fleet Categories
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            Chauffeur-driven vehicles inspected in-house before every departure.
                        </p>
                    </div>

                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-muted-foreground hover:text-foreground h-9 self-start rounded-full px-3.5 text-xs font-semibold sm:self-auto"
                    >
                        <Link href="/rent-car" className="gap-1.5">
                            Explore Full Fleet
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                </div>

                {/* 3-Column Minimal Fleet Cards */}
                <div className="grid grid-cols-1 gap-5 text-left md:grid-cols-3">
                    {fleet.map((item) => (
                        <Card
                            key={item.id}
                            className="border-border/50 bg-card/95 hover:border-primary/30 group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] shadow-[0_2px_12px_-4px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.03] backdrop-blur-xl transition-all duration-300 hover:shadow-[0_18px_38px_-14px_rgba(0,0,0,0.12)] dark:ring-white/[0.06]"
                        >
                            <div>
                                {/* Studio Image Showcase */}
                                <div className="bg-muted/40 relative aspect-[16/10] overflow-hidden">
                                    <img
                                        src={item.image}
                                        alt={item.category}
                                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/5 opacity-60 transition-opacity duration-500 group-hover:opacity-80" />

                                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                                        <Badge className="bg-background/90 text-foreground border-border/50 hover:bg-background/95 border px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wide shadow-2xs backdrop-blur-md">
                                            {item.category}
                                        </Badge>
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-50/90 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-2xs backdrop-blur-md dark:bg-emerald-950/75 dark:text-emerald-400">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                            Ready Dispatch
                                        </span>
                                    </div>
                                </div>

                                <CardHeader className="space-y-1.5 p-5 pb-2.5">
                                    <span className="text-muted-foreground/80 text-[10.5px] font-semibold tracking-wider uppercase">
                                        Chauffeur Included
                                    </span>
                                    <h3 className="text-foreground group-hover:text-primary line-clamp-1 text-[17px] leading-snug font-bold tracking-tight transition-colors">
                                        {item.models}
                                    </h3>
                                </CardHeader>

                                <CardContent className="space-y-4 px-5 pb-5">
                                    <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                                        {item.desc}
                                    </p>

                                    {/* Clean Compact Spec Pills */}
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="bg-muted/60 text-foreground/85 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium">
                                            <Users className="text-primary h-3.5 w-3.5" />
                                            {item.seats}
                                        </span>
                                        <span className="bg-muted/60 text-foreground/85 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium">
                                            <Luggage className="text-primary h-3.5 w-3.5" />
                                            {item.luggage}
                                        </span>
                                        <span className="bg-muted/60 text-foreground/85 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium">
                                            <Snowflake className="text-primary h-3.5 w-3.5" />
                                            {item.ac}
                                        </span>
                                    </div>
                                </CardContent>
                            </div>

                            <CardFooter className="border-border/40 bg-muted/[0.18] flex items-center justify-between gap-3 border-t px-5 py-3.5">
                                <a
                                    href="tel:+8801946949100"
                                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
                                >
                                    <Phone className="text-primary h-3.5 w-3.5" />
                                    <span className="font-mono font-semibold">01946-949100</span>
                                </a>

                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleSelect(item.category)}
                                    className="bg-background text-foreground ring-border/70 hover:bg-primary hover:text-primary-foreground hover:ring-primary h-8 cursor-pointer rounded-full px-4 text-xs font-semibold shadow-2xs ring-1 transition-all duration-200"
                                >
                                    <span>Book {item.category}</span>
                                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
