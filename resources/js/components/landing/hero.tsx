import { ServiceIcon } from '@/components/service-icon';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { Car, ChevronRight, MapPin, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface HeroContent {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    locationLabel: string;
    image: string;
    imageAlt: string;
    badge1Title: string;
    badge1Subtitle: string;
    badge2Title: string;
    badge2Subtitle: string;
    servicesHeading: string;
}

export const DEFAULT_HERO_CONTENT: HeroContent = {
    eyebrow: 'Automotive care, Gazipur',
    titleLine1: 'Expert care.',
    titleHighlight: 'Every mile.',
    description: 'From everyday servicing to your next journey. Vehicle care, auto parts and car rentals in Porabari Bazar, Gazipur.',
    primaryCtaLabel: 'Book a service',
    secondaryCtaLabel: 'Explore rentals',
    locationLabel: 'Porabari Bazar, Gazipur',
    image: '/images/hero-car-care-v3-960.webp',
    imageAlt: 'Technician washing a crimson sedan at a bright modern workshop, with a service bay, parts shelves and passenger van in the background',
    badge1Title: 'Workshop & servicing',
    badge1Subtitle: 'Care for your vehicle',
    badge2Title: 'Sky Net Rent A Car',
    badge2Subtitle: 'A ride for your journey',
    servicesHeading: 'What can we help with?',
};

interface HeroProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
    services?: ServiceDetail[];
    hero?: Partial<HeroContent>;
}

function formatServiceSubtitle(subtitle: string): string {
    return subtitle.trim().replace(/,(\S)/g, ', $1');
}

function HeroServiceCard({ item }: { item: ServiceDetail }) {
    const formattedSubtitle = formatServiceSubtitle(item.subtitle);

    return (
        <Link
            href={`/services/${item.slug}`}
            className="group bg-card hover:bg-primary/[0.03] focus-visible:ring-ring flex h-full min-h-[88px] w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl border-0 p-3.5 shadow-xs transition-all duration-200 outline-none hover:shadow-sm focus-visible:ring-2 focus-visible:ring-offset-2 xl:p-4"
        >
            <span className="bg-primary/7 text-primary group-hover:bg-primary/12 flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors xl:size-12">
                <ServiceIcon service={item} />
            </span>
            <div className="min-w-0 flex-1 overflow-hidden">
                <p
                    title={item.title}
                    className="text-foreground group-hover:text-primary line-clamp-1 text-[14.5px] leading-5 font-extrabold tracking-tight transition-colors xl:text-[15px]"
                >
                    {item.title}
                </p>
                <p
                    title={formattedSubtitle}
                    className="text-muted-foreground mt-0.5 line-clamp-2 text-[12.5px] leading-[1.35] [overflow-wrap:anywhere] xl:text-[13px]"
                >
                    {formattedSubtitle}
                </p>
            </div>
            <ChevronRight
                className="text-muted-foreground/45 group-hover:text-primary size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
            />
        </Link>
    );
}

function getHeroGridColumnsClass(count: number): string {
    if (count === 1) return 'grid-cols-1 max-w-md';
    if (count === 2) return 'grid-cols-1 sm:grid-cols-2';
    if (count === 4) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
}

