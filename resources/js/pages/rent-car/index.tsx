import { BookingProcessStepper } from '@/components/booking/booking-process-stepper';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { clearBookingIntent, matchesCurrentPath, readBookingIntent, redirectToBookingAuth } from '@/lib/booking-draft';
import { type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Car,
    Check,
    CheckCircle2,
    Copy,
    Loader2,
    Luggage,
    MapPin,
    Phone,
    RotateCcw,
    Search,
    Snowflake,
    Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

export interface RentalVehicle {
    id: number | string;
    slug?: string;
    category: string;
    seatGroup: '4' | '7-8' | '11-14';
    bengali: string;
    models: string;
    passengers: string;
    luggage: string;
    ac?: string;
    acLabel?: string;
    image: string;
    desc: string;
    suitable: string;
    driverName?: string | null;
    driverPhone?: string | null;
    fitnessExpiry?: string | null;
    taxTokenExpiry?: string | null;
    insuranceExpiry?: string | null;
    expiringSoon?: boolean;
    sortOrder?: number;
    homeSlot?: number | null;
    isActive?: boolean;
}

const RENTAL_VEHICLES: RentalVehicle[] = [
    {
        id: 'private-premio',
        category: 'Private Car',
        seatGroup: '4',
        bengali: 'প্রাইভেট কার (প্রিমিও, এলিয়ন, এক্সিও)',
        models: 'Toyota Premio / Allion / Axio',
        passengers: '4 Passengers + Chauffeur',
        luggage: '2-3 Luggage Suitcases',
        image: '/images/stock/photo-1549399542-7e3f8b79c341.webp',
        desc: 'Executive air-conditioned sedans with plush interiors for city commuting, corporate delegations, and airport drops.',
        suitable: 'Business appointments, airport transfer & city travel',
    },
    {
        id: 'private-fielder',
        category: 'Private Car',
        seatGroup: '4',
        bengali: 'স্টেশন ওয়াগন (টয়োটা ফিল্ডার / প্রোবক্স)',
        models: 'Toyota Corolla Fielder Hybrid',
        passengers: '4 Passengers + Chauffeur',
        luggage: '4 Large Suitcases',
        image: '/images/stock/photo-1580273916550-e323be2ae537.webp',
        desc: 'Fuel-efficient hybrid estate wagon with extra rear cargo space for highway travel and luggage-heavy airport pickups.',
        suitable: 'Highway trips, extra luggage & corporate field visits',
    },
    {
        id: 'noah-x-voxy',
        category: 'Noah Microbus',
        seatGroup: '7-8',
        bengali: 'নোহা মাইক্রোবাস (৭-৮ সিটার ফ্যামিলি কার)',
        models: 'Toyota Noah / Voxy Deluxe',
        passengers: '7 to 8 Passengers + Chauffeur',
        luggage: '4-5 Large Suitcases',
        image: '/images/stock/photo-1503376780353-7e6692767b70.webp',
        desc: 'Spacious multi-purpose microbus with dual central AC and captain reclining seats. The gold standard for family tours.',
        suitable: 'Family tours, wedding parties & inter-district trips',
    },
    {
        id: 'hiace-super-gl',
        category: 'HiAce Van',
        seatGroup: '11-14',
        bengali: 'হাইস মাইক্রোবাস (১১-১৪ সিটার কর্পোরেট ভ্যান)',
        models: 'Toyota HiAce Super GL / Commuter',
        passengers: '11 to 14 Passengers + Chauffeur',
        luggage: 'High-Capacity Cargo Volume',
        image: '/images/stock/photo-1552519507-da3b142c6e3d.webp',
        desc: 'Heavy-duty commercial commuter van built for factory groups, corporate employee shuttles, and long-distance tours.',
        suitable: 'Industrial factory shuttles & large tour groups',
    },
    {
        id: 'suv-harrier',
        category: 'SUV',
        seatGroup: '4',
        bengali: 'প্রিমিয়াম এসইউভি (হ্যারিয়ার / প্র্যাডো)',
        models: 'Toyota Harrier / Prado VIP',
        passengers: '4 to 6 Passengers + Chauffeur',
        luggage: '4 Large Suitcases',
        image: '/images/stock/photo-1519641471654-76ce0107ad1b.webp',
        desc: 'High-clearance executive SUV engineered for VIP guests, diplomatic travel, and rough-road comfort across Bangladesh.',
        suitable: 'VIP protocol, executive travel & all-terrain comfort',
    },
];

export interface RentCarRouteItem {
    id: number;
    rentCarId: number | null;
    carName: string;
    fromLocation: string;
    toLocation: string;
    oneWayFare: number;
    roundTripFare: number | null;
    estimatedDuration: string;
    isActive: boolean;
}

interface RentBookingSuccessPayload {
    reference_code: string;
    car_name: string;
    from_location: string;
    to_location: string;
    trip_type: 'one_way' | 'round_trip';
    fare_amount: number;
    customer_name: string;
    customer_phone: string;
    pickup_date?: string | null;
    trip_status: string;
    track_url?: string;
}

type VehicleCategoryFilter = string;

function resolveInitialCategory(validCategories: string[]): VehicleCategoryFilter {
    if (typeof window === 'undefined') return 'all';
    const param = new URLSearchParams(window.location.search).get('category');
    if (param && validCategories.includes(param)) {
        return param;
    }
    return 'all';
}

export default function RentCarIndex({
    cars = RENTAL_VEHICLES,
    categories,
    routes = [],
}: {
    cars?: RentalVehicle[];
    categories?: string[];
    routes?: RentCarRouteItem[];
}) {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;
    const needsEmailVerification = Boolean(user && auth?.emailVerificationRequired && !user.email_verified_at);

    const categoryTabs = useMemo(() => {
        const carCategorySet = new Set(cars.map((car) => car.category));
        const orderedFromDb = (categories ?? []).filter((name) => carCategorySet.has(name));
        const remainingFromCars = Array.from(carCategorySet).filter((name) => !orderedFromDb.includes(name));
        return ['all', ...orderedFromDb, ...remainingFromCars];
    }, [cars, categories]);

    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState<VehicleCategoryFilter>(() => resolveInitialCategory(categoryTabs));

    const [bookingTarget, setBookingTarget] = useState<RentalVehicle | null>(null);
    const [confirmedTrip, setConfirmedTrip] = useState<RentBookingSuccessPayload | null>(null);
    const [copiedRef, setCopiedRef] = useState(false);

    const [selectedRouteId, setSelectedRouteId] = useState<string>('custom');
    const [fromLocation, setFromLocation] = useState('Porabari Bazar, Gazipur');
    const [toLocation, setToLocation] = useState('');
    const [tripType, setTripType] = useState<'one_way' | 'round_trip'>('one_way');
    const [fareAmount, setFareAmount] = useState<number>(0);
    const [fullName, setFullName] = useState(user?.name ?? '');
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [preferredDate, setPreferredDate] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const openAuthenticatedDialog = useCallback(
        (car: RentalVehicle) => {
            setBookingTarget(car);
            setConfirmedTrip(null);
            setCopiedRef(false);
            setFullName(user?.name ?? '');
            setPhone(user?.phone ?? '');
            setPreferredDate('');

            const carRoutes = routes.filter((r) => r.rentCarId === null || Number(r.rentCarId) === Number(car.id));
            if (carRoutes.length > 0) {
                const first = carRoutes[0];
                setSelectedRouteId(String(first.id));
                setFromLocation(first.fromLocation);
                setToLocation(first.toLocation);
                setTripType('one_way');
                setFareAmount(first.oneWayFare);
            } else {
                setSelectedRouteId('custom');
                setFromLocation('Porabari Bazar, Gazipur');
                setToLocation('');
                setTripType('one_way');
                setFareAmount(0);
            }
        },
        [routes, user?.name, user?.phone],
    );

    // Automatically open the chosen car's booking dialog right after returning from Login / Register / Google
    useEffect(() => {
        if (!user || needsEmailVerification || bookingTarget) return;
        const intent = readBookingIntent();
        if (intent?.kind === 'rent_car' && matchesCurrentPath(intent.returnPath)) {
            clearBookingIntent();
            const matchedCar = cars.find((c) => String(c.id) === String(intent.carId)) ?? cars[0] ?? null;
            if (matchedCar) {
                openAuthenticatedDialog(matchedCar);
            }
        }
    }, [user, needsEmailVerification, bookingTarget, cars, openAuthenticatedDialog]);

    const targetRoutes = useMemo(() => {
        if (!bookingTarget) return [];
        return routes.filter((r) => r.rentCarId === null || Number(r.rentCarId) === Number(bookingTarget.id));
    }, [bookingTarget, routes]);

    const openBookingDialog = (car: RentalVehicle) => {
        if (!user) {
            redirectToBookingAuth({ kind: 'rent_car', carId: car.id, label: car.models }, 'login');
            return;
        }
        if (needsEmailVerification) {
            redirectToBookingAuth({ kind: 'rent_car', carId: car.id, label: car.models }, 'verify-email');
            return;
        }
        openAuthenticatedDialog(car);
    };

    const closeBookingDialog = () => {
        setBookingTarget(null);
        setConfirmedTrip(null);
    };

    const handleRouteSelect = (routeId: string) => {
        setSelectedRouteId(routeId);
        if (routeId === 'custom') {
            setFareAmount(0);
            return;
        }
        const found = targetRoutes.find((r) => String(r.id) === routeId);
        if (found) {
            setFromLocation(found.fromLocation);
            setToLocation(found.toLocation);
            setFareAmount(tripType === 'round_trip' ? (found.roundTripFare ?? found.oneWayFare * 2) : found.oneWayFare);
        }
    };

    const handleTripTypeChange = (nextType: 'one_way' | 'round_trip') => {
        setTripType(nextType);
        if (selectedRouteId !== 'custom') {
            const found = targetRoutes.find((r) => String(r.id) === selectedRouteId);
            if (found) {
                setFareAmount(nextType === 'round_trip' ? (found.roundTripFare ?? found.oneWayFare * 2) : found.oneWayFare);
            }
        }
    };

    const handleSelectBookingMode = (mode: 'workshop' | 'rental' = 'workshop', preset?: string) => {
        openQuickBooking(mode, preset);
    };

    const filteredCars = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return cars.filter((car) => {
            const matchesSearch =
                !q ||
                car.models.toLowerCase().includes(q) ||
                car.category.toLowerCase().includes(q) ||
                car.desc.toLowerCase().includes(q) ||
                car.suitable.toLowerCase().includes(q);
            const matchesCategory = category === 'all' || car.category === category;
            return matchesSearch && matchesCategory;
        });
    }, [cars, searchQuery, category]);

    const hasActiveFilters = searchQuery.trim() !== '' || category !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setCategory('all');
    };

    const submitBooking = (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookingTarget) return;

        setSubmitting(true);
        router.post(
            '/rent-car/bookings',
            {
                rent_car_id: typeof bookingTarget.id === 'number' ? bookingTarget.id : null,
                car_name: bookingTarget.models,
                from_location: fromLocation,
                to_location: toLocation,
                trip_type: tripType,
                fare_amount: fareAmount,
                customer_name: fullName,
                customer_phone: phone,
                pickup_date: preferredDate || null,
            },
            {
                preserveScroll: true,
                onSuccess: (page) => {
                    const flash = (page.props as { flash?: { rentBookingSuccess?: RentBookingSuccessPayload } }).flash;
                    if (flash?.rentBookingSuccess) {
                        setConfirmedTrip(flash.rentBookingSuccess);
                    } else {
                        closeBookingDialog();
                    }
                    setPreferredDate('');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    toast.error(first ? String(first) : 'Please check your booking details.');
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const copyRef = (code: string) => {
        navigator.clipboard?.writeText(code);
        setCopiedRef(true);
        toast.success(`Copied ${code}`);
        window.setTimeout(() => setCopiedRef(false), 2000);
    };

    return (
        <>
            <Head>
                <title>Sky Net Rent A Car — Gazipur Chauffeur-Driven Fleet</title>
                <meta
                    name="description"
                    content="Rent well-maintained Private Cars, Noah Microbuses, HiAce Vans, and VIP SUVs from Sky Net Rent A Car at Porabari Bazar, Gazipur."
                />
            </Head>

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main id="rental-page" className="bg-muted/30">
                    {/* Compact Header & Filter Strip */}
                    <section className="mx-auto max-w-7xl px-4 pt-6 pb-5 sm:px-6 lg:px-8">
                        <div className="bg-card flex flex-col gap-5 rounded-3xl p-4 shadow-xs sm:p-5 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                    Rent <span className="text-primary">Car</span>
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm leading-6">
                                    Sky Net Rent A Car • Chauffeur-driven fleet in Gazipur
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <div className="relative w-full sm:w-56">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        id="rental-search"
                                        aria-label="Search rental vehicles"
                                        placeholder="Search vehicles"
                                        className="h-12 rounded-xl pl-9 text-base"
                                    />
                                </div>

                                {categoryTabs.map((tab) => (
                                    <Button
                                        key={tab}
                                        size="sm"
                                        variant={category === tab ? 'default' : 'secondary'}
                                        aria-pressed={category === tab}
                                        onClick={() => setCategory(tab)}
                                        className="min-h-11 rounded-xl px-4 text-sm font-semibold shadow-none"
                                    >
                                        {tab === 'all' ? 'All' : tab}
                                    </Button>
                                ))}

                                {hasActiveFilters && (
                                    <Button variant="ghost" size="sm" onClick={resetFilters} className="min-h-11 gap-2 rounded-xl px-3 text-sm">
                                        <RotateCcw className="h-3 w-3" />
                                        <span>Reset</span>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Cars Grid */}
                    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                        <div className="text-muted-foreground mb-5 flex items-center justify-between text-xs sm:text-sm">
                            <span>
                                Showing <strong className="text-foreground">{filteredCars.length}</strong> of{' '}
                                <strong className="text-foreground">{cars.length}</strong> vehicles
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-medium">
                                <MapPin className="text-primary h-3.5 w-3.5" />
                                <span>24/7 Dispatch from Porabari Bazar</span>
                            </span>
                        </div>

                        {filteredCars.length === 0 ? (
                            <Card className="border-border bg-card py-16 text-center shadow-xs">
                                <CardContent className="space-y-4">
                                    <p className="text-foreground text-base font-semibold">No rental vehicles match your filter.</p>
                                    <Button onClick={resetFilters} variant="outline" className="rounded-full">
                                        Reset All Filters
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredCars.map((car) => (
                                    <Card
                                        key={car.id}
                                        className="group bg-card flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border-0 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)]"
                                    >
                                        <div>
                                            <div className="bg-muted relative aspect-[16/10] overflow-hidden">
                                                <img
                                                    src={car.image}
                                                    alt={car.models}
                                                    loading="lazy"
                                                    decoding="async"
                                                    width={960}
                                                    height={600}
                                                    className="h-full w-full object-cover"
                                                />
                                                <Badge className="bg-background/90 text-foreground absolute top-3.5 left-3.5 gap-1.5 border-0 shadow-xs backdrop-blur-md">
                                                    <Car className="text-primary h-3 w-3" />
                                                    <span>{car.category}</span>
                                                </Badge>
                                            </div>

                                            <CardHeader className="space-y-1 pb-3">
                                                <CardTitle className="text-xl font-extrabold">{car.models}</CardTitle>
                                                <CardDescription className="text-muted-foreground text-sm leading-6 font-medium">
                                                    {car.bengali}
                                                </CardDescription>
                                            </CardHeader>

                                            <CardContent className="space-y-3 pt-0">
                                                <p className="text-muted-foreground text-base leading-7">{car.desc}</p>
                                                <Separator />
                                                <div className="text-muted-foreground space-y-3 text-sm leading-6">
                                                    <div className="flex items-center gap-2">
                                                        <Users className="text-primary h-3.5 w-3.5" />
                                                        <span className="text-foreground font-medium">{car.passengers}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Luggage className="text-primary h-3.5 w-3.5" />
                                                        <span>{car.luggage}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Snowflake className="text-primary h-3.5 w-3.5" />
                                                        <span>{car.ac || 'Dual AC'} • Highway Inspected</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </div>

                                        <CardFooter className="flex items-center gap-2.5 pt-2 pb-6">
                                            <Button onClick={() => openBookingDialog(car)} className="h-12 flex-1 rounded-xl font-bold shadow-none">
                                                <span>Book Now</span>
                                                <ArrowRight className="ml-1.5 h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                asChild
                                                className="h-12 w-12 shrink-0 rounded-xl"
                                                title="Call Sky Net Dispatch"
                                            >
                                                <a href="tel:+8801723955460" aria-label="Call rental desk">
                                                    <Phone className="text-primary h-4 w-4" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                <div id="contact">
                    <Footer />
                </div>
            </div>

            {/* Rental Booking Dialog (Auto-filled for Signed-In Customer) */}
            <Dialog open={Boolean(bookingTarget)} onOpenChange={(open) => !open && closeBookingDialog()}>
                <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-2xl sm:p-7">
                    {confirmedTrip ? (
                        <div className="space-y-5 py-2">
                            <div className="space-y-2 text-center">
                                <div className="bg-primary/10 text-primary mx-auto flex h-14 w-14 items-center justify-center rounded-full">
                                    <CheckCircle2 className="h-8 w-8" />
                                </div>
                                <div className="flex items-center justify-center gap-2">
                                    <Badge variant="outline" className="font-mono text-xs font-bold">
                                        Ref: {confirmedTrip.reference_code}
                                    </Badge>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => copyRef(confirmedTrip.reference_code)}
                                        className="text-muted-foreground hover:text-foreground h-7 gap-1 rounded-full px-2.5 text-xs"
                                    >
                                        {copiedRef ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                        <span>{copiedRef ? 'Copied' : 'Copy'}</span>
                                    </Button>
                                </div>
                                <DialogTitle className="text-xl font-extrabold">Rental Booking Received!</DialogTitle>
                                <DialogDescription className="text-sm">
                                    Thank you, <strong className="text-foreground">{confirmedTrip.customer_name}</strong>. Your{' '}
                                    <strong className="text-foreground">{confirmedTrip.car_name}</strong> reservation is now tracked live in your
                                    account.
                                </DialogDescription>
                            </div>

                            <div className="border-border/80 bg-muted/30 rounded-2xl border p-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-foreground inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase">
                                        <Activity className="text-primary h-3.5 w-3.5" />
                                        Live Trip Process
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                        Tracking Active
                                    </span>
                                </div>
                                <BookingProcessStepper kind="rental" status={confirmedTrip.trip_status || 'pending'} compact />
                            </div>

                            <div className="border-border bg-muted/35 space-y-1.5 rounded-xl border p-3.5 text-left text-xs">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Route</span>
                                    <span className="text-right font-semibold">
                                        {confirmedTrip.from_location} → {confirmedTrip.to_location}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Trip Type</span>
                                    <span className="font-semibold capitalize">{confirmedTrip.trip_type.replace('_', ' ')}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Estimated Fare</span>
                                    <span className="text-primary font-mono font-bold">
                                        {confirmedTrip.fare_amount > 0 ? `৳ ${confirmedTrip.fare_amount.toLocaleString()}` : 'Quote on Call'}
                                    </span>
                                </div>
                                {confirmedTrip.pickup_date && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Pickup Date</span>
                                        <span className="font-semibold">{confirmedTrip.pickup_date}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                                <Button asChild className="h-11 gap-2 rounded-full px-6 font-bold shadow-none">
                                    <Link
                                        href={
                                            confirmedTrip.track_url ||
                                            `/my-account?tab=rentals&highlight=${encodeURIComponent(confirmedTrip.reference_code)}`
                                        }
                                        onClick={closeBookingDialog}
                                    >
                                        <Activity className="h-4 w-4" />
                                        <span>Track Live Progress</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-11 rounded-full px-5 font-semibold"
                                    onClick={closeBookingDialog}
                                >
                                    Done
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <DialogHeader>
                                <DialogTitle>Book {bookingTarget?.models}</DialogTitle>
                                <DialogDescription>
                                    Submit your trip details and Sky Net Rent A Car will confirm availability immediately.
                                </DialogDescription>
                            </DialogHeader>

                            {user && (
                                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                    <span>
                                        Booking as <strong>{user.name}</strong> · Live trip status will appear in My Account
                                    </span>
                                </div>
                            )}

                            <form onSubmit={submitBooking} className="space-y-4">
                                {targetRoutes.length > 0 && (
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-semibold">Select Route Package</label>
                                        <Select value={selectedRouteId} onValueChange={handleRouteSelect}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Choose route or custom" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {targetRoutes.map((r) => (
                                                    <SelectItem key={r.id} value={String(r.id)}>
                                                        {r.fromLocation} → {r.toLocation} (৳{r.oneWayFare.toLocaleString()})
                                                    </SelectItem>
                                                ))}
                                                <SelectItem value="custom">Custom Route (Enter From &amp; To)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-2">
                                    <Button
                                        type="button"
                                        variant={tripType === 'one_way' ? 'default' : 'outline'}
                                        onClick={() => handleTripTypeChange('one_way')}
                                        aria-pressed={tripType === 'one_way'}
                                        className="min-h-11 rounded-xl text-sm font-semibold"
                                    >
                                        One Way
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={tripType === 'round_trip' ? 'default' : 'outline'}
                                        onClick={() => handleTripTypeChange('round_trip')}
                                        aria-pressed={tripType === 'round_trip'}
                                        className="min-h-11 rounded-xl text-sm font-semibold"
                                    >
                                        Round Trip
                                    </Button>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label htmlFor="rental-fromLocation" className="text-sm font-semibold">
                                            From
                                        </label>
                                        <Input
                                            required
                                            id="rental-fromLocation"
                                            className="min-h-12 rounded-xl text-base"
                                            value={fromLocation}
                                            onChange={(e) => setFromLocation(e.target.value)}
                                            placeholder="Porabari Bazar, Gazipur"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label htmlFor="rental-toLocation" className="text-sm font-semibold">
                                            To
                                        </label>
                                        <Input
                                            required
                                            id="rental-toLocation"
                                            className="min-h-12 rounded-xl text-base"
                                            value={toLocation}
                                            onChange={(e) => setToLocation(e.target.value)}
                                            placeholder="Dhaka Airport / Destination"
                                        />
                                    </div>
                                </div>

                                <div className="bg-muted/50 flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm">
                                    <span className="text-muted-foreground font-medium">Estimated Fare</span>
                                    <span className="text-primary font-mono text-base font-extrabold">
                                        {fareAmount > 0 ? `৳ ${fareAmount.toLocaleString()}` : 'Quote on Call'}
                                    </span>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label htmlFor="rental-fullName" className="text-sm font-semibold">
                                            Full Name
                                        </label>
                                        <Input
                                            required
                                            id="rental-fullName"
                                            className="min-h-12 rounded-xl text-base"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            placeholder="e.g. Md. Karim"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label htmlFor="rental-phone" className="text-sm font-semibold">
                                            Phone Number
                                        </label>
                                        <Input
                                            required
                                            id="rental-phone"
                                            className="min-h-12 rounded-xl text-base"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="+880 17..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold">Pickup Date (Optional)</label>
                                    <DatePicker value={preferredDate} onChange={setPreferredDate} placeholder="Select pickup date" />
                                </div>

                                <DialogFooter>
                                    <Button type="button" variant="outline" className="min-h-11 rounded-xl" onClick={closeBookingDialog}>
                                        Cancel
                                    </Button>
                                    <Button type="submit" className="min-h-11 gap-1.5 rounded-xl font-bold" disabled={submitting}>
                                        {submitting ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                <span>Submitting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Confirm Booking</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </>
                                        )}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
