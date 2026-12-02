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
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Car,
    Luggage,
    MapPin,
    Phone,
    RotateCcw,
    Search,
    Snowflake,
    Users,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

export interface RentalVehicle {
    id: number | string;
    slug?: string;
    category: 'Private Car' | 'Noah Microbus' | 'HiAce Van' | 'SUV';
    seatGroup: '4' | '7-8' | '11-14';
    bengali: string;
    models: string;
    passengers: string;
    luggage: string;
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
        image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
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
        image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80',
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
        image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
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
        image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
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
        image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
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

type VehicleCategoryFilter = 'all' | RentalVehicle['category'];

const VALID_CATEGORIES: VehicleCategoryFilter[] = ['all', 'Private Car', 'Noah Microbus', 'HiAce Van', 'SUV'];

function resolveInitialCategory(): VehicleCategoryFilter {
    if (typeof window === 'undefined') return 'all';
    const param = new URLSearchParams(window.location.search).get('category');
    if (param && VALID_CATEGORIES.includes(param as VehicleCategoryFilter)) {
        return param as VehicleCategoryFilter;
    }
    return 'all';
}

export default function RentCarIndex({
    cars = RENTAL_VEHICLES,
    routes = [],
}: {
    cars?: RentalVehicle[];
    routes?: RentCarRouteItem[];
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState<VehicleCategoryFilter>(resolveInitialCategory);

    const [bookingTarget, setBookingTarget] = useState<RentalVehicle | null>(null);
    const [selectedRouteId, setSelectedRouteId] = useState<string>('custom');
    const [fromLocation, setFromLocation] = useState('Porabari Bazar, Gazipur');
    const [toLocation, setToLocation] = useState('');
    const [tripType, setTripType] = useState<'one_way' | 'round_trip'>('one_way');
    const [fareAmount, setFareAmount] = useState<number>(0);
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [preferredDate, setPreferredDate] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const targetRoutes = useMemo(() => {
        if (!bookingTarget) return [];
        return routes.filter((r) => r.rentCarId === null || Number(r.rentCarId) === Number(bookingTarget.id));
    }, [bookingTarget, routes]);

    const openBookingDialog = (car: RentalVehicle) => {
        setBookingTarget(car);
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
            setFareAmount(
                tripType === 'round_trip' ? (found.roundTripFare ?? found.oneWayFare * 2) : found.oneWayFare,
            );
        }
    };

    const handleTripTypeChange = (nextType: 'one_way' | 'round_trip') => {
        setTripType(nextType);
        if (selectedRouteId !== 'custom') {
            const found = targetRoutes.find((r) => String(r.id) === selectedRouteId);
            if (found) {
                setFareAmount(
                    nextType === 'round_trip' ? (found.roundTripFare ?? found.oneWayFare * 2) : found.oneWayFare,
                );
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
                onSuccess: () => {
                    setBookingTarget(null);
                    setFullName('');
                    setPhone('');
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

                <main>
                    {/* Top Breadcrumb */}
                    <div className="border-border bg-muted/30 border-b">
                        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <Link
                                    href="/"
                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 font-medium transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>Home</span>
                                </Link>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-foreground font-semibold">Rent Car</span>
                            </div>

                            <Button variant="outline" size="sm" asChild className="rounded-full">
                                <Link href="/services" className="gap-1.5">
                                    <Wrench className="h-3.5 w-3.5 text-primary" />
                                    <span>Workshop Services</span>
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Compact Header & Filter Strip */}
                    <section className="mx-auto max-w-7xl px-4 pt-6 pb-5 sm:px-6 lg:px-8">
                        <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                    Rent <span className="text-primary">Car</span>
                                </h1>
                                <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                                    Sky Net Rent A Car • Chauffeur-driven fleet in Gazipur
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <div className="relative w-full sm:w-56">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search car..."
                                        className="h-9 pl-8 text-xs sm:text-sm"
                                    />
                                </div>

                                {(['all', 'Private Car', 'Noah Microbus', 'HiAce Van', 'SUV'] as const).map((tab) => (
                                    <Button
                                        key={tab}
                                        size="sm"
                                        variant={category === tab ? 'default' : 'outline'}
                                        onClick={() => setCategory(tab)}
                                        className="h-8 rounded-full px-3.5 text-xs font-semibold"
                                    >
                                        {tab === 'all' ? 'All' : tab}
                                    </Button>
                                ))}

                                {hasActiveFilters && (
                                    <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 gap-1 px-2.5 text-xs">
                                        <RotateCcw className="h-3 w-3" />
                                        <span>Reset</span>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Cars Grid */}
                    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                        <div className="mb-5 flex items-center justify-between text-xs text-muted-foreground sm:text-sm">
                            <span>
                                Showing <strong className="text-foreground">{filteredCars.length}</strong> of{' '}
                                <strong className="text-foreground">{cars.length}</strong> vehicles
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-medium">
                                <MapPin className="h-3.5 w-3.5 text-primary" />
                                <span>24/7 Dispatch from Porabari Bazar</span>
                            </span>
                        </div>

                        {filteredCars.length === 0 ? (
                            <Card className="border-border bg-card py-16 text-center shadow-xs">
                                <CardContent className="space-y-4">
                                    <p className="text-base font-semibold text-foreground">No rental vehicles match your filter.</p>
                                    <Button onClick={resetFilters} variant="outline" className="rounded-full">
                                        Reset All Filters
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {filteredCars.map((car) => (
                                    <Card
                                        key={car.id}
                                        className="group flex flex-col justify-between overflow-hidden rounded-3xl border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                                    >
                                        <div>
                                            <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                                                <img
                                                    src={car.image}
                                                    alt={car.models}
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                                <Badge className="bg-background/90 text-foreground backdrop-blur-md absolute top-3.5 left-3.5 gap-1.5 border-0 shadow-xs">
                                                    <Car className="h-3 w-3 text-primary" />
                                                    <span>{car.category}</span>
                                                </Badge>
                                            </div>

                                            <CardHeader className="space-y-1 pb-3">
                                                <CardTitle className="text-xl font-extrabold">{car.models}</CardTitle>
                                                <CardDescription className="text-primary font-serif text-xs font-medium">
                                                    {car.bengali}
                                                </CardDescription>
                                            </CardHeader>

                                            <CardContent className="space-y-3 pt-0">
                                                <p className="text-sm leading-relaxed text-muted-foreground">{car.desc}</p>
                                                <Separator />
                                                <div className="space-y-2 text-xs text-muted-foreground">
                                                    <div className="flex items-center gap-2">
                                                        <Users className="h-3.5 w-3.5 text-primary" />
                                                        <span className="font-medium text-foreground">{car.passengers}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Luggage className="h-3.5 w-3.5 text-primary" />
                                                        <span>{car.luggage}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Snowflake className="h-3.5 w-3.5 text-primary" />
                                                        <span>Dual AC • Highway Inspected</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </div>

                                        <CardFooter className="flex items-center gap-2.5 pt-2 pb-6">
                                            <Button
                                                onClick={() => openBookingDialog(car)}
                                                className="h-10 flex-1 rounded-full font-semibold"
                                            >
                                                <span>Book Now</span>
                                                <ArrowRight className="ml-1.5 h-4 w-4" />
                                            </Button>
                                            <Button variant="outline" size="icon" asChild className="h-10 w-10 shrink-0 rounded-full" title="Call Sky Net Dispatch">
                                                <a href="tel:+8801723955460">
                                                    <Phone className="h-4 w-4 text-primary" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                <Footer />
            </div>

            {/* Quick Rental Booking Dialog */}
            <Dialog open={Boolean(bookingTarget)} onOpenChange={(open) => !open && setBookingTarget(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-2xl sm:p-7">
                    <DialogHeader>
                        <DialogTitle>Book {bookingTarget?.models}</DialogTitle>
                        <DialogDescription>
                            Submit your trip details and Sky Net Rent A Car will confirm availability immediately.
                        </DialogDescription>
                    </DialogHeader>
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
                                className="h-9 rounded-full text-xs font-semibold"
                            >
                                One Way
                            </Button>
                            <Button
                                type="button"
                                variant={tripType === 'round_trip' ? 'default' : 'outline'}
                                onClick={() => handleTripTypeChange('round_trip')}
                                className="h-9 rounded-full text-xs font-semibold"
                            >
                                Round Trip
                            </Button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">From</label>
                                <Input
                                    required
                                    value={fromLocation}
                                    onChange={(e) => setFromLocation(e.target.value)}
                                    placeholder="Porabari Bazar, Gazipur"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">To</label>
                                <Input
                                    required
                                    value={toLocation}
                                    onChange={(e) => setToLocation(e.target.value)}
                                    placeholder="Dhaka Airport / Destination"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5 text-sm">
                            <span className="font-medium text-muted-foreground">Estimated Fare</span>
                            <span className="font-mono text-base font-extrabold text-primary">
                                {fareAmount > 0 ? `৳ ${fareAmount.toLocaleString()}` : 'Quote on Call'}
                            </span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Full Name</label>
                                <Input
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="e.g. Md. Karim"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Phone Number</label>
                                <Input
                                    required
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
                            <Button type="button" variant="outline" onClick={() => setBookingTarget(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Submitting...' : 'Confirm Booking'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
