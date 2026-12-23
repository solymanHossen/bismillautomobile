import { ServiceIcon } from '@/components/service-icon';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { cn } from '@/lib/utils';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { Link } from '@inertiajs/react';
import { ArrowRight, Car, ChevronLeft, ChevronRight, MapPin, Wrench } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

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
    products?: AutoProduct[];
    rentCars?: RentalVehicle[];
    hero?: Partial<HeroContent>;
}

interface HeroSlideItem {
    id: string;
    badge: string;
    title: string;
    subtitle: string;
    image: string;
    fallbackImage: string;
    imageAlt: string;
    ctaLabel: string;
    href?: string;
    bookingMode?: 'workshop' | 'rental';
}

function formatServiceSubtitle(subtitle: string): string {
    return subtitle.trim().replace(/,(\S)/g, ', $1');
}

function HeroSlideImage({
    src,
    fallbackSrc,
    alt,
    priority,
}: {
    src: string;
    fallbackSrc: string;
    alt: string;
    priority?: boolean;
}) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    const resolvedSrc = failed || !src ? fallbackSrc : src;

    return (
        <img
            src={resolvedSrc}
            alt={alt}
            width={1280}
            height={720}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            onError={() => {
                if (!failed && resolvedSrc !== fallbackSrc) {
                    setFailed(true);
                }
            }}
            className="absolute inset-0 size-full object-cover object-center"
        />
    );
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

function HeroServiceMobileCard({ item }: { item: ServiceDetail }) {
    const formattedSubtitle = formatServiceSubtitle(item.subtitle);

    return (
        <Link
            href={`/services/${item.slug}`}
            className="group bg-card hover:bg-primary/[0.03] focus-visible:ring-ring flex h-full w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border-0 p-3 shadow-xs transition-all duration-200 outline-none hover:shadow-sm focus-visible:ring-2 focus-visible:ring-offset-2"
        >
            <div className="flex items-start justify-between gap-2">
                <span className="bg-primary/7 text-primary group-hover:bg-primary/12 flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors">
                    <ServiceIcon service={item} />
                </span>
                <ChevronRight
                    className="text-muted-foreground/45 group-hover:text-primary mt-0.5 size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                />
            </div>
            <div className="mt-2.5 min-w-0">
                <p
                    title={item.title}
                    className="text-foreground group-hover:text-primary line-clamp-1 text-[13.5px] leading-5 font-extrabold tracking-tight transition-colors"
                >
                    {item.title}
                </p>
                <p title={formattedSubtitle} className="text-muted-foreground mt-0.5 line-clamp-1 text-[11.5px] leading-4">
                    {formattedSubtitle}
                </p>
            </div>
        </Link>
    );
}

function getHeroGridColumnsClass(count: number): string {
    if (count === 1) return 'grid-cols-1 max-w-md';
    if (count === 2) return 'grid-cols-1 sm:grid-cols-2';
    if (count === 4) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
}

