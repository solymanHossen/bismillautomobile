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
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="none">
                    <path
                        d="M11 29L14 21C15 18.5 17.5 17 20 17H33C35.5 17 38 18.5 39 21L42 29V35C42 36.1 41.1 37 40 37H37C35.9 37 35 36.1 35 35V34H18V35C18 36.1 17.1 37 16 37H13C11.9 37 11 36.1 11 35V29Z"
                        fill="currentColor"
                    />
                    <path d="M16 22L18 19H35L37 22H16Z" fill="var(--card)" />
                    <circle cx="16.5" cy="28" r="2" fill="var(--card)" />
                    <circle cx="36.5" cy="28" r="2" fill="var(--card)" />
                    <path d="M9 14L13 17M6 20H11M9 26L12 23" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
            )
        },
        {
            title: 'Paint',
            serviceKey: 'Oven Bake Paint',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="none">
                    <rect x="13" y="10" width="9" height="10" rx="2" fill="currentColor" />
                    <path d="M16 20H29V25H23L20 38H15L18 25H16V20Z" fill="currentColor" />
                    <circle cx="34" cy="21" r="1.5" fill="currentColor" />
                    <circle cx="39" cy="19" r="1.5" fill="currentColor" />
                    <circle cx="38" cy="23" r="1.5" fill="currentColor" />
                    <circle cx="42" cy="21" r="1.5" fill="currentColor" />
                    <circle cx="41" cy="26" r="1.5" fill="currentColor" />
                </svg>
            )
        },
        {
            title: 'Engine',
            serviceKey: 'Engine Overhaul',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="none">
                    <path
                        d="M14 19H18V15H28V19H33L36 22V32L33 35H16L13 32V22L14 19Z"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                    />
                    <path d="M8 22V30M8 26H13M36 24H41M41 21V29" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                    <rect x="19" y="23" width="11" height="7" rx="1.5" fill="currentColor" />
                </svg>
            )
        },
        {
            title: 'Gearbox',
            serviceKey: 'Gearbox & ATF',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="none">
                    <circle cx="20" cy="28" r="8" stroke="currentColor" strokeWidth="3" />
                    <circle cx="20" cy="28" r="3" fill="currentColor" />
                    <path
                        d="M20 17V14M20 42V39M9 28H12M28 28H31M12.5 20.5L14.5 22.5M25.5 33.5L27.5 35.5M12.5 35.5L14.5 33.5M25.5 22.5L27.5 20.5"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                    />
                    <circle cx="34" cy="17" r="5" stroke="currentColor" strokeWidth="2.5" />
                    <circle cx="34" cy="17" r="2" fill="currentColor" />
                    <path
                        d="M34 9V11M34 23V25M26 17H28M40 17H42"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    />
                </svg>
            )
        },
        {
            title: 'Car Wash',
            serviceKey: 'Hydraulic Wash',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="none">
                    <path
                        d="M11 29L14 22C15 20 17 19 20 19H28C31 19 33 20 34 22L37 29V35C37 36.1 36.1 37 35 37H33C31.9 37 31 36.1 31 35V34H17V35C17 36.1 16.1 37 15 37H13C11.9 37 11 36.1 11 35V29Z"
                        fill="currentColor"
                    />
                    <circle cx="16" cy="28" r="2" fill="var(--card)" />
                    <circle cx="32" cy="28" r="2" fill="var(--card)" />
                    <circle cx="18" cy="13" r="2.5" stroke="currentColor" strokeWidth="2" />
                    <circle cx="25" cy="11" r="3" stroke="currentColor" strokeWidth="2" />
                    <circle cx="31" cy="14" r="2" stroke="currentColor" strokeWidth="2" />
                </svg>
            )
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