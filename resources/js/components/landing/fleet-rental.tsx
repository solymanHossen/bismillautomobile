import { Button } from '@/components/ui/button';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Car, Luggage, Phone, Snowflake, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

interface FleetRentalProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
    cars?: RentalVehicle[];
}

interface FleetCardItem {
    id: string;
    category: string;
    models: string;
    seats: string;
    luggage: string;
    ac: string;
    image: string;
    desc: string;
    bookingPreset: string;
}

const DEFAULT_FLEET: FleetCardItem[] = [
    {
        id: 'private',
        category: 'Private Car',
        models: 'Toyota Allion, Premio, Corolla Axio',
        seats: '4 Seats',
        luggage: '3 Bags',
        ac: 'Ice-Cold AC',
        image: '/images/stock/photo-1549399542-7e3f8b79c341.webp',
        desc: 'Executive air-conditioned sedans with plush interiors for city commuting, corporate delegations, and airport drops.',
        bookingPreset: 'Private Car',
    },
    {
        id: 'noah',
        category: 'Noah Microbus',
        models: 'Toyota Noah, Voxy Deluxe 7-8 Seater',
        seats: '7–8 Seats',
        luggage: '5 Bags',
        ac: 'Dual AC',
        image: '/images/stock/photo-1503376780353-7e6692767b70.webp',
        desc: 'Spacious multi-purpose microbus with dual central AC and captain reclining seats for family vacations.',
        bookingPreset: 'Noah Microbus',
    },
    {
        id: 'hiace',
        category: 'HiAce Van',
        models: 'Toyota HiAce Super GL / Commuter',
        seats: '11–14 Seats',
        luggage: 'High Cargo',
        ac: 'Dual AC',
        image: '/images/stock/photo-1552519507-da3b142c6e3d.webp',
        desc: 'Heavy-duty commercial commuter van built for factory groups, corporate shuttles, and long-distance tours.',
        bookingPreset: 'HiAce Van',
    },
];

function formatSeatsBadge(passengers: string): string {
    const cleaned = passengers
        .replace(/\s*\+\s*chauffeur\b/gi, '')
        .replace(/(\d+)\s+to\s+(\d+)/gi, '$1–$2')
        .replace(/\bpassengers\b/gi, 'Seats')
        .replace(/\bpassenger\b/gi, 'Seat')
        .trim();
    return cleaned || passengers;
}

function formatLuggageBadge(luggage: string): string {
    if (/high[-\s]*capacity\s+cargo/i.test(luggage)) {
        return 'High Cargo';
    }
    const cleaned = luggage
        .replace(/\b(large|luggage)\s+suitcases\b/gi, 'Bags')
        .replace(/\bsuitcases\b/gi, 'Bags')
        .replace(/\bsuitcase\b/gi, 'Bag')
        .trim();
    return cleaned || luggage;
}