export function Hero({ onSelectBookingMode, services = WORKSHOP_SERVICES, products, rentCars, hero }: HeroProps) {
    const content = {
        ...DEFAULT_HERO_CONTENT,
        ...Object.fromEntries(Object.entries(hero ?? {}).filter(([, value]) => typeof value === 'string' && value.trim() !== '')),
    } as HeroContent;

    const [imageFailed, setImageFailed] = useState(false);
    const [sliderApi, setSliderApi] = useState<CarouselApi>();
    const [activeSlide, setActiveSlide] = useState(0);
    const [sliderPaused, setSliderPaused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [content.image]);

    useEffect(() => {
        const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
        const viewportMedia = window.matchMedia('(max-width: 1023px)');

        const update = () => {
            setReducedMotion(motionMedia.matches);
            setIsMobileOrTablet(viewportMedia.matches);
        };

        update();
        motionMedia.addEventListener('change', update);
        viewportMedia.addEventListener('change', update);

        return () => {
            motionMedia.removeEventListener('change', update);
            viewportMedia.removeEventListener('change', update);
        };
    }, []);

    const resolvedImage = imageFailed ? DEFAULT_HERO_CONTENT.image : content.image;
    const isDefaultHeroImage = resolvedImage === DEFAULT_HERO_CONTENT.image;

    const heroSlides = useMemo<HeroSlideItem[]>(() => {
        const partSource = (products ?? AUTO_PRODUCTS).filter((product) => (product.itemType ?? 'part') === 'part');
        const featuredPart = partSource.find((p) => Boolean(p.image)) ?? AUTO_PRODUCTS[0];
        const paintOrMainService =
            services.find((s) => s.slug === 'paint' && s.heroImage) ??
            services.find((s) => Boolean(s.heroImage)) ??
            WORKSHOP_SERVICES[1];
        const washService =
            services.find((s) => s.slug === 'car-wash' && s.heroImage) ??
            services.find((s) => s.slug === 'engine' && s.heroImage) ??
            WORKSHOP_SERVICES[4];
        const featuredRentCar =
            rentCars?.find((c) => Boolean(c.image) && c.image.startsWith('/images/')) ??
            rentCars?.find((c) => Boolean(c.image));

        return [
            {
                id: 'hero-overview',
                badge: content.eyebrow,
                title: `${content.titleLine1} ${content.titleHighlight}`,
                subtitle: 'Master workshop servicing, genuine auto parts & car rentals in Porabari Bazar, Gazipur.',
                image: resolvedImage,
                fallbackImage: DEFAULT_HERO_CONTENT.image,
                imageAlt: content.imageAlt,
                ctaLabel: content.primaryCtaLabel,
                bookingMode: 'workshop',
            },
            {
                id: 'hero-products',
                badge: 'Genuine Products',
                title: 'Authentic Parts & Oils',
                subtitle: 'Factory-sealed synthetic lubricants, ceramic brake pads, spark plugs, filters & batteries.',
                image: featuredPart?.image || '/images/stock/photo-1635784063388-1ff609731d7d.webp',
                fallbackImage: '/images/stock/photo-1635784063388-1ff609731d7d.webp',
                imageAlt: featuredPart?.name || 'Genuine automotive spare parts and synthetic engine oil',
                ctaLabel: 'Shop parts',
                href: '/products',
            },
            {
                id: 'hero-services',
                badge: 'Master Workshop',
                title: 'Dent, Oven Paint & Engine',
                subtitle: 'Dust-free oven bake spray booth, computerized OBD-II diagnostics & hydraulic chassis repair.',
                image: paintOrMainService?.heroImage || '/images/hero-showroom-workshop.webp',
                fallbackImage: '/images/hero-showroom-workshop.webp',
                imageAlt: paintOrMainService?.title || 'Automotive oven bake paint and workshop servicing',
                ctaLabel: 'View services',
                href: '/services',
            },
            {
                id: 'hero-rentals',
                badge: 'Sky Net Rent A Car',
                title: 'A Ride for Every Journey',
                subtitle: 'Chauffeur-driven private cars, Noah microbuses & HiAce vans for Gazipur, Dhaka & nationwide.',
                image: featuredRentCar?.image || '/images/stock/photo-1549399542-7e3f8b79c341.webp',
                fallbackImage: '/images/stock/photo-1549399542-7e3f8b79c341.webp',
                imageAlt: featuredRentCar?.models || 'Sky Net Rent A Car executive fleet vehicle',
                ctaLabel: content.secondaryCtaLabel,
                href: '/rent-car',
            },
            {
                id: 'hero-detailing',
                badge: 'Wash & Detailing',
                title: 'Showroom Shine, Inside Out',
                subtitle: 'Hydraulic under-chassis wash, thick snow foam bath & interior steam sanitization.',
                image: washService?.heroImage || '/images/stock/photo-1607860108855-64acf2078ed9.webp',
                fallbackImage: '/images/stock/photo-1607860108855-64acf2078ed9.webp',
                imageAlt: washService?.title || 'Snow foam car wash and detailing bay',
                ctaLabel: 'Explore wash',
                href: washService ? `/services/${washService.slug}` : '/services',
            },
        ];
    }, [
        content.eyebrow,
        content.imageAlt,
        content.primaryCtaLabel,
        content.secondaryCtaLabel,
        content.titleHighlight,
        content.titleLine1,
        products,
        rentCars,
        resolvedImage,
        services,
    ]);

    useEffect(() => {
        if (!sliderApi) return;

        const onSelect = () => setActiveSlide(sliderApi.selectedScrollSnap());
        onSelect();
        sliderApi.on('select', onSelect);
        sliderApi.on('reInit', onSelect);

        return () => {
            sliderApi.off('select', onSelect);
            sliderApi.off('reInit', onSelect);
        };
    }, [sliderApi]);

    useEffect(() => {
        if (!sliderApi || reducedMotion || sliderPaused || !isMobileOrTablet) return;

        const timer = window.setInterval(() => {
            if (!document.hidden) {
                sliderApi.scrollNext();
            }
        }, 4000);

        return () => window.clearInterval(timer);
    }, [sliderApi, reducedMotion, sliderPaused, isMobileOrTablet, activeSlide]);

    const mobileServices = services.slice(0, 4);

    return (
        <section
            id="hero"
            aria-labelledby="hero-heading"
            className="automobile-hero from-card via-background to-background relative isolate bg-linear-to-b"
        >
            <div className="mx-auto max-w-7xl px-4 pt-4 pb-5 sm:px-6 sm:pt-6 sm:pb-8 lg:px-8 lg:pt-14 lg:pb-12">
                {/* Mobile & Tablet Auto-Sliding Picture Hero (Desktop stays 100% untouched below) */}
                <div className="lg:hidden">
                    <div
                        className="relative overflow-hidden rounded-[1.5rem] bg-[#141820] text-white shadow-[0_18px_44px_-22px_rgba(15,23,42,0.34)] sm:rounded-[2rem]"
                        onMouseEnter={() => setSliderPaused(true)}
                        onMouseLeave={() => setSliderPaused(false)}
                        onPointerDown={() => setSliderPaused(true)}
                        onPointerUp={() => setSliderPaused(false)}
                        onPointerCancel={() => setSliderPaused(false)}
                    >
                        <Carousel
                            setApi={setSliderApi}
                            opts={{ loop: true, align: 'start', duration: reducedMotion ? 0 : 28 }}
                            aria-label="Featured services, products and rentals showcase"
                            className="w-full"
                        >
                            <CarouselContent className="-ml-0">
                                {heroSlides.map((slide, index) => (
                                    <CarouselItem key={slide.id} className="basis-full pl-0">
                                        <div className="relative aspect-[4/3.15] min-h-[272px] w-full overflow-hidden sm:aspect-[16/9] sm:min-h-[370px] md:aspect-[16/8.6]">
                                            <HeroSlideImage
                                                src={slide.image}
                                                fallbackSrc={slide.fallbackImage}
                                                alt={slide.imageAlt}
                                                priority={index === 0}
                                            />
                                            <div
                                                className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#0d1118]/95 via-[#0d1118]/48 to-[#0d1118]/22"
                                                aria-hidden="true"
                                            />
                                            <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-7 md:p-8">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-extrabold tracking-[0.06em] text-white uppercase backdrop-blur-md sm:px-3 sm:py-1.5 sm:text-xs">
                                                        <span className="bg-primary size-1.5 rounded-full" aria-hidden="true" />
                                                        {slide.badge}
                                                    </span>
                                                    <span className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold text-white/90 tabular-nums backdrop-blur-md">
                                                        {index + 1} / {heroSlides.length}
                                                    </span>
                                                </div>

                                                <div className="max-w-xl pb-7 sm:pb-11 md:pb-12">
                                                    <p className="text-[1.45rem] leading-[1.1] font-black tracking-[-0.035em] text-balance text-white sm:text-3xl md:text-4xl">
                                                        {slide.title}
                                                    </p>
                                                    <p className="mt-1.5 line-clamp-2 max-w-md text-xs leading-relaxed text-white/85 sm:mt-2.5 sm:max-w-lg sm:text-sm md:text-base">
                                                        {slide.subtitle}
                                                    </p>
                                                    <div className="mt-3 sm:mt-4">
                                                        {slide.bookingMode ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => onSelectBookingMode(slide.bookingMode!)}
                                                                className="bg-primary hover:bg-primary/90 focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white shadow-sm transition-colors outline-none focus-visible:ring-2 sm:h-10 sm:px-4 sm:text-sm"
                                                            >
                                                                {slide.ctaLabel}
                                                                <ArrowRight className="size-3.5" aria-hidden="true" />
                                                            </button>
                                                        ) : (
                                                            <Link
                                                                href={slide.href || '/'}
                                                                className="bg-primary hover:bg-primary/90 focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white shadow-sm transition-colors outline-none focus-visible:ring-2 sm:h-10 sm:px-4 sm:text-sm"
                                                            >
                                                                {slide.ctaLabel}
                                                                <ArrowRight className="size-3.5" aria-hidden="true" />
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                        </Carousel>

                        {/* Slide dots + tablet prev/next controls */}
                        <div className="pointer-events-none absolute inset-x-4 bottom-3 z-20 flex items-center justify-between sm:inset-x-7 sm:bottom-5 md:inset-x-8">
                            <div className="pointer-events-auto flex items-center gap-1.5" role="tablist" aria-label="Hero slides">
                                {heroSlides.map((slide, idx) => {
                                    const active = idx === activeSlide;
                                    return (
                                        <button
                                            key={slide.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            aria-label={`Show slide ${idx + 1}: ${slide.badge}`}
                                            onClick={() => sliderApi?.scrollTo(idx)}
                                            className={cn(
                                                'h-1.5 rounded-full transition-all duration-300',
                                                active ? 'bg-primary w-6 sm:w-7' : 'w-1.5 bg-white/50 hover:bg-white/80',
                                            )}
                                        />
                                    );
                                })}
                            </div>
                            <div className="pointer-events-auto hidden items-center gap-1.5 sm:flex">
                                <button
                                    type="button"
                                    aria-label="Previous hero slide"
                                    onClick={() => sliderApi?.scrollPrev()}
                                    className="flex size-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70"
                                >
                                    <ChevronLeft className="size-4" aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Next hero slide"
                                    onClick={() => sliderApi?.scrollNext()}
                                    className="flex size-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70"
                                >
                                    <ChevronRight className="size-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Quick CTA Bar & Location */}
                    <div className="mt-3.5 flex flex-col gap-2.5 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
                        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
                            <Button
                                type="button"
                                size="lg"
                                onClick={() => onSelectBookingMode('workshop')}
                                className="h-11 gap-2 rounded-xl px-3.5 text-sm font-bold shadow-sm sm:h-12 sm:px-5 sm:text-base"
                            >
                                <Wrench className="size-4 shrink-0" aria-hidden="true" />
                                <span className="truncate">{content.primaryCtaLabel}</span>
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                asChild
                                className="bg-muted/75 text-foreground hover:bg-muted h-11 gap-2 rounded-xl border-0 px-3.5 text-sm font-bold shadow-none transition-colors duration-200 sm:h-12 sm:px-5 sm:text-base"
                            >
                                <Link href="/rent-car">
                                    <Car className="text-primary size-4 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{content.secondaryCtaLabel}</span>
                                </Link>
                            </Button>
                        </div>
                        <a
                            href="#contact"
                            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex min-h-9 items-center gap-1.5 rounded-lg text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-4 sm:min-h-11 sm:text-sm"
                        >
                            <MapPin className="text-primary size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
                            <span>{content.locationLabel}</span>
                            <span className="text-muted-foreground/60 hidden sm:inline">·</span>
                            <span className="text-muted-foreground hidden sm:inline">
                                {content.badge1Title} &amp; {content.badge2Title}
                            </span>
                        </a>
                    </div>
                </div>

                {/* Desktop Hero View — 100% unchanged */}
                <div className="hidden min-w-0 items-center gap-8 sm:gap-10 lg:grid lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 xl:gap-14">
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
                    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
                        {/* Phone: 2x2 grid showing 4 services */}
                        <div className="sm:hidden">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <h2 className="text-foreground text-base font-extrabold tracking-tight">{content.servicesHeading}</h2>
                                <Link
                                    href="/services"
                                    className="text-primary focus-visible:ring-ring inline-flex min-h-9 shrink-0 items-center rounded-md text-xs font-bold underline-offset-4 outline-none hover:underline focus-visible:ring-2"
                                >
                                    View all ({services.length})
                                </Link>
                            </div>
                            <ul className="grid grid-cols-2 items-stretch gap-2.5">
                                {mobileServices.map((item) => (
                                    <li key={item.slug} className="min-w-0">
                                        <HeroServiceMobileCard item={item} />
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Tablet & Desktop: unchanged carousel/grid */}
                        <div className="hidden sm:block">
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
                </div>
            )}
        </section>
    );
}
