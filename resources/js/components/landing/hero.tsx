import { Link } from '@inertiajs/react';
import { Wrench, Car, ArrowRight, MapPin, Hammer, SprayCan, Cpu, Cog, Droplets, ShieldCheck, Sparkles, Gauge } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';

interface HeroProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
    services?: ServiceDetail[];
}

function ServiceIconBadge({ item }: { item: ServiceDetail }) {
    const [imgFailed, setImgFailed] = useState(false);
    const iconSrc = item.iconImage || `/images/services/${item.slug}.png`;

    const fallbackIcon = (() => {
        switch (item.iconName) {
            case 'hammer':
                return <Hammer className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'spray-can':
                return <SprayCan className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'cpu':
                return <Cpu className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'cog':
                return <Cog className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'droplets':
                return <Droplets className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'car':
                return <Car className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'shield-check':
                return <ShieldCheck className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'sparkles':
                return <Sparkles className="w-5 h-5 text-primary" strokeWidth={2} />;
            case 'gauge':
                return <Gauge className="w-5 h-5 text-primary" strokeWidth={2} />;
            default:
                return <Wrench className="w-5 h-5 text-primary" strokeWidth={2} />;
        }
    })();

    return (
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:bg-primary/15 p-2">
            {!imgFailed && iconSrc ? (
                <img
                    src={iconSrc}
                    alt={item.title}
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-200"
                />
            ) : (
                fallbackIcon
            )}
        </div>
    );
}

export function Hero({ onSelectBookingMode, services = WORKSHOP_SERVICES }: HeroProps) {
    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="hero" className="relative w-full bg-background text-foreground font-sans overflow-hidden">
            {/* Full-Width, Full-Background Responsive Hero */}
            <div className="relative w-full min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] flex items-center overflow-hidden">
                {/* Full-Bleed WebP Background Image */}
                <img
                    src="/images/hero-showroom-workshop.webp"
                    alt="Bismillah Automobile & Sky Net Rent A Car — Porabari Bazar, Gazipur"
                    className="absolute inset-0 w-full h-full object-cover object-right lg:object-center"
                />

                {/* Mobile & Tablet Clean White Readability Scrim */}
                <div
                    className="absolute inset-0 lg:hidden pointer-events-none"
                    style={{
                        background:
                            'linear-gradient(180deg, color-mix(in oklch, var(--background) 92%, transparent) 0%, color-mix(in oklch, var(--background) 85%, transparent) 55%, color-mix(in oklch, var(--background) 92%, transparent) 100%)'
                    }}
                />

                {/* Desktop & Large-Screen Clean White Left Scrim for Crisp Text Contrast */}
                <div
                    className="hidden lg:block absolute inset-0 pointer-events-none"
                    style={{
                        background:
                            'linear-gradient(90deg, var(--background) 0%, color-mix(in oklch, var(--background) 92%, transparent) 26%, color-mix(in oklch, var(--background) 55%, transparent) 42%, transparent 62%)'
                    }}
                />

                {/* Subtle Bottom White Blend */}
                <div
                    className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                    style={{
                        background: 'linear-gradient(to top, var(--background) 0%, transparent 100%)'
                    }}
                />

                {/* Foreground Content Container (Aligned with Header & Page Grid on all screen sizes) */}
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 lg:py-20">
                    <div className="max-w-xl space-y-5 text-left">
                        {/* Eyebrow */}
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full shrink-0" />
                            <span className="text-xs font-semibold uppercase tracking-widest text-foreground">
                                BISMILLAH AUTOMOBILE & SERVICING CENTER
                            </span>
                        </div>

                        {/* Grand Display Headline */}
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-foreground">
                            Expert care. <br />
                            <span className="text-primary">Every mile.</span>
                        </h1>

                        {/* Subtitle / Description with high readability contrast */}
                        <p className="text-sm sm:text-base text-foreground/80 font-medium max-w-md leading-relaxed">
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
                                className="rounded-full px-6 h-11 bg-background/95 hover:bg-muted text-foreground border-border font-semibold text-sm shadow-xs cursor-pointer transition-all hover:scale-105 flex items-center gap-2"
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
            </div>

            {/* Full-Width Modern Stylish 5-Pillar Strip (Aligned with max-w-7xl container) */}
            <div className="w-full bg-muted/40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
                    {/* Mobile & Tablet Touch Carousel (No Prev/Next buttons) */}
                    <div className="lg:hidden">
                        <Carousel opts={{ align: 'start', dragFree: true }} className="w-full">
                            <CarouselContent className="-ml-3 py-2">
                                {services.map((item) => (
                                    <CarouselItem
                                        key={item.slug}
                                        className="pl-3 basis-[76%] sm:basis-[44%] md:basis-[34%]"
                                    >
                                        <Link href={`/services/${item.slug}`} className="block group">
                                            <Card className="relative overflow-hidden flex flex-row items-center justify-between gap-2 p-3.5 rounded-2xl bg-card border-0 shadow-md hover:shadow-xl transition-all duration-300 text-left cursor-pointer">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <ServiceIconBadge item={item} />
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate">
                                                            {item.title}
                                                        </div>
                                                        <div className="text-[11px] text-muted-foreground whitespace-nowrap">
                                                            {item.subtitle}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm">
                                                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                                                </div>

                                                <div
                                                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-primary"
                                                    style={{
                                                        clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)'
                                                    }}
                                                />
                                            </Card>
                                        </Link>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                        </Carousel>
                    </div>

                    {/* Desktop 5-Column Grid */}
                    <div className="hidden lg:grid lg:grid-cols-5 gap-4">
                        {services.map((item) => (
                            <Link key={item.slug} href={`/services/${item.slug}`} className="block group">
                                <Card className="relative overflow-hidden flex flex-row items-center justify-between gap-2 p-3.5 rounded-2xl bg-card border-0 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left cursor-pointer">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <ServiceIconBadge item={item} />

                                        <div className="min-w-0">
                                            <div className="text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate">
                                                {item.title}
                                            </div>
                                            <div className="text-[11px] text-muted-foreground whitespace-nowrap">
                                                {item.subtitle}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
                                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                                    </div>

                                    {/* Bottom-center tapered primary accent bar */}
                                    <div
                                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-primary"
                                        style={{
                                            clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)'
                                        }}
                                    />
                                </Card>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