export function Hero({ onSelectBookingMode, services = WORKSHOP_SERVICES, hero }: HeroProps) {
    const content = {
        ...DEFAULT_HERO_CONTENT,
        ...Object.fromEntries(Object.entries(hero ?? {}).filter(([, value]) => typeof value === 'string' && value.trim() !== '')),
    } as HeroContent;

    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [content.image]);

    const resolvedImage = imageFailed ? DEFAULT_HERO_CONTENT.image : content.image;
    const isDefaultHeroImage = resolvedImage === DEFAULT_HERO_CONTENT.image;

    return (
        <section
            id="hero"
            aria-labelledby="hero-heading"
            className="automobile-hero from-card via-background to-background relative isolate bg-linear-to-b"
        >
            <div className="mx-auto max-w-7xl px-4 pt-8 pb-8 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8 lg:pt-14 lg:pb-12">
                <div className="grid min-w-0 items-center gap-8 sm:gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 xl:gap-14">
                    <div className="min-w-0 lg:py-5">
                        <p className="text-primary mb-4 flex items-center gap-2 text-sm font-extrabold tracking-[0.08em] uppercase sm:mb-6">
                            {content.eyebrow}
                        </p>
                        <h1
                            id="hero-heading"
                            className="text-foreground text-[clamp(2.75rem,7.5vw,5rem)] leading-[1.02] font-black tracking-[-0.055em] text-balance"
                        >
                            {content.titleLine1}
                            <br />
                            <span className="text-primary">{content.titleHighlight}</span>
                        </h1>
                        <p className="text-muted-foreground mt-5 max-w-[29rem] text-base leading-7 sm:mt-6 sm:text-lg sm:leading-8">
                            {content.description}
                        </p>
                        <div className="mt-6 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:mt-8 sm:flex sm:flex-wrap">
                            <Button
                                type="button"
                                size="lg"
                                onClick={() => onSelectBookingMode('workshop')}
                                className="h-12 gap-2.5 rounded-xl px-5 text-base font-bold shadow-sm sm:h-13 sm:px-6"
                            >
                                <Wrench className="size-4" aria-hidden="true" />
                                {content.primaryCtaLabel}
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                asChild
                                className="bg-muted/75 text-foreground hover:bg-muted h-12 gap-2.5 rounded-xl border-0 px-5 text-base font-bold shadow-none transition-colors duration-200 sm:h-13 sm:px-6"
                            >
                                <Link href="/rent-car">
                                    <Car className="text-primary size-4" aria-hidden="true" />
                                    {content.secondaryCtaLabel}
                                </Link>
                            </Button>
                        </div>
                        <a
                            href="#contact"
                            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-4 sm:mt-5"
                        >
                            <MapPin className="text-primary size-4 shrink-0" aria-hidden="true" />
                            {content.locationLabel}
                        </a>
                    </div>
                    <figure className="relative isolate min-w-0 overflow-hidden rounded-3xl border-0 bg-[#171b23] text-white shadow-[0_18px_48px_-24px_rgba(15,23,42,0.22)] sm:rounded-[2rem]">
                        <div className="relative aspect-[4/3]">
                            <img
                                src={resolvedImage}
                                srcSet={
                                    isDefaultHeroImage
                                        ? '/images/hero-car-care-v3-640.webp 640w, /images/hero-car-care-v3-960.webp 960w, /images/hero-car-care-v3-1536.webp 1536w'
                                        : undefined
                                }
                                sizes={
                                    isDefaultHeroImage
                                        ? '(min-width: 1280px) 610px, (min-width: 1024px) 50vw, (min-width: 640px) calc(100vw - 3rem), calc(100vw - 2rem)'
                                        : undefined
                                }
                                alt={content.imageAlt}
                                width={1536}
                                height={1024}
                                fetchPriority="high"
                                decoding="async"
                                onError={() => {
                                    if (!imageFailed && resolvedImage !== DEFAULT_HERO_CONTENT.image) {
                                        setImageFailed(true);
                                    }
                                }}
                                className="absolute inset-0 size-full object-cover object-[60%_center]"
                            />
                            <div
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-linear-to-t from-[#11151c]/95 via-[#11151c]/40 to-transparent"
                                aria-hidden="true"
                            />
                        </div>
                        <figcaption className="absolute inset-x-0 bottom-0 z-10 grid grid-cols-2 gap-4 px-4 pt-8 pb-5 sm:gap-6 sm:px-6 sm:pb-6">
                            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                                <Wrench className="mt-0.5 size-4 shrink-0 text-white/75 sm:size-5" aria-hidden="true" />
                                <div className="min-w-0">
                                    <p className="text-sm leading-5 font-bold sm:text-base">{content.badge1Title}</p>
                                    <p className="mt-1 hidden text-sm text-white/75 sm:block">{content.badge1Subtitle}</p>
                                </div>
                            </div>
                            <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                                <Car className="mt-0.5 size-4 shrink-0 text-white/75 sm:size-5" aria-hidden="true" />
                                <div className="min-w-0">
                                    <p className="text-sm leading-5 font-bold sm:text-base">{content.badge2Title}</p>
                                    <p className="mt-1 hidden text-sm text-white/75 sm:block">{content.badge2Subtitle}</p>
                                </div>
                            </div>
                        </figcaption>
                    </figure>
                </div>
            </div>
            {services.length > 0 && (
                <div className="bg-muted/35">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
                        {services.length > 4 ? (
                            <Carousel opts={{ align: 'start', containScroll: 'trimSnaps' }} className="w-full">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
                                    <h2 id="hero-services-heading" className="text-foreground text-lg font-extrabold tracking-tight sm:text-xl">
                                        {content.servicesHeading}
                                    </h2>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1.5">
                                            <CarouselPrevious className="static size-9 translate-y-0 rounded-full" />
                                            <CarouselNext className="static size-9 translate-y-0 rounded-full" />
                                        </div>
                                        <Link
                                            href="/services"
                                            className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md text-sm font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2"
                                        >
                                            View all services ({services.length})
                                        </Link>
                                    </div>
                                </div>
                                <CarouselContent className="-ml-3.5 items-stretch py-1">
                                    {services.map((item) => (
                                        <CarouselItem key={item.slug} className="basis-[86%] pl-3.5 sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                                            <HeroServiceCard item={item} />
                                        </CarouselItem>
                                    ))}
                                </CarouselContent>
                            </Carousel>
                        ) : (
                            <>
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
                                    <h2 id="hero-services-heading" className="text-foreground text-lg font-extrabold tracking-tight sm:text-xl">
                                        {content.servicesHeading}
                                    </h2>
                                    <Link
                                        href="/services"
                                        className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md text-sm font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2"
                                    >
                                        View all services
                                    </Link>
                                </div>
                                <ul
                                    aria-labelledby="hero-services-heading"
                                    className={cn('grid items-stretch gap-3.5', getHeroGridColumnsClass(services.length))}
                                >
                                    {services.map((item) => (
                                        <li key={item.slug} className="min-w-0">
                                            <HeroServiceCard item={item} />
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}
