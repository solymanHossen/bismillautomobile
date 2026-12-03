import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Car,
    Clock,
    Cog,
    Cpu,
    Droplets,
    Gauge,
    Hammer,
    RotateCcw,
    Search,
    ShieldCheck,
    Sparkles,
    SprayCan,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface ServicesIndexProps {
    services?: ServiceDetail[];
}

function ServiceImage({ src }: { src: string }) {
    const [failed, setFailed] = useState(false);
    return failed || !src ? (
        <div className="text-muted-foreground flex size-full items-center justify-center">
            <Wrench className="size-10" aria-hidden="true" />
        </div>
    ) : (
        <img
            src={src}
            alt=""
            width={960}
            height={600}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="size-full object-cover"
        />
    );
}

function ServiceBadge({ service }: { service: ServiceDetail }) {
    const [failed, setFailed] = useState(false);
    return (
        <span className="bg-primary/7 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl" aria-hidden="true">
            {service.iconImage && !failed ? (
                <img
                    src={service.iconImage}
                    alt=""
                    width={28}
                    height={28}
                    loading="lazy"
                    className="size-7 object-contain"
                    onError={() => setFailed(true)}
                />
            ) : (
                renderServiceIcon(service.iconName)
            )}
        </span>
    );
}

type CategoryFilter = 'all' | 'body-paint' | 'mechanical' | 'detailing';

function renderServiceIcon(iconName: string) {
    const props = { className: 'h-5 w-5 text-primary', strokeWidth: 2 };
    switch (iconName) {
        case 'hammer':
            return <Hammer {...props} />;
        case 'spray-can':
            return <SprayCan {...props} />;
        case 'cpu':
            return <Cpu {...props} />;
        case 'cog':
            return <Cog {...props} />;
        case 'droplets':
            return <Droplets {...props} />;
        case 'car':
            return <Car {...props} />;
        case 'shield-check':
            return <ShieldCheck {...props} />;
        case 'sparkles':
            return <Sparkles {...props} />;
        case 'gauge':
            return <Gauge {...props} />;
        default:
            return <Wrench {...props} />;
    }
}

function getServiceCategory(service: ServiceDetail): Exclude<CategoryFilter, 'all'> {
    const haystack = `${service.slug} ${service.title} ${service.subtitle} ${service.iconName}`.toLowerCase();
    if (haystack.includes('dent') || haystack.includes('paint') || haystack.includes('body')) {
        return 'body-paint';
    }
    if (haystack.includes('wash') || haystack.includes('foam') || haystack.includes('detail') || haystack.includes('clean')) {
        return 'detailing';
    }
    return 'mechanical';
}

