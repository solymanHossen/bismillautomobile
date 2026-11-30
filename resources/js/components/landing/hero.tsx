import { Wrench, Car, ArrowRight, MapPin, Hammer, SprayCan, Cpu, Cog, Droplets } from 'lucide-react';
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
            serviceKey: 'Dent Repair',
            icon: <Hammer className="w-8 h-8 sm:w-9 sm:h-9 text-primary" strokeWidth={1.8} />
        },
        {
            title: 'Paint',
            serviceKey: 'Oven Bake Paint',
            icon: <SprayCan className="w-8 h-8 sm:w-9 sm:h-9 text-primary" strokeWidth={1.8} />
        },
        {
            title: 'Engine',
            serviceKey: 'Engine Overhaul',
            icon: <Cpu className="w-8 h-8 sm:w-9 sm:h-9 text-primary" strokeWidth={1.8} />
        },
        {
            title: 'Gearbox',
            serviceKey: 'Gearbox & ATF',
            icon: <Cog className="w-8 h-8 sm:w-9 sm:h-9 text-primary" strokeWidth={1.8} />
        },
        {
            title: 'Car Wash',
            serviceKey: 'Hydraulic Wash',
            icon: <Droplets className="w-8 h-8 sm:w-9 sm:h-9 text-primary" strokeWidth={1.8} />
        }
    ];

    return (
        <section id="hero" className="relative w-full bg-background text-foreground font-sans overflow-hidden pb-8 sm:pb-12">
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
                            <div className="w-1.5 h-4 sm:h-5 bg-primary rounded-full shrink-0" />
                            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-foreground">
                                BISMILLAH AUTOMOBILE & SERVICING CENTER
                            </span>
                        </div>

                        {/* Grand Display Headline */}
                        <div className="space-y-1">
                            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.75rem] font-black tracking-tight leading-[1.02] text-foreground">
                                Expert care. <br />
                                <span className="text-primary">Every mile.</span>
                            </h1>
                        </div>

                        {/* Subtitle / Description */}
                        <p className="text-sm sm:text-base lg:text-lg text-muted-foreground font-normal max-w-md leading-relaxed">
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
                                className="rounded-full px-6 sm:px-7 h-11 sm:h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm shadow-sm cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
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
                                className="rounded-full px-6 sm:px-7 h-11 sm:h-12 bg-background hover:bg-muted text-foreground border-foreground/30 font-bold text-sm shadow-xs cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
                            >
                                <Car className="w-4 h-4" />
                                <span>Explore rental fleet</span>
                            </Button>
                        </div>

                        {/* Location Pin */}
                        <div className="flex items-center gap-2 text-foreground font-bold text-sm sm:text-base pt-1">
                            <MapPin className="w-5 h-5 text-primary fill-primary shrink-0" />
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

            {/* Floating Bottom Dock: 5 Pillars Card with Crisp Vector SVGs */}
            <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 -mt-2 lg:-mt-10 w-full">
                <div className="rounded-2xl sm:rounded-3xl bg-card border border-border shadow-xl p-3 sm:p-5 transition-all">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-border/70">
                        {pillars.map((item, idx) => (
                            <div
                                key={idx}
                                onClick={() => {
                                    onSelectBookingMode('workshop', item.serviceKey);
                                    scrollTo('booking');
                                }}
                                className="flex flex-col items-center justify-center p-3 sm:p-4 text-center cursor-pointer group hover:bg-muted/40 rounded-xl transition-all"
                            >
                                <div className="flex items-center justify-center transition-transform group-hover:scale-110 duration-200">
                                    {item.icon}
                                </div>
                                <span className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors mt-2">
                                    {item.title}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}