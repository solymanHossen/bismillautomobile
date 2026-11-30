import { Button } from '@/components/ui/button';
import { WORKSHOP_SERVICES } from '@/data/services';
import { Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Car, MapPin, Wrench } from 'lucide-react';

interface HeroProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Hero({ onSelectBookingMode }: HeroProps) {
    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="hero" className="bg-background text-foreground relative w-full overflow-hidden font-sans">
            {/* Full-Bleed Split Hero Area starting flush below sticky header (0px gap) */}
            <div className="relative flex w-full flex-col items-center overflow-hidden lg:h-[500px] lg:flex-row xl:h-[540px]">
                {/* Desktop: Red Tapered Wedge + Full-View Mercedes Image */}
                <div className="absolute top-0 right-0 bottom-0 z-0 hidden h-full w-[62%] overflow-hidden lg:block xl:w-[64%]">
                    {/* Tapered Crimson Red Stripe: Wide (28px) at top, narrowing down to 2px at bottom to merge */}
                    <div
                        className="pointer-events-none absolute inset-0 z-10"
                        style={{
                            clipPath: 'polygon(14% 0, calc(14% + 28px) 0, 2px 100%, 0% 100%)',
                            backgroundColor: 'var(--primary)',
                        }}
                    />

                    {/* Full-view Mercedes Image, clipped strictly along the inner red edge */}
                    <div
                        className="h-full w-full overflow-hidden"
                        style={{
                            clipPath: 'polygon(calc(14% + 28px) 0, 100% 0, 100% 100%, 2px 100%)',
                        }}
                    >
                        <img
                            src="/images/hero-mercedes-luxury.jpg"
                            alt="Bismillah Automobile Luxury Servicing Center"
                            className="h-full w-full scale-100 object-cover object-right transition-transform duration-1000 hover:scale-105"
                        />
                    </div>
                </div>

                {/* Left Side Content Container aligned with site width */}
                <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-0">
                    <div className="max-w-xl space-y-5 text-left lg:max-w-[42%]">
                        {/* Eyebrow */}
                        <div className="flex items-center gap-2">
                            <div className="bg-primary h-4 w-1 shrink-0 rounded-full" />
                            <span className="text-foreground text-xs font-semibold tracking-widest uppercase">
                                BISMILLAH AUTOMOBILE & SERVICING CENTER
                            </span>
                        </div>

                        {/* Grand Display Headline */}
                        <div className="space-y-1">
                            <h1 className="text-foreground text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                                Expert care. <br />
                                <span className="text-primary">Every mile.</span>
                            </h1>
                        </div>

                        {/* Subtitle / Description */}
                        <p className="text-muted-foreground max-w-md text-sm leading-relaxed font-normal sm:text-base">
                            Professional vehicle servicing and car rental in Gazipur. Skilled technicians, computerized diagnostics and reliable care.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Button
                                size="lg"
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="bg-primary hover:bg-primary/90 text-primary-foreground flex h-11 cursor-pointer items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-sm transition-all hover:scale-105"
                            >
                                <Wrench className="h-4 w-4" />
                                <span>Book a service</span>
                                <ArrowRight className="ml-0.5 h-4 w-4" />
                            </Button>

                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('fleet');
                                }}
                                className="bg-background hover:bg-muted text-foreground border-border flex h-11 cursor-pointer items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-xs transition-all hover:scale-105"
                            >
                                <Car className="h-4 w-4" />
                                <span>Explore rental fleet</span>
                            </Button>
                        </div>

                        {/* Location Pin */}
                        <div className="text-foreground flex items-center gap-2 pt-1 text-sm font-semibold">
                            <MapPin className="text-primary fill-primary h-4 w-4 shrink-0" />
                            <span>Porabari Bazar, Gazipur</span>
                        </div>
                    </div>
                </div>

                {/* Mobile / Tablet Image: Displayed below text on small screens */}
                <div className="w-full px-4 pt-2 pb-4 sm:px-6 lg:hidden">
                    <div className="border-primary relative aspect-video w-full overflow-hidden rounded-2xl border-t-4 shadow-md">
                        <img
                            src="/images/hero-mercedes-luxury.jpg"
                            alt="Bismillah Automobile Luxury Servicing Center"
                            className="h-full w-full object-cover object-center"
                        />
                    </div>
                </div>
            </div>

            {/* Full-Width Modern Stylish 5-Pillar Strip (Directly below Hero, zero overlap) */}
            <div className="border-border bg-muted/30 w-full border-y">
                <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                        {WORKSHOP_SERVICES.map((item) => (
                            <Link
                                key={item.slug}
                                href={`/services/${item.slug}`}
                                className="group bg-card border-border hover:border-primary/40 flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-4"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="bg-primary/8 border-primary/15 group-hover:bg-primary/15 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border p-1.5 transition-colors duration-200 sm:h-12 sm:w-12">
                                        <img
                                            src={`/images/services/${item.slug}.png`}
                                            alt={item.title}
                                            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-110"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-foreground group-hover:text-primary truncate text-sm font-semibold transition-colors">
                                            {item.title}
                                        </div>
                                        <div className="text-muted-foreground truncate text-xs">{item.subtitle}</div>
                                    </div>
                                </div>
                                <ArrowUpRight className="text-muted-foreground/60 group-hover:text-primary hidden h-4 w-4 shrink-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block" />
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