export default function ServicesIndex({ services = WORKSHOP_SERVICES }: ServicesIndexProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState<CategoryFilter>('all');

    const handleSelectBookingMode = (mode: 'workshop' | 'rental' = 'workshop', preset?: string) => {
        openQuickBooking(mode, preset);
    };

    const filteredServices = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return services.filter((service) => {
            const matchesSearch =
                !q ||
                service.title.toLowerCase().includes(q) ||
                service.subtitle.toLowerCase().includes(q) ||
                service.description.toLowerCase().includes(q) ||
                service.baySpec.toLowerCase().includes(q) ||
                service.vehicleScope.toLowerCase().includes(q);

            const matchesCategory = category === 'all' || getServiceCategory(service) === category;

            return matchesSearch && matchesCategory;
        });
    }, [services, searchQuery, category]);

    const hasActiveFilters = searchQuery.trim() !== '' || category !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setCategory('all');
    };

    return (
        <>
            <Head>
                <title>Workshop Services — Bismillah Automobile &amp; Servicing Center</title>
                <meta
                    name="description"
                    content="Explore workshop services at Bismillah Automobile in Porabari Bazar, Gazipur. Find dent repair, painting, engine and gearbox care, and detailing."
                />
            </Head>
            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />
                <main id="services-page">
                    <section aria-labelledby="services-heading" className="bg-background">
                        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
                            <h1
                                id="services-heading"
                                className="text-xl leading-tight font-extrabold tracking-tight min-[360px]:text-2xl sm:text-3xl"
                            >
                                Workshop <span className="text-primary">services</span>
                            </h1>
                            <Button
                                type="button"
                                aria-label="Book a workshop service"
                                onClick={() => handleSelectBookingMode('workshop')}
                                className="h-11 shrink-0 gap-2 rounded-xl px-4 text-sm font-bold shadow-none"
                            >
                                <Wrench className="hidden size-4 sm:block" aria-hidden="true" />
                                Book<span className="hidden sm:inline"> a service</span>
                            </Button>
                        </div>
                    </section>
                    <section id="service-catalog" aria-labelledby="service-catalog-heading" className="bg-muted/30 scroll-mt-24 py-5 sm:py-6">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="bg-card mb-4 rounded-2xl p-4 shadow-xs sm:p-5">
                                <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <h2 id="service-catalog-heading" className="sr-only text-base font-extrabold tracking-tight sm:not-sr-only">
                                        Find your service
                                    </h2>
                                    <div className="relative w-full sm:max-w-sm">
                                        <label htmlFor="services-search" className="sr-only">
                                            Search workshop services
                                        </label>
                                        <Search
                                            className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
                                            aria-hidden="true"
                                        />
                                        <Input
                                            id="services-search"
                                            type="search"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search services"
                                            className="h-11 rounded-xl pl-11 text-base"
                                        />
                                    </div>
                                </div>
                                <div role="group" aria-label="Service categories" className="flex flex-wrap gap-2">
                                    {(
                                        [
                                            { id: 'all', label: 'All services' },
                                            { id: 'body-paint', label: 'Body & paint' },
                                            { id: 'mechanical', label: 'Engine & gearbox' },
                                            { id: 'detailing', label: 'Wash & detailing' },
                                        ] as const
                                    ).map((tab) => (
                                        <Button
                                            key={tab.id}
                                            type="button"
                                            variant={category === tab.id ? 'default' : 'secondary'}
                                            aria-pressed={category === tab.id}
                                            onClick={() => setCategory(tab.id)}
                                            className="min-h-11 rounded-xl px-4 text-sm font-bold shadow-none"
                                        >
                                            {tab.label}
                                        </Button>
                                    ))}
                                    {hasActiveFilters && (
                                        <Button
                                            variant="ghost"
                                            type="button"
                                            onClick={resetFilters}
                                            className="text-primary min-h-11 gap-2 rounded-xl px-3 text-sm font-bold"
                                        >
                                            <RotateCcw className="size-4" aria-hidden="true" />
                                            Clear filters
                                        </Button>
                                    )}
                                </div>
                            </div>
                            <p role="status" aria-live="polite" className="text-muted-foreground mb-4 text-sm">
                                Showing <strong className="text-foreground">{filteredServices.length}</strong> of{' '}
                                <strong className="text-foreground">{services.length}</strong> services
                            </p>
                            {filteredServices.length === 0 ? (
                                <div className="bg-card rounded-3xl px-5 py-12 text-center sm:py-16">
                                    <Search className="text-primary/60 mx-auto mb-4 size-9" aria-hidden="true" />
                                    <h3 className="text-xl font-extrabold">
                                        {services.length ? 'No matching services' : 'Services will be listed here soon'}
                                    </h3>
                                    <p className="text-muted-foreground mx-auto mt-3 max-w-md text-base leading-7">
                                        {services.length
                                            ? 'Try a different search or choose another category.'
                                            : 'Contact our team to discuss your vehicle and service needs.'}
                                    </p>
                                    {hasActiveFilters ? (
                                        <Button
                                            type="button"
                                            onClick={resetFilters}
                                            variant="secondary"
                                            className="mt-5 min-h-11 rounded-xl font-bold"
                                        >
                                            Clear filters
                                        </Button>
                                    ) : (
                                        <Button asChild variant="secondary" className="mt-5 min-h-11 rounded-xl font-bold">
                                            <Link href="/contact">Contact our team</Link>
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                    {filteredServices.map((service) => (
                                        <article
                                            key={service.slug}
                                            aria-labelledby={`service-${service.slug}`}
                                            className="bg-card flex min-w-0 flex-col overflow-hidden rounded-3xl border-0 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)]"
                                        >
                                            <Link
                                                href={`/services/${service.slug}`}
                                                aria-label={`Explore ${service.title}`}
                                                className="bg-muted focus-visible:ring-primary relative block aspect-[16/10] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset"
                                            >
                                                <ServiceImage key={service.heroImage} src={service.heroImage} />
                                                {service.turnaround && (
                                                    <span className="bg-card/95 text-foreground absolute top-3 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full px-3 py-1.5 text-xs leading-5 font-semibold">
                                                        <Clock className="text-primary size-3.5 shrink-0" aria-hidden="true" />
                                                        {service.turnaround}
                                                    </span>
                                                )}
                                            </Link>
                                            <div className="flex flex-1 flex-col p-5 sm:p-6">
                                                <div className="mb-4 flex items-start gap-3">
                                                    <ServiceBadge key={service.iconImage} service={service} />
                                                    <div className="min-w-0">
                                                        <h3
                                                            id={`service-${service.slug}`}
                                                            className="text-xl leading-7 font-extrabold tracking-tight break-words"
                                                        >
                                                            {service.title}
                                                        </h3>
                                                        <p className="text-muted-foreground mt-0.5 text-sm leading-6">{service.subtitle}</p>
                                                    </div>
                                                </div>
                                                <p className="text-muted-foreground mb-5 text-base leading-7">{service.description}</p>
                                                <dl className="bg-muted/50 mt-auto space-y-3 rounded-2xl p-4 text-sm leading-6">
                                                    {service.baySpec && (
                                                        <div>
                                                            <dt className="text-muted-foreground">Equipment</dt>
                                                            <dd className="font-semibold">{service.baySpec}</dd>
                                                        </div>
                                                    )}
                                                    {service.warranty && (
                                                        <div>
                                                            <dt className="text-muted-foreground">Warranty</dt>
                                                            <dd className="font-semibold">{service.warranty}</dd>
                                                        </div>
                                                    )}
                                                </dl>
                                                <Button asChild className="mt-5 h-12 w-full rounded-xl px-4 text-sm font-bold shadow-none">
                                                    <Link href={`/services/${service.slug}`}>
                                                        View service &amp; book
                                                        <ArrowUpRight className="size-4" aria-hidden="true" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </main>
                <div id="contact">
                    <Footer />
                </div>
            </div>
        </>
    );
}
