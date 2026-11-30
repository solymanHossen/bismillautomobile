import { Wrench, Car, ArrowRight, MapPin } from 'lucide-react';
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
            icon: '/images/icon-dent-repair.png'
        },
        {
            title: 'Paint',
            serviceKey: 'Oven Bake Paint',
            icon: '/images/icon-paint.png'
        },
        {
            title: 'Engine',
            serviceKey: 'Engine Overhaul',
            icon: '/images/icon-engine.png'
        },
        {
            title: 'Gearbox',
            serviceKey: 'Gearbox & ATF',
            icon: '/images/icon-gearbox.png'
        },
        {
            title: 'Car Wash',
            serviceKey: 'Hydraulic Wash',
            icon: '/images/icon-car-wash.png'
        }
    ];

    return (
        <section id="hero" className="relative w-full bg-background text-foreground font-sans overflow-hidden pt-20 sm:pt-24 pb-8 sm:pb-12">
            {/* Full-Bleed Edge-to-Edge Hero Body (NO boxed card wrapper) */}
            <div className="relative w-full min-h-[520px] sm:min-h-[580px] lg:min-h-[620px] flex items-center">
                
                {/* Desktop: Red Diagonal Stripe + Luxury Mercedes Image */}
                <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-[58%] h-full z-0 overflow-hidden">
                    {/* Parallel Crimson Red Diagonal Stripe */}
                    <div
                        className="absolute inset-0 z-10 pointer-events-none"
                        style={{
                            clipPath: 'polygon(22% 0, calc(22% + 18px) 0, 18px 100%, 0% 100%)',
                            backgroundColor: 'var(--primary)'
                        }}
                    />

                    {/* Mercedes Image, clipped strictly along the inner red edge */}
                    <div
                        className="w-full h-full overflow-hidden"
                        style={{
                            clipPath: 'polygon(calc(22% + 18px) 0, 100% 0, 100% 100%, 18px 100%)'
                        }}
                    >
                        <img
                            src="/images/hero-mercedes-luxury.jpg"
                            alt="Bismillah Automobile Luxury Servicing Center"
                            className="w-full h-full object-cover object-[26%_center] scale-100 hover:scale-105 transition-transform duration-1000"
                        />
                    </div>
                </div>

                {/* Left Side Content Container aligned with site width */}
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 lg:py-16">
                    <div className="max-w-xl lg:max-w-lg xl:max-w-xl space-y-6 text-left">
                        {/* Eyebrow */}
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-4 sm:h-5 bg-primary rounded-full shrink-0" />
                            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-foreground">
                                BISMILLAH AUTOMOBILE & SERVICING CENTER
                            </span>
                        </div>

                        {/* Grand Display Headline */}
                        <div className="space-y-1">
                            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[4.75rem] xl:text-[5.25rem] font-black tracking-tight leading-[1.01] text-foreground">
                                Expert care. <br />
                                <span className="text-primary">Every mile.</span>
                            </h1>
                        </div>

                        {/* Subtitle / Description */}
                        <p className="text-base sm:text-lg text-muted-foreground font-normal max-w-md leading-relaxed">
                            Professional vehicle servicing and car rental in Gazipur. Skilled technicians, computerized diagnostics and reliable care.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
                            <Button
                                size="lg"
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="rounded-full px-7 h-12 sm:h-13 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm sm:text-base shadow-sm cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
                            >
                                <Wrench className="w-4 h-4" />
                                <span>Book a service</span>
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>

                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('fleet');
                                }}
                                className="rounded-full px-7 h-12 sm:h-13 bg-background hover:bg-muted text-foreground border-foreground/30 font-bold text-sm sm:text-base shadow-xs cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
                            >
                                <Car className="w-4 h-4" />
                                <span>Explore rental fleet</span>
                            </Button>
                        </div>

                        {/* Location Pin */}
                        <div className="flex items-center gap-2 text-foreground font-bold text-sm sm:text-base pt-2">
                            <MapPin className="w-5 h-5 text-primary fill-primary shrink-0" />
                            <span>Porabari Bazar, Gazipur</span>
                        </div>
                    </div>
                </div>

                {/* Mobile / Tablet Image: Shown below text on small screens with clean rounded corners */}
                <div className="lg:hidden w-full px-4 sm:px-6 pt-4 pb-2">
                    <div className="relative w-full h-[280px] sm:h-[380px] rounded-2xl overflow-hidden shadow-md border-t-4 border-primary">
                        <img
                            src="/images/hero-mercedes-luxury.jpg"
                            alt="Bismillah Automobile Luxury Servicing Center"
                            className="w-full h-full object-cover object-center"
                        />
                    </div>
                </div>
            </div>

            {/* Floating Bottom Dock: 5 Pillars Card matching the design */}
            <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 mt-6 sm:mt-10 w-full">
                <div className="rounded-2xl sm:rounded-3xl bg-card border border-border shadow-xl p-4 sm:p-5 transition-all">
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
                                <div className="w-12 h-12 flex items-center justify-center transition-transform group-hover:scale-110 duration-200">
                                    <img
                                        src={item.icon}
                                        alt={item.title}
                                        className="max-w-full max-h-full object-contain"
                                    />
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