function FleetImage({ src }: { src: string }) {
    const [failed, setFailed] = useState(false);
    return failed || !src ? (
        <div className="bg-muted text-muted-foreground flex size-full flex-col items-center justify-center gap-3 text-sm">
            <Car className="text-primary size-9" aria-hidden="true" />
            Image unavailable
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

export function FleetRental({ onSelectBookingMode, cars }: FleetRentalProps) {
    const { siteSettings } = usePage<{ [key: string]: unknown; siteSettings?: { rentalPhone?: string } }>().props;
    const rentalPhone = siteSettings?.rentalPhone || '01946-949100';
    const digits = rentalPhone.replace(/[^0-9]/g, '');
    const phoneHref = `tel:${digits.startsWith('880') ? '+' : digits.startsWith('0') ? '+88' : ''}${digits}`;

    const fleet = useMemo<FleetCardItem[]>(() => {
        if (cars === undefined) {
            return DEFAULT_FLEET;
        }

        return cars.slice(0, 3).map((car) => ({
            id: car.slug || String(car.id),
            category: car.category,
            models: car.models,
            seats: formatSeatsBadge(car.passengers),
            luggage: formatLuggageBadge(car.luggage),
            ac: car.ac || (car.category === 'Private Car' ? 'Ice-Cold AC' : 'Dual AC'),
            image: car.image,
            desc: car.desc,
            bookingPreset: car.models || car.category,
        }));
    }, [cars]);

    if (fleet.length === 0) {
        return null;
    }

    return (
        <section
            id="fleet"
            aria-labelledby="fleet-heading"
            className="bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-14 font-sans sm:py-20"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
                style={{
                    background:
                        'radial-gradient(ellipse at 0% 0%, color-mix(in oklch, var(--primary) 3.5%, transparent), transparent 60%), linear-gradient(180deg, transparent, color-mix(in oklch, var(--muted) 50%, transparent))',
                }}
            />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-7 flex flex-col justify-between gap-5 sm:mb-9 sm:flex-row sm:items-end sm:gap-8">
                    <div className="max-w-xl">
                        <p className="text-primary mb-2 text-sm font-extrabold tracking-[0.14em] uppercase">Sky Net Rent A Car</p>
                        <h2 id="fleet-heading" className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                            A ride for every journey
                        </h2>
                        <p className="text-muted-foreground mt-3 text-base leading-7">
                            Choose a private car, family microbus or group van. Your chauffeur is included.
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        asChild
                        className="text-foreground hover:bg-card h-11 shrink-0 self-start rounded-xl px-3 text-sm font-bold sm:self-auto"
                    >
                        <Link href="/rent-car">
                            Explore full fleet <ArrowUpRight className="text-primary size-4" aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
                <div className="grid grid-cols-1 gap-6 text-left md:grid-cols-2 lg:grid-cols-3">
                    {fleet.map((item) => (
                        <article
                            key={item.id}
                            aria-labelledby={`fleet-${item.id}-title`}
                            className="bg-card flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border-0 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)]"
                        >
                            <Link
                                href={`/rent-car?category=${encodeURIComponent(item.category)}`}
                                aria-label={`Explore ${item.models}`}
                                className="group focus-visible:ring-primary relative block aspect-[16/10] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset"
                            >
                                <FleetImage key={item.image} src={item.image} />
                                <span className="bg-card/95 text-foreground absolute top-4 left-4 rounded-full px-3 py-1.5 text-xs font-bold shadow-xs">
                                    {item.category}
                                </span>
                                <span
                                    className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-black/65 text-white"
                                    aria-hidden="true"
                                >
                                    <ArrowUpRight className="size-5" />
                                </span>
                            </Link>
                            <div className="flex flex-1 flex-col px-5 pt-5 pb-5 sm:px-6 sm:pt-6">
                                <p className="text-primary mb-2 text-xs leading-5 font-bold tracking-[0.08em] uppercase">Chauffeur included</p>
                                <h3 id={`fleet-${item.id}-title`} className="text-xl leading-7 font-extrabold tracking-tight">
                                    {item.models}
                                </h3>
                                <p className="text-muted-foreground mt-3 mb-5 text-base leading-7">{item.desc}</p>
                                <dl className="mt-auto grid grid-cols-3 gap-2">
                                    {[
                                        { icon: Users, label: 'Seating', value: item.seats },
                                        { icon: Luggage, label: 'Luggage', value: item.luggage },
                                        { icon: Snowflake, label: 'Air conditioning', value: item.ac },
                                    ].map(({ icon: Icon, label, value }) => (
                                        <div
                                            key={label}
                                            className="bg-muted/60 flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl px-1.5 py-3.5 text-center"
                                        >
                                            <dt>
                                                <Icon className="text-primary size-4" aria-hidden="true" />
                                                <span className="sr-only">{label}</span>
                                            </dt>
                                            <dd className="text-sm leading-5 font-semibold">{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                            <footer className="px-5 pt-0 pb-5 sm:px-6 sm:pb-6">
                                <a
                                    href={phoneHref}
                                    className="text-muted-foreground focus-visible:ring-ring hover:text-primary mb-3 flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg text-sm outline-none focus-visible:ring-2"
                                >
                                    <span>Rental hotline</span>
                                    <span className="text-foreground inline-flex items-center gap-2 font-bold tabular-nums">
                                        <Phone className="text-primary size-4" aria-hidden="true" />
                                        {rentalPhone}
                                    </span>
                                </a>
                                <Button
                                    type="button"
                                    onClick={() => onSelectBookingMode('rental', item.bookingPreset)}
                                    className="h-12 w-full gap-2 rounded-xl px-4 text-base font-bold shadow-none transition-colors motion-reduce:transition-none"
                                >
                                    Book {item.category}
                                    <ArrowUpRight className="size-4" aria-hidden="true" />
                                </Button>
                            </footer>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
