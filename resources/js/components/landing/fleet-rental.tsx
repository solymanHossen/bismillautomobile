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

                {/* 3-Column Borderless Shadow-Driven Premium Fleet Cards */}
                <div className="grid grid-cols-1 gap-7 text-left md:grid-cols-3">
                    {fleet.map((item) => (
                        <Card
                            key={item.id}
                            className="bg-card/95 group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border-0 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08),0_2px_10px_-3px_rgba(0,0,0,0.04)] backdrop-blur-xl transition-all duration-500 hover:shadow-[0_26px_56px_-14px_rgba(0,0,0,0.14),0_8px_20px_-6px_rgba(0,0,0,0.06)]"
                        >
                            <Link
                                href={`/rent-car?category=${encodeURIComponent(item.category)}`}
                                className="block cursor-pointer"
                            >
                                {/* Studio Image Showcase */}
                                <div className="bg-muted/40 relative aspect-[16/10] overflow-hidden">
                                    <img
                                        src={item.image}
                                        alt={item.category}
                                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10 opacity-65 transition-opacity duration-500 group-hover:opacity-80" />

                                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                                        <Badge className="bg-background/90 text-foreground hover:bg-background/95 border-0 px-3 py-1 text-[11px] font-semibold tracking-wide shadow-md backdrop-blur-md">
                                            {item.category}
                                        </Badge>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50/95 px-3 py-1 text-[11px] font-semibold text-emerald-700 shadow-md backdrop-blur-md dark:bg-emerald-950/85 dark:text-emerald-400">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                            Ready Dispatch
                                        </span>
                                    </div>
                                </div>

                                <CardHeader className="space-y-1.5 p-5 pb-3 sm:p-6 sm:pb-3">
                                    <span className="text-primary/90 text-xs font-semibold tracking-wider uppercase">
                                        Chauffeur Included
                                    </span>
                                    <h3 className="text-foreground group-hover:text-primary line-clamp-1 text-lg leading-snug font-extrabold tracking-tight transition-colors sm:text-[19px]">
                                        {item.models}
                                    </h3>
                                </CardHeader>

                                <CardContent className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
                                    <p className="text-muted-foreground line-clamp-2 text-[13.5px] leading-relaxed sm:text-sm">
                                        {item.desc}
                                    </p>

                                    {/* Borderless Soft-Shadow Spec Tiles */}
                                    <div className="grid grid-cols-3 gap-2.5 text-center">
                                        <div className="bg-muted/45 flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
                                            <Users className="text-primary h-4 w-4" />
                                            <span className="text-foreground text-xs font-semibold">{item.seats}</span>
                                        </div>
                                        <div className="bg-muted/45 flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
                                            <Luggage className="text-primary h-4 w-4" />
                                            <span className="text-foreground text-xs font-semibold">{item.luggage}</span>
                                        </div>
                                        <div className="bg-muted/45 flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
                                            <Snowflake className="text-primary h-4 w-4" />
                                            <span className="text-foreground text-xs font-semibold">{item.ac}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Link>

                            <CardFooter className="bg-muted/[0.22] flex items-center justify-between gap-3 px-5 py-4 sm:px-6">
                                <a
                                    href="tel:+8801946949100"
                                    className="group/phone flex flex-col text-left transition-colors"
                                >
                                    <span className="text-muted-foreground text-[10.5px] font-medium tracking-wider uppercase">
                                        Hotline
                                    </span>
                                    <span className="text-foreground group-hover/phone:text-primary inline-flex items-center gap-1.5 font-mono text-sm font-bold transition-colors">
                                        <Phone className="text-primary h-3.5 w-3.5" />
                                        01946-949100
                                    </span>
                                </a>

                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleSelect(item.category)}
                                    className="bg-background text-foreground hover:bg-primary hover:text-primary-foreground h-9.5 cursor-pointer rounded-full border-0 px-4.5 text-[13px] font-semibold shadow-[0_4px_14px_-4px_rgba(0,0,0,0.12)] transition-all duration-300 hover:shadow-[0_10px_24px_-6px_color-mix(in_oklch,var(--primary)_40%,transparent)]"
                                >
                                    <span>Book {item.category}</span>
                                    <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
