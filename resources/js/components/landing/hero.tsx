import { Wrench, Phone, Car, ArrowRight, MapPin } from 'lucide-react';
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
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="currentColor">
                    <path d="M12 28C13 22 17 18 24 16L34 16C41 18 45 22 46 28L47 32C47 34 45 35 43 35H15C13 35 11 34 11 32L12 28Z" fill="currentColor" />
                    <path d="M18 20L22 17H36L40 20Z" fill="var(--background)" />
                    <circle cx="18" cy="35" r="3.5" fill="var(--background)" stroke="currentColor" strokeWidth="2" />
                    <circle cx="40" cy="35" r="3.5" fill="var(--background)" stroke="currentColor" strokeWidth="2" />
                    <path d="M7 16L10 13M6 21H1M10 26L7 28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="8" cy="8" r="1.5" fill="currentColor" />
                    <path d="M3 11L7 12L6 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
            )
        },
        {
            title: 'Paint',
            serviceKey: 'Oven Bake Paint',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="currentColor">
                    <path d="M14 16H22V24C22 26 20 28 18 28C16 28 14 26 14 24V16Z" fill="currentColor" />
                    <rect x="16" y="10" width="4" height="6" fill="currentColor" />
                    <path d="M22 22H30L34 26L31 38H27L29 27L22 25V22Z" fill="currentColor" />
                    <circle cx="36" cy="20" r="1.5" fill="currentColor" />
                    <circle cx="40" cy="22" r="1.5" fill="currentColor" />
                    <circle cx="38" cy="26" r="1.5" fill="currentColor" />
                    <circle cx="43" cy="25" r="1.5" fill="currentColor" />
                    <circle cx="41" cy="29" r="1.5" fill="currentColor" />
                </svg>
            )
        },
        {
            title: 'Engine',
            serviceKey: 'Engine Overhaul',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="currentColor">
                    <path d="M12 18H16V14H24V18H34V22H38V28H34V36H16V32H10V22H12V18Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
                    <rect x="18" y="22" width="12" height="10" rx="2" fill="currentColor" />
                    <circle cx="6" cy="25" r="2" fill="currentColor" />
                    <rect x="40" y="24" width="4" height="3" rx="1" fill="currentColor" />
                </svg>
            )
        },
        {
            title: 'Gearbox',
            serviceKey: 'Gearbox & ATF',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="currentColor">
                    <circle cx="21" cy="27" r="10" fill="none" stroke="currentColor" strokeWidth="3" />
                    <circle cx="21" cy="27" r="4" fill="currentColor" />
                    <path d="M21 13V17M21 37V41M7 27H11M31 27H35M11 17L14 20M28 34L31 37M11 37L14 34M28 20L31 17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="33" cy="17" r="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    <circle cx="33" cy="17" r="2" fill="currentColor" />
                    <path d="M33 8V11M33 23V26M24 17H27M39 17H42" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
            )
        },
        {
            title: 'Car Wash',
            serviceKey: 'Hydraulic Wash',
            icon: (
                <svg viewBox="0 0 48 48" className="w-10 h-10 text-primary" fill="currentColor">
                    <path d="M14 30C15 25 18 21 24 19L32 19C38 21 41 25 42 30L43 33C43 35 41 36 39 36H17C15 36 13 35 13 33L14 30Z" fill="currentColor" />
                    <circle cx="19" cy="36" r="3" fill="var(--background)" stroke="currentColor" strokeWidth="2" />
                    <circle cx="37" cy="36" r="3" fill="var(--background)" stroke="currentColor" strokeWidth="2" />
                    <circle cx="22" cy="13" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
                    <circle cx="28" cy="11" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
                    <circle cx="34" cy="14" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
                    <circle cx="17" cy="17" r="2" fill="none" stroke="currentColor" strokeWidth="2" />
                    <circle cx="39" cy="18" r="2" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
            )
        }
    ];

    return (
        <section id="hero" className="relative w-full bg-background text-foreground font-sans overflow-hidden pt-20 sm:pt-24 pb-8 sm:pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 2-Column Responsive Split matching the exact mockup */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center min-h-[500px] lg:min-h-[560px]">
                    {/* Left Column Content */}
                    <div className="lg:col-span-6 space-y-6 text-left py-4 sm:py-8 z-10">
                        {/* Eyebrow */}
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-4 sm:h-5 bg-primary rounded-full" />
                            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-foreground font-sans">
                                BISMILLAH AUTOMOBILE & SERVICING CENTER
                            </span>
                        </div>

                        {/* Grand Display Headline */}
                        <div className="space-y-1">
                            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[4.75rem] font-black tracking-tight leading-[0.98] text-foreground">
                                Expert care. <br />
                                <span className="text-primary">Every mile.</span>
                            </h1>
                        </div>

                        {/* Description */}
                        <p className="text-base sm:text-lg text-muted-foreground font-normal max-w-md leading-relaxed">
                            Professional vehicle servicing and car rental in Gazipur. Skilled technicians, computerized diagnostics and reliable care.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                            <Button
                                size="lg"
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="rounded-full px-7 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm sm:text-base shadow-sm cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
                            >
                                <Wrench className="w-4 h-4" />
                                <span>Book a service</span>
                                <ArrowRight className="w-4 h-4" />
                            </Button>

                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('fleet');
                                }}
                                className="rounded-full px-7 h-12 bg-background hover:bg-muted text-foreground border-foreground/30 font-bold text-sm sm:text-base shadow-xs cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
                            >
                                <Car className="w-4 h-4" />
                                <span>Explore rental fleet</span>
                            </Button>
                        </div>

                        {/* Location Pin */}
                        <div className="flex items-center gap-2 text-foreground font-bold text-sm sm:text-base pt-2">
                            <MapPin className="w-5 h-5 text-primary fill-primary" />
                            <span>Porabari Bazar, Gazipur</span>
                        </div>
                    </div>

                    {/* Right Column Workshop Image & Diagonal Wedge */}
                    <div className="lg:col-span-6 relative w-full h-full min-h-[320px] sm:min-h-[420px] lg:min-h-[500px] flex items-center justify-center overflow-hidden rounded-3xl lg:rounded-none">
                        {/* Red Diagonal Accent Stripe / Wedge matching the exact mockup */}
                        <div
                            className="hidden lg:block absolute inset-0 z-10 pointer-events-none"
                            style={{
                                background: 'linear-gradient(108deg, var(--background) 0%, var(--background) 12%, var(--primary) 12%, var(--primary) 15%, transparent 15%, transparent 100%)'
                            }}
                        />

                        {/* Authentic High-Res Workshop Photography with Car */}
                        <div className="relative w-full h-full rounded-2xl lg:rounded-3xl overflow-hidden shadow-md">
                            <img
                                src="/images/hero-car-workshop.jpg"
                                alt="Expert Car Care at Bismillah Automobile"
                                className="w-full h-full object-cover object-center scale-100"
                            />
                        </div>
                    </div>
                </div>

                {/* Floating Bottom Card: 5 Pillars Dock matching the exact mockup */}
                <div className="mt-6 sm:mt-10 max-w-6xl mx-auto rounded-3xl bg-card border border-border shadow-xl p-4 sm:p-6 transition-all">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-border/70">
                        {pillars.map((item, idx) => (
                            <div
                                key={idx}
                                onClick={() => {
                                    onSelectBookingMode('workshop', item.serviceKey);
                                    scrollTo('booking');
                                }}
                                className="flex flex-col items-center justify-center p-3 sm:p-4 text-center cursor-pointer group hover:bg-muted/40 rounded-2xl transition-all"
                            >
                                <div className="transition-transform group-hover:scale-110 duration-200">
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