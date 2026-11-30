import { Wrench, Car, ArrowRight, ArrowUpRight, MapPin, Hammer, SprayCan, Cpu, Cog, Droplets } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

    const pillars = [
        {
            title: 'Dent Repair',
            subtitle: 'Chassis & Body',
            serviceKey: 'Dent Repair',
            icon: <Hammer className="w-5 h-5" strokeWidth={2} />
        },
        {
            title: 'Paint',
            subtitle: 'Oven Bake Gloss',
            serviceKey: 'Oven Bake Paint',
            icon: <SprayCan className="w-5 h-5" strokeWidth={2} />
        },
        {
            title: 'Engine',
            subtitle: 'ECU & Overhaul',
            serviceKey: 'Engine Overhaul',
            icon: <Cpu className="w-5 h-5" strokeWidth={2} />
        },
        {
            title: 'Gearbox',
            subtitle: 'CVT & ATF Flush',
            serviceKey: 'Gearbox & ATF',
            icon: <Cog className="w-5 h-5" strokeWidth={2} />
        },
        {
            title: 'Car Wash',
            subtitle: 'Foam & Detailing',
            serviceKey: 'Hydraulic Wash',
            icon: <Droplets className="w-5 h-5" strokeWidth={2} />
        }
    ];

    return (
        <section id="hero" className="relative w-full bg-background text-foreground font-sans overflow-hidden">
            {/* Full-Bleed Split Hero Area starting flush below sticky header (0px gap) */}
            <div className="relative w-full lg:h-[500px] xl:h-[540px] flex flex-col lg:flex-row items-center overflow-hidden">
                {/* Desktop: Red Tapered Wedge + Full-View Mercedes Image */}
                <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-[62%] xl:w-[64%] h-full z-0 overflow-hidden">
                    {/* Tapered Crimson Red Stripe: Wide (28px) at top, narrowing down to 2px at bottom to merge */}
                    <div
                        className="absolute inset-0 z-10 pointer-events-none"
                        style={{
                            clipPath: 'polygon(14% 0, calc(14% + 28px) 0, 2px 100%, 0% 100%)',
                            backgroundColor: 'var(--primary)'
                        }}
                    />

                    {/* Full-view Mercedes Image, clipped strictly along the inner red edge */}
                    <div
                        className="w-full h-full overflow-hidden"
                        style={{
                            clipPath: 'polygon(calc(14% + 28px) 0, 100% 0, 100% 100%, 2px 100%)'
                        }}
                    >
                        <img
                            src="/images/hero-mercedes-luxury.jpg"
                            alt="Bismillah Automobile Luxury Servicing Center"
                            className="w-full h-full object-cover object-right scale-100 hover:scale-105 transition-transform duration-1000"
                        />
                    </div>
                </div>

                {/* Left Side Content Container aligned with site width */}
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 lg:py-0">
                    <div className="max-w-xl lg:max-w-[42%] space-y-5 text-left">
                        {/* Eyebrow */}
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full shrink-0" />
                            <span className="text-xs font-semibold uppercase tracking-widest text-foreground">
                                BISMILLAH AUTOMOBILE & SERVICING CENTER
                            </span>
                        </div>

                        {/* Grand Display Headline */}
                        <div className="space-y-1">
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-foreground">
                                Expert care. <br />
                                <span className="text-primary">Every mile.</span>
                            </h1>
                        </div>

                        {/* Subtitle / Description */}
                        <p className="text-sm sm:text-base text-muted-foreground font-normal max-w-md leading-relaxed">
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
                                className="rounded-full px-6 h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm shadow-sm cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
                            >
                                <Wrench className="w-4 h-4" />
                                <span>Book a service</span>
                                <ArrowRight className="w-4 h-4 ml-0.5" />
                            </Button>

                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('fleet');
                                }}
                                className="rounded-full px-6 h-11 bg-background hover:bg-muted text-foreground border-border font-semibold text-sm shadow-xs cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
                            >
                                <Car className="w-4 h-4" />
                                <span>Explore rental fleet</span>
                            </Button>
                        </div>

                        {/* Location Pin */}
                        <div className="flex items-center gap-2 text-foreground font-semibold text-sm pt-1">
                            <MapPin className="w-4 h-4 text-primary fill-primary shrink-0" />
                            <span>Porabari Bazar, Gazipur</span>
                        </div>
                    </div>
                </div>

                {/* Mobile / Tablet Image: Displayed below text on small screens */}
                <div className="lg:hidden w-full px-4 sm:px-6 pt-2 pb-4">
                    <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-md border-t-4 border-primary">
                        <img
                            src="/images/hero-mercedes-luxury.jpg"
                            alt="Bismillah Automobile Luxury Servicing Center"
                            className="w-full h-full object-cover object-center"
                        />
                    </div>
                </div>
            </div>

            {/* Full-Width Modern Stylish 5-Pillar Strip (Directly below Hero, zero overlap) */}
            <div className="w-full border-y border-border bg-muted/30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                        {pillars.map((item, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                    onSelectBookingMode('workshop', item.serviceKey);
                                    scrollTo('booking');
                                }}
                                className="group flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-card border border-border hover:border-primary/40 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center shrink-0 transition-colors duration-200">
                                        {item.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                                            {item.title}
                                        </div>
                                        <div className="text-xs text-muted-foreground truncate">
                                            {item.subtitle}
                                        </div>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 hidden sm:block" />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}