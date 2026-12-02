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

function ServicePillarCard({ item, hoverLift = false }: { item: ServiceDetail; hoverLift?: boolean }) {
    return (
        <Link href={`/services/${item.slug}`} className="block group">
            <Card
                className={`relative overflow-hidden flex flex-row items-center justify-between gap-2 p-3.5 rounded-2xl bg-card border-0 shadow-md hover:shadow-xl transition-all duration-300 text-left cursor-pointer ${
                    hoverLift ? 'hover:-translate-y-1' : ''
                }`}
            >
                <div className="flex items-center gap-2.5 min-w-0">
                    <ServiceIconBadge item={item} />

                    <div className="min-w-0">
                        <div className="text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate">
                            {item.title}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                            {item.subtitle}
                        </div>
                    </div>
                </div>

                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                </div>

                <div
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-primary"
                    style={{
                        clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)',
                    }}
                />
            </Card>
        </Link>
    );
}

export function Hero({ onSelectBookingMode: _onSelectBookingMode, services = WORKSHOP_SERVICES }: HeroProps) {
    return (
        <section
            id="hero"
            className="relative w-full text-foreground font-sans overflow-hidden"
            style={{
                background:
                    'linear-gradient(135deg, color-mix(in oklch, var(--primary) 5.5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4.5%, var(--background)) 100%)',
            }}
        >
            {/* Hybrid Cinematic Hero: Full-Bleed on Desktop, Clean Showcase Card on Mobile/Tablet */}
            <div className="relative w-full lg:min-h-[650px] flex items-center overflow-hidden">
                {/* Subtle Ambient Primary-Tinted Silk Glow */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background:
                            'radial-gradient(circle at 12% 18%, color-mix(in oklch, var(--primary) 8%, transparent) 0%, transparent 48%), radial-gradient(circle at 38% 85%, color-mix(in oklch, var(--primary) 5%, transparent) 0%, transparent 45%)',
                    }}
                />

                {/* Desktop Full-Bleed WebP Background Image */}
                <img
                    src="/images/hero-showroom-workshop.webp"
                    alt="Bismillah Automobile & Sky Net Rent A Car — Porabari Bazar, Gazipur"
                    className="hidden lg:block absolute inset-0 w-full h-full object-cover object-right"
                />

                {/* Desktop Silky Primary-Tinted Left-to-Right Fade */}
                <div
                    className="hidden lg:block absolute inset-0 pointer-events-none"
                    style={{
                        background:
                            'linear-gradient(90deg, color-mix(in oklch, var(--primary) 4.5%, var(--background)) 0%, color-mix(in oklch, var(--primary) 2.5%, var(--background)) 22%, color-mix(in oklch, var(--background) 90%, transparent) 36%, color-mix(in oklch, var(--background) 42%, transparent) 52%, transparent 68%)',
                    }}
                />

                {/* Subtle Bottom Blend into 5-Pillar Strip */}
                <div
                    className="hidden lg:block absolute inset-x-0 bottom-0 h-20 pointer-events-none"
                    style={{
                        background:
                            'linear-gradient(to top, color-mix(in oklch, var(--primary) 2.5%, var(--background)) 0%, transparent 100%)',
                    }}
                />

                {/* Foreground Content Container */}
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 sm:py-14 lg:py-20">
                    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                        <div className="lg:col-span-6 max-w-xl space-y-5 text-left">
                            {/* Eyebrow */}
                            <div className="flex items-center gap-2.5">
                                <div className="w-1 h-4 bg-primary rounded-full shrink-0" />
                                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-foreground/90">
                                    BISMILLAH AUTOMOBILE &amp; SERVICING CENTER
                                </span>
                            </div>

                            {/* Grand Display Headline */}
                            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black tracking-tight leading-[1.05] text-foreground">
                                Expert care. <br />
                                <span className="text-primary">Every mile.</span>
                            </h1>

                            {/* Subtitle / Description */}
                            <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-md leading-relaxed">
                                Professional vehicle servicing and reliable car rental in Gazipur. Skilled technicians, computerized diagnostics and trusted care for every journey.
                            </p>

                            {/* Action Buttons (Elevated Pill Style from Both References) */}
                            <div className="flex flex-wrap items-center gap-3.5 pt-1">
                                <Button
                                    size="lg"
                                    asChild
                                    className="rounded-full px-7 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm shadow-[0_12px_28px_-6px_color-mix(in_oklch,var(--primary)_45%,transparent)] cursor-pointer transition-all hover:-translate-y-0.5 flex items-center gap-2.5"
                                >
                                    <Link href="/services">
                                        <Wrench className="w-4 h-4" />
                                        <span>Book a service</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </Button>

                                <Button
                                    size="lg"
                                    variant="outline"
                                    asChild
                                    className="rounded-full px-7 h-12 bg-card/95 hover:bg-card text-foreground border-border/60 font-bold text-sm shadow-md hover:shadow-lg cursor-pointer transition-all hover:-translate-y-0.5 flex items-center gap-2.5"
                                >
                                    <Link href="/rent-car">
                                        <Car className="w-4 h-4 text-primary" />
                                        <span>Explore Rent Car</span>
                                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                    </Link>
                                </Button>
                            </div>

                            {/* Location Pin */}
                            <div className="flex items-center gap-2 text-foreground/90 font-semibold text-sm pt-1">
                                <MapPin className="w-4 h-4 text-primary fill-primary shrink-0" />
                                <span>Porabari Bazar, Gazipur</span>
                            </div>
                        </div>

                        {/* Mobile & Tablet Rounded Showcase Card (Matches Image 1 Framing) */}
                        <div className="lg:hidden">
                            <div className="relative overflow-hidden rounded-3xl shadow-xl aspect-[16/10] bg-muted">
                                <img
                                    src="/images/hero-showroom-workshop.webp"
                                    alt="Bismillah Automobile & Sky Net Rent A Car — Porabari Bazar, Gazipur"
                                    className="w-full h-full object-cover object-center"
                                />
                            </div>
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
                                        <ServicePillarCard item={item} />
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                        </Carousel>
                    </div>

                    {/* Desktop: 5-Column Grid when <= 5 services, Carousel when > 5 services */}
                    <div className="hidden lg:block">
                        {services.length > 5 ? (
                            <Carousel opts={{ align: 'start', dragFree: true }} className="w-full">
                                <CarouselContent className="-ml-4 py-2">
                                    {services.map((item) => (
                                        <CarouselItem key={item.slug} className="pl-4 basis-1/5">
                                            <ServicePillarCard item={item} hoverLift />
                                        </CarouselItem>
                                    ))}
                                </CarouselContent>
                            </Carousel>
                        ) : (
                            <div className="grid grid-cols-5 gap-4">
                                {services.map((item) => (
                                    <ServicePillarCard key={item.slug} item={item} hoverLift />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
