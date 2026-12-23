import { Button } from '@/components/ui/button';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Car, Luggage, Phone, Snowflake, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

interface FleetRentalProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
    cars?: RentalVehicle[];
    extraCars?: RentalVehicle[];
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
    {
        id: 'suv',
        category: 'SUV',
        models: 'Toyota Harrier / Prado VIP',
        seats: '4–6 Seats',
        luggage: '4 Bags',
        ac: 'Dual AC',
        image: '/images/stock/photo-1519641471654-76ce0107ad1b.webp',
        desc: 'High-clearance executive SUV engineered for VIP guests, diplomatic travel, and highway comfort across Bangladesh.',
        bookingPreset: 'Toyota Harrier / Prado VIP',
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

export function FleetRental({ onSelectBookingMode, cars, extraCars }: FleetRentalProps) {
    const { siteSettings } = usePage<{ [key: string]: unknown; siteSettings?: { rentalPhone?: string } }>().props;
    const rentalPhone = siteSettings?.rentalPhone || '01946-949100';
    const digits = rentalPhone.replace(/[^0-9]/g, '');
    const phoneHref = `tel:${digits.startsWith('880') ? '+' : digits.startsWith('0') ? '+88' : ''}${digits}`;

    const fleet = useMemo<FleetCardItem[]>(() => {
        if (cars === undefined) {
            return DEFAULT_FLEET;
        }

        const primaryCars = cars.slice(0, 3);
        const primaryIds = new Set(primaryCars.map((car) => car.id));
        const mobileExtra = (extraCars ?? []).filter((car) => !primaryIds.has(car.id)).slice(0, 1);

        return [...primaryCars, ...mobileExtra].map((car) => ({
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
    }, [cars, extraCars]);

    if (fleet.length === 0) {
        return null;
    }

    return (
        <section
            id="fleet"
            aria-labelledby="fleet-heading"
            className="bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-10 font-sans sm:py-20"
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
                <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-9 sm:flex-row sm:items-end sm:gap-8">
                    <div className="max-w-xl">
                        <p className="text-primary mb-1.5 text-xs font-extrabold tracking-[0.14em] uppercase sm:mb-2 sm:text-sm">
                            Sky Net Rent A Car
                        </p>
                        <h2 id="fleet-heading" className="text-[1.5rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                            A ride for every journey
                        </h2>
                        <p className="text-muted-foreground mt-2 text-sm leading-6 sm:mt-3 sm:text-base sm:leading-7">
                            Choose a private car, family microbus or group van. Your chauffeur is included.
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        asChild
                        className="text-foreground hover:bg-card h-10 shrink-0 self-start rounded-xl px-2.5 text-sm font-bold sm:h-11 sm:self-auto sm:px-3"
                    >
                        <Link href="/rent-car">
                            Explore full fleet <ArrowUpRight className="text-primary size-4" aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-left sm:gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
                    {fleet.map((item, index) => (
                        <article
                            key={item.id}
                            aria-labelledby={`fleet-${item.id}-title`}
                            className={`bg-card flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border-0 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] sm:rounded-3xl ${
                                index >= 3 ? 'lg:hidden' : ''
                            }`}
                        >
                            <Link
                                href={`/rent-car?category=${encodeURIComponent(item.category)}`}
                                aria-label={`Explore ${item.models}`}
                                className="group focus-visible:ring-primary relative block aspect-[16/11] overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset sm:aspect-[16/10]"
                            >
                                <FleetImage key={item.image} src={item.image} />
                                <span className="bg-card/95 text-foreground absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate rounded-full px-2 py-0.5 text-[10px] font-bold shadow-xs sm:top-4 sm:left-4 sm:px-3 sm:py-1.5 sm:text-xs">
                                    {item.category}
                                </span>
                                <span
                                    className="absolute right-4 bottom-4 hidden size-10 items-center justify-center rounded-full bg-black/65 text-white sm:flex"
                                    aria-hidden="true"
                                >
                                    <ArrowUpRight className="size-5" />
                                </span>
                            </Link>
                            <div className="flex flex-1 flex-col px-2.5 pt-2.5 pb-2.5 sm:px-6 sm:pt-6 sm:pb-5">
                                <p className="text-primary mb-1 text-[10px] leading-4 font-bold tracking-[0.06em] uppercase sm:mb-2 sm:text-xs sm:leading-5 sm:tracking-[0.08em]">
                                    Chauffeur included
                                </p>
                                <h3
                                    id={`fleet-${item.id}-title`}
                                    className="line-clamp-2 min-h-[2.25rem] text-[13.5px] leading-[1.3] font-extrabold tracking-tight sm:line-clamp-none sm:min-h-0 sm:text-xl sm:leading-7"
                                >
                                    {item.models}
                                </h3>
                                <p className="text-muted-foreground mt-3 mb-5 hidden text-base leading-7 sm:block">{item.desc}</p>
                                <dl className="mt-auto grid grid-cols-2 gap-1.5 pt-2 sm:grid-cols-3 sm:gap-2 sm:pt-0">
                                    {[
                                        { icon: Users, label: 'Seating', value: item.seats, mobileHidden: false },
                                        { icon: Luggage, label: 'Luggage', value: item.luggage, mobileHidden: true },
                                        { icon: Snowflake, label: 'Air conditioning', value: item.ac, mobileHidden: false },
                                    ].map(({ icon: Icon, label, value, mobileHidden }) => (
                                        <div
                                            key={label}
                                            className={`bg-muted/60 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-center sm:gap-2 sm:rounded-2xl sm:px-1.5 sm:py-3.5 ${
                                                mobileHidden ? 'hidden sm:flex' : 'flex'
                                            }`}
                                        >
                                            <dt>
                                                <Icon className="text-primary size-3.5 sm:size-4" aria-hidden="true" />
                                                <span className="sr-only">{label}</span>
                                            </dt>
                                            <dd className="w-full truncate text-[10.5px] leading-4 font-semibold sm:text-sm sm:leading-5">{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                            <footer className="px-2.5 pt-0 pb-2.5 sm:px-6 sm:pb-6">
                                <a
                                    href={phoneHref}
                                    className="text-muted-foreground focus-visible:ring-ring hover:text-primary mb-3 hidden min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg text-sm outline-none focus-visible:ring-2 sm:flex"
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
                                    className="h-9 w-full gap-1.5 rounded-xl px-2.5 text-xs font-bold shadow-none transition-colors motion-reduce:transition-none sm:h-12 sm:gap-2 sm:px-4 sm:text-base"
                                >
                                    <span className="sm:hidden">Book now</span>
                                    <span className="hidden truncate sm:inline">Book {item.category}</span>
                                    <ArrowUpRight className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
                                </Button>
                            </footer>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
