import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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

interface RentalVehicle {
    id: string;
    category: 'Private Car' | 'Noah Microbus' | 'HiAce Van' | 'SUV';
    seatGroup: '4' | '7-8' | '11-14';
    bengali: string;
    models: string;
    passengers: string;
    luggage: string;
    image: string;
    desc: string;
    suitable: string;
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

type VehicleCategoryFilter = 'all' | RentalVehicle['category'];
type SeatFilter = 'all' | RentalVehicle['seatGroup'];

export default function RentCarIndex() {
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState<VehicleCategoryFilter>('all');
    const [seatFilter, setSeatFilter] = useState<SeatFilter>('all');

    const [bookingTarget, setBookingTarget] = useState<RentalVehicle | null>(null);
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [pickupLocation, setPickupLocation] = useState('Porabari Bazar, Gazipur');
    const [preferredDate, setPreferredDate] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSelectBookingMode = () => {
        router.visit('/#booking');
    };

    const filteredCars = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return RENTAL_VEHICLES.filter((car) => {
            const matchesSearch =
                !q ||
                car.models.toLowerCase().includes(q) ||
                car.category.toLowerCase().includes(q) ||
                car.desc.toLowerCase().includes(q) ||
                car.suitable.toLowerCase().includes(q);
            const matchesCategory = category === 'all' || car.category === category;
            const matchesSeats = seatFilter === 'all' || car.seatGroup === seatFilter;
            return matchesSearch && matchesCategory && matchesSeats;
        });
    }, [searchQuery, category, seatFilter]);

    const hasActiveFilters = searchQuery.trim() !== '' || category !== 'all' || seatFilter !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setCategory('all');
        setSeatFilter('all');
    };

    const submitBooking = (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookingTarget) return;

        setSubmitting(true);
        router.post(
            '/bookings',
            {
                division: 'rental',
                service_or_vehicle: `${bookingTarget.category} — ${bookingTarget.models}`,
                full_name: fullName,
                phone,
                vehicle_model_or_pickup: pickupLocation,
                preferred_date: preferredDate || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(`Booking request submitted for ${bookingTarget.models}.`);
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

                    {/* Hero Header */}
                    <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8 lg:pt-14">
                        <div className="max-w-2xl space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="bg-primary h-4 w-1 rounded-full" />
                                <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                                    SKY NET RENT A CAR — PORABARI BAZAR, GAZIPUR
                                </span>
                            </div>
                            <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                                Available <span className="text-primary">Rent Car</span> List.
                            </h1>
                            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                Chauffeur-driven sedans, family Noah microbuses, corporate HiAce vans, and VIP SUVs — every car is mechanically inspected at Bismillah Automobile before dispatch.
                            </p>
                        </div>

                        {/* Clean shadcn/ui Filter Bar */}
                        <Card className="mt-8 border-border bg-card shadow-xs">
                            <CardContent className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                                <div className="relative w-full lg:max-w-sm">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search Premio, Noah, HiAce, airport..."
                                        className="h-10 pl-10 text-sm"
                                    />
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {(['all', 'Private Car', 'Noah Microbus', 'HiAce Van', 'SUV'] as const).map((tab) => (
                                        <Button
                                            key={tab}
                                            size="sm"
                                            variant={category === tab ? 'default' : 'outline'}
                                            onClick={() => setCategory(tab)}
                                            className="h-9 rounded-full px-4 text-xs font-semibold sm:text-sm"
                                        >
                                            {tab === 'all' ? 'All Cars' : tab}
                                        </Button>
                                    ))}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Select value={seatFilter} onValueChange={(v) => setSeatFilter(v as SeatFilter)}>
                                        <SelectTrigger className="h-9 w-[160px] text-xs sm:text-sm">
                                            <SelectValue placeholder="Seating" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Capacities</SelectItem>
                                            <SelectItem value="4">4–6 Passengers</SelectItem>
                                            <SelectItem value="7-8">7–8 Passengers</SelectItem>
                                            <SelectItem value="11-14">11–14 Passengers</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {hasActiveFilters && (
                                        <Button variant="ghost" size="sm" onClick={resetFilters} className="h-9 gap-1.5 text-xs">
                                            <RotateCcw className="h-3.5 w-3.5" />
                                            <span>Reset</span>
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    {/* Cars Grid */}
                    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                        <div className="mb-5 flex items-center justify-between text-xs text-muted-foreground sm:text-sm">
                            <span>
                                Showing <strong className="text-foreground">{filteredCars.length}</strong> of{' '}
                                <strong className="text-foreground">{RENTAL_VEHICLES.length}</strong> vehicles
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
                                                onClick={() => setBookingTarget(car)}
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
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Book {bookingTarget?.models}</DialogTitle>
                        <DialogDescription>
                            Submit your trip details and Sky Net Rent A Car will confirm availability immediately.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitBooking} className="space-y-4">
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
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Pickup Location</label>
                            <Input
                                required
                                value={pickupLocation}
                                onChange={(e) => setPickupLocation(e.target.value)}
                                placeholder="Porabari Bazar, Gazipur"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Preferred Date (Optional)</label>
                            <Input
                                type="date"
                                value={preferredDate}
                                onChange={(e) => setPreferredDate(e.target.value)}
                            />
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
