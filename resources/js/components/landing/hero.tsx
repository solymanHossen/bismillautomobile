import { Button } from '@/components/ui/button';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { Link } from '@inertiajs/react';
import { Car, Cog, Cpu, Droplets, Gauge, Hammer, MapPin, ShieldCheck, Sparkles, SprayCan, Wrench, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

interface HeroProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
    services?: ServiceDetail[];
}

const SERVICE_ICONS: Record<string, LucideIcon> = {
    hammer: Hammer,
    'spray-can': SprayCan,
    cpu: Cpu,
    cog: Cog,
    droplets: Droplets,
    car: Car,
    'shield-check': ShieldCheck,
    sparkles: Sparkles,
    gauge: Gauge,
};

function ServiceIcon({ item }: { item: ServiceDetail }) {
    const [imageFailed, setImageFailed] = useState(false);
    const Icon = SERVICE_ICONS[item.iconName] ?? Wrench;

    return (
        <span className="bg-primary/7 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
            {imageFailed ? (
                <Icon className="size-5" strokeWidth={1.75} />
            ) : (
                <img
                    src={item.iconImage || `/images/services/${item.slug}.png`}
                    alt=""
                    width={28}
                    height={28}
                    loading="lazy"
                    decoding="async"
                    onError={() => setImageFailed(true)}
                    className="size-7 object-contain"
                />
            )}
        </span>
    );
}

export function Hero({ onSelectBookingMode, services = WORKSHOP_SERVICES }: HeroProps) {
    return (
        <section id="hero" aria-labelledby="hero-heading" className="automobile-hero bg-background relative isolate">
            <div className="mx-auto max-w-7xl px-4 pt-8 pb-8 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8 lg:pt-14 lg:pb-12">
                <div className="grid min-w-0 items-center gap-8 sm:gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 xl:gap-14">
                    <div className="min-w-0 lg:py-5">
                        <p className="text-primary mb-4 flex items-center gap-2 text-sm font-extrabold tracking-[0.08em] uppercase sm:mb-6">
                            <span className="bg-primary h-px w-6 shrink-0" aria-hidden="true" />
                            Automotive care, Gazipur
                        </p>
                        <h1
                            id="hero-heading"
                            className="text-foreground text-[clamp(2.75rem,7.5vw,5rem)] leading-[1.02] font-black tracking-[-0.055em] text-balance"
                        >
                            Expert care.
                            <br />
                            <span className="text-primary">Every mile.</span>
                        </h1>
                        <p className="text-muted-foreground mt-5 max-w-[29rem] text-base leading-7 sm:mt-6 sm:text-lg sm:leading-8">
                            From everyday servicing to your next journey. Vehicle care, auto parts and car rentals in Porabari Bazar, Gazipur.
                        </p>
                        <div className="mt-6 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:mt-8 sm:flex sm:flex-wrap">
                            <Button
                                type="button"
                                size="lg"
                                onClick={() => onSelectBookingMode('workshop')}
                                className="h-12 gap-2.5 rounded-xl px-5 text-base font-bold shadow-sm sm:h-13 sm:px-6"
                            >
                                <Wrench className="size-4" aria-hidden="true" />
                                Book a service
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                asChild
                                className="border-border bg-card text-foreground hover:bg-muted h-12 gap-2.5 rounded-xl px-5 text-base font-bold shadow-none sm:h-13 sm:px-6"
                            >
                                <Link href="/rent-car">
                                    <Car className="text-primary size-4" aria-hidden="true" />
                                    Explore rentals
                                </Link>
                            </Button>
                        </div>
                        <a
                            href="#contact"
                            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-4 sm:mt-5"
                        >
                            <MapPin className="text-primary size-4 shrink-0" aria-hidden="true" />
                            Porabari Bazar, Gazipur
                        </a>
                    </div>
                    <figure className="relative min-w-0 overflow-hidden rounded-[1.5rem] border border-black/5 bg-[#171b23] text-white sm:rounded-[2rem]">
                        <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[5/4]">
                            <img
                                src="/images/hero-showroom-workshop.webp"
                                alt="Automotive workshop scene with a sedan and passenger vehicles outside a service bay"
                                width={1024}
                                height={576}
                                fetchPriority="high"
                                decoding="async"
                                className="absolute inset-0 size-full object-cover object-[68%_center]"
                            />
                            <div
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-[#171b23]/30 to-transparent"
                                aria-hidden="true"
                            />
                        </div>
                        <figcaption className="grid grid-cols-2 divide-x divide-white/15 px-4 py-4 sm:px-6 sm:py-5">
                            <div className="flex min-w-0 items-start gap-2.5 pr-3 sm:gap-3 sm:pr-5">
                                <Wrench className="mt-0.5 size-5 shrink-0 text-white/65" aria-hidden="true" />
                                <div className="min-w-0">
                                    <p className="text-sm leading-5 font-bold sm:text-base">Workshop &amp; servicing</p>
                                    <p className="mt-1 hidden text-sm text-white/65 sm:block">Care for your vehicle</p>
                                </div>
                            </div>
                            <div className="flex min-w-0 items-start gap-2.5 pl-3 sm:gap-3 sm:pl-5">
                                <Car className="mt-0.5 size-5 shrink-0 text-white/65" aria-hidden="true" />
                                <div className="min-w-0">
                                    <p className="text-sm leading-5 font-bold sm:text-base">Sky Net Rent A Car</p>
                                    <p className="mt-1 hidden text-sm text-white/65 sm:block">A ride for your journey</p>
                                </div>
                            </div>
                        </figcaption>
                    </figure>
                </div>
            </div>
            {services.length > 0 && (
                <div className="border-border/75 bg-muted/35 border-y">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
                            <h2 id="hero-services-heading" className="text-foreground text-lg font-extrabold tracking-tight sm:text-xl">
                                What can we help with?
                            </h2>
                            <Link
                                href="/services"
                                className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md text-sm font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2"
                            >
                                View all services
                            </Link>
                        </div>
                        <p id="hero-services-hint" className="text-muted-foreground mb-3 text-sm lg:hidden">
                            Swipe or use your keyboard to explore services.
                        </p>
                        <ul
                            aria-labelledby="hero-services-heading"
                            aria-describedby="hero-services-hint"
                            tabIndex={0}
                            className="automobile-services focus-visible:ring-ring grid snap-x snap-mandatory auto-cols-[min(82%,17rem)] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain rounded-xl pt-1 pb-3 outline-none focus-visible:ring-2 lg:grid-flow-row lg:grid-cols-[repeat(auto-fit,minmax(190px,1fr))] lg:overflow-visible lg:pb-0"
                        >
                            {services.map((item) => (
                                <li key={item.slug} className="min-w-0 snap-start">
                                    <Link
                                        href={`/services/${item.slug}`}
                                        className="group border-border/75 bg-card hover:border-primary/40 focus-visible:ring-ring flex h-full min-h-24 items-center gap-3 rounded-xl border p-4 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                                    >
                                        <ServiceIcon item={item} />
                                        <div className="min-w-0">
                                            <p className="text-foreground group-hover:text-primary text-base leading-6 font-extrabold break-words transition-colors">
                                                {item.title}
                                            </p>
                                            <p className="text-muted-foreground mt-0.5 text-sm leading-5 break-words">{item.subtitle}</p>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </section>
    );
}
