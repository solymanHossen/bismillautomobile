import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type RentCarRouteItem, type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowRight, ArrowUp, ExternalLink, Eye, EyeOff, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

interface RentBookingItem {
    id: number;
    referenceCode: string;
    rentCarId: number | null;
    carName: string;
    fromLocation: string;
    toLocation: string;
    tripType: 'one_way' | 'round_trip';
    fareAmount: number;
    customerName: string;
    customerPhone: string;
    pickupDate: string | null;
    pickupTime: string;
    tripStatus: 'pending' | 'confirmed' | 'on_trip' | 'completed' | 'cancelled';
    paymentStatus: 'unpaid' | 'partial' | 'paid';
    notes: string;
    createdAt: string;
}

interface AdminRentCarsProps {
    cars: RentalVehicle[];
    bookings?: RentBookingItem[];
    routes?: RentCarRouteItem[];
    stats?: {
        totalTrips: number;
        activeTrips: number;
        completedTrips: number;
        paidRevenue: number;
        pendingCollection: number;
    };
    initialTab?: 'cars' | 'trips' | 'routes';
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Rent Car', href: '/admin/rent-cars' },
];

function paymentBadgeVariant(status: RentBookingItem['paymentStatus']): 'default' | 'secondary' | 'outline' {
    if (status === 'paid') return 'default';
    if (status === 'partial') return 'secondary';
    return 'outline';
}

export default function AdminRentCars({
    cars,
    bookings = [],
    routes = [],
    stats = { totalTrips: 0, activeTrips: 0, completedTrips: 0, paidRevenue: 0, pendingCollection: 0 },
    initialTab = 'cars',
}: AdminRentCarsProps) {
    const [activeTab, setActiveTab] = useState<'cars' | 'trips' | 'routes'>(initialTab);

    // Cars tab state
    const [deleteCarTarget, setDeleteCarTarget] = useState<RentalVehicle | null>(null);

    // Bookings tab state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | RentBookingItem['tripStatus']>('all');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

    // New / Edit Booking modal state
    const [tripDialogOpen, setTripDialogOpen] = useState(false);
    const [editingTrip, setEditingTrip] = useState<RentBookingItem | null>(null);
    const [selectedCarId, setSelectedCarId] = useState<string>('');
    const [selectedRouteId, setSelectedRouteId] = useState<string>('custom');
    const [fromLocation, setFromLocation] = useState('Porabari Bazar, Gazipur');
    const [toLocation, setToLocation] = useState('');
    const [tripType, setTripType] = useState<'one_way' | 'round_trip'>('one_way');
    const [fareAmount, setFareAmount] = useState<string>('0');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [pickupDate, setPickupDate] = useState('');
    const [tripStatus, setTripStatus] = useState<RentBookingItem['tripStatus']>('confirmed');
    const [paymentStatus, setPaymentStatus] = useState<RentBookingItem['paymentStatus']>('unpaid');
    const [submitting, setSubmitting] = useState(false);

    // New Route modal state
    const [routeDialogOpen, setRouteDialogOpen] = useState(false);
    const [deleteRouteTarget, setDeleteRouteTarget] = useState<RentCarRouteItem | null>(null);
    const [routeCarId, setRouteCarId] = useState<string>('all');
    const [routeFrom, setRouteFrom] = useState('Porabari Bazar, Gazipur');
    const [routeTo, setRouteTo] = useState('');
    const [oneWayFare, setOneWayFare] = useState('');
    const [roundTripFare, setRoundTripFare] = useState('');
    const [estimatedDuration, setEstimatedDuration] = useState('');

    // Cars handlers
    const handleToggleCar = (car: RentalVehicle) => {
        router.patch(`/admin/rent-cars/${car.id}/toggle`, {}, { preserveScroll: true });
    };

    const handleMoveCar = (car: RentalVehicle, direction: 'up' | 'down') => {
        router.patch(`/admin/rent-cars/${car.id}/move`, { direction }, { preserveScroll: true });
    };

    const handleDeleteCar = () => {
        if (!deleteCarTarget) return;
        router.delete(`/admin/rent-cars/${deleteCarTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteCarTarget(null),
        });
    };

    // Bookings handlers
    const filteredBookings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return bookings.filter((b) => {
            const matchesStatus = statusFilter === 'all' || b.tripStatus === statusFilter;
            const matchesSearch =
                !q ||
                b.referenceCode.toLowerCase().includes(q) ||
                b.customerName.toLowerCase().includes(q) ||
                b.customerPhone.toLowerCase().includes(q) ||
                b.carName.toLowerCase().includes(q) ||
                b.fromLocation.toLowerCase().includes(q) ||
                b.toLocation.toLowerCase().includes(q);
            return matchesStatus && matchesSearch;
        });
    }, [bookings, searchQuery, statusFilter]);

    const allFilteredSelected =
        filteredBookings.length > 0 && filteredBookings.every((b) => selectedIds.includes(b.id));

    const toggleSelectAll = (checked: boolean) => {
        setSelectedIds(checked ? filteredBookings.map((b) => b.id) : []);
    };

    const toggleSelectOne = (id: number, checked: boolean) => {
        setSelectedIds((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((item) => item !== id)));
    };

    const runBulkAction = (
        action: 'confirm' | 'on_trip' | 'complete' | 'cancel' | 'mark_paid' | 'mark_unpaid' | 'delete',
    ) => {
        if (selectedIds.length === 0) return;
        router.post(
            '/admin/rent-bookings/bulk',
            { ids: selectedIds, action },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds([]);
                    setBulkDeleteOpen(false);
                },
            },
        );
    };

    const openNewTrip = () => {
        setEditingTrip(null);
        setSelectedCarId(cars[0] ? String(cars[0].id) : '');
        setSelectedRouteId('custom');
        setFromLocation('Porabari Bazar, Gazipur');
        setToLocation('');
        setTripType('one_way');
        setFareAmount('2500');
        setCustomerName('');
        setCustomerPhone('');
        setPickupDate('');
        setTripStatus('confirmed');
        setPaymentStatus('unpaid');
        setTripDialogOpen(true);
    };

    const openEditTrip = (trip: RentBookingItem) => {
        setEditingTrip(trip);
        setSelectedCarId(trip.rentCarId ? String(trip.rentCarId) : '');
        setFromLocation(trip.fromLocation);
        setToLocation(trip.toLocation);
        setTripType(trip.tripType);
        setFareAmount(String(trip.fareAmount));
        setCustomerName(trip.customerName);
        setCustomerPhone(trip.customerPhone);
        setPickupDate(trip.pickupDate ?? '');
        setTripStatus(trip.tripStatus);
        setPaymentStatus(trip.paymentStatus);
        setTripDialogOpen(true);
    };

    const handlePresetRoute = (routeId: string) => {
        setSelectedRouteId(routeId);
        const found = routes.find((r) => String(r.id) === routeId);
        if (found) {
            setFromLocation(found.fromLocation);
            setToLocation(found.toLocation);
            const fare = tripType === 'round_trip' ? (found.roundTripFare ?? found.oneWayFare * 2) : found.oneWayFare;
            setFareAmount(String(fare));
            if (found.rentCarId) setSelectedCarId(String(found.rentCarId));
        }
    };

    const submitTrip = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        const selectedCar = cars.find((c) => String(c.id) === selectedCarId);
        const payload = {
            rent_car_id: selectedCar ? Number(selectedCar.id) : null,
            car_name: selectedCar?.models ?? 'Custom Vehicle',
            from_location: fromLocation,
            to_location: toLocation,
            trip_type: tripType,
            fare_amount: Number(fareAmount || 0),
            customer_name: customerName,
            customer_phone: customerPhone,
            pickup_date: pickupDate || null,
            trip_status: tripStatus,
            payment_status: paymentStatus,
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => setTripDialogOpen(false),
            onError: (errors: Record<string, string>) => {
                const first = Object.values(errors)[0];
                if (first) toast.error(String(first));
            },
            onFinish: () => setSubmitting(false),
        };

        if (editingTrip) {
            router.put(`/admin/rent-bookings/${editingTrip.id}`, payload, options);
        } else {
            router.post('/admin/rent-bookings', payload, options);
        }
    };

    const quickUpdateTrip = (
        trip: RentBookingItem,
        patch: Partial<{ trip_status: RentBookingItem['tripStatus']; payment_status: RentBookingItem['paymentStatus'] }>,
    ) => {
        router.put(`/admin/rent-bookings/${trip.id}`, patch, { preserveScroll: true });
    };

    const deleteTrip = (trip: RentBookingItem) => {
        router.delete(`/admin/rent-bookings/${trip.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelectedIds((prev) => prev.filter((id) => id !== trip.id)),
        });
    };

    const submitRoute = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            '/admin/rent-bookings/routes',
            {
                rent_car_id: routeCarId === 'all' ? null : Number(routeCarId),
                from_location: routeFrom,
                to_location: routeTo,
                one_way_fare: Number(oneWayFare || 0),
                round_trip_fare: roundTripFare ? Number(roundTripFare) : null,
                estimated_duration: estimatedDuration || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRouteDialogOpen(false);
                    setRouteTo('');
                    setOneWayFare('');
                    setRoundTripFare('');
                    setEstimatedDuration('');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Rent Car Management" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">Rent Car</CardTitle>
                                <Badge variant="secondary" className="font-mono text-xs">
                                    Paid ৳{stats.paidRevenue.toLocaleString()} • Due ৳{stats.pendingCollection.toLocaleString()}
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Manage all cars, trip bookings, From → To routes, and fares in one place.
                            </CardDescription>

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                <Button
                                    size="sm"
                                    variant={activeTab === 'cars' ? 'default' : 'outline'}
                                    onClick={() => setActiveTab('cars')}
                                    className="h-9 rounded-full px-4 text-xs font-semibold sm:text-sm"
                                >
                                    Cars ({cars.length})
                                </Button>
                                <Button
                                    size="sm"
                                    variant={activeTab === 'trips' ? 'default' : 'outline'}
                                    onClick={() => setActiveTab('trips')}
                                    className="h-9 rounded-full px-4 text-xs font-semibold sm:text-sm"
                                >
                                    Bookings ({bookings.length})
                                </Button>
                                <Button
                                    size="sm"
                                    variant={activeTab === 'routes' ? 'default' : 'outline'}
                                    onClick={() => setActiveTab('routes')}
                                    className="h-9 rounded-full px-4 text-xs font-semibold sm:text-sm"
                                >
                                    Routes &amp; Fares ({routes.length})
                                </Button>
                            </div>
                        </div>

                        <div className="self-start sm:self-center">
                            {activeTab === 'cars' && (
                                <Button asChild className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm">
                                    <Link href="/admin/rent-cars/create">
                                        <Plus className="h-4 w-4" />
                                        <span>Add Car</span>
                                    </Link>
                                </Button>
                            )}
                            {activeTab === 'trips' && (
                                <Button onClick={openNewTrip} className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm">
                                    <Plus className="h-4 w-4" />
                                    <span>New Booking</span>
                                </Button>
                            )}
                            {activeTab === 'routes' && (
                                <Button onClick={() => setRouteDialogOpen(true)} className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm">
                                    <Plus className="h-4 w-4" />
                                    <span>Add Route</span>
                                </Button>
                            )}
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="p-6">
                        {/* TAB 1: CARS */}
                        {activeTab === 'cars' && (
                            <div className="space-y-3">
                                {cars.map((car, index) => (
                                    <div
                                        key={car.id}
                                        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-4">
                                            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                                <img src={car.image} alt={car.models} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-base font-bold text-foreground">{car.models}</span>
                                                    <Badge variant="outline">{car.category}</Badge>
                                                    <Badge variant={car.isActive ? 'default' : 'secondary'}>
                                                        {car.isActive ? 'Active' : 'Hidden'}
                                                    </Badge>
                                                </div>
                                                <p className="line-clamp-1 text-sm text-muted-foreground">{car.desc}</p>
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    <span>{car.passengers}</span>
                                                    <span>•</span>
                                                    <span>{car.luggage}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                disabled={index === 0}
                                                onClick={() => handleMoveCar(car, 'up')}
                                                title="Move Up"
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                disabled={index === cars.length - 1}
                                                onClick={() => handleMoveCar(car, 'down')}
                                                title="Move Down"
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button variant="outline" size="sm" onClick={() => handleToggleCar(car)} className="h-9 gap-1.5 px-3.5">
                                                {car.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{car.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            {car.isActive && (
                                                <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 px-3.5">
                                                    <a href="/rent-car" target="_blank" rel="noreferrer">
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>View</span>
                                                    </a>
                                                </Button>
                                            )}
                                            <Button variant="secondary" size="sm" asChild className="h-9 gap-1.5 px-3.5">
                                                <Link href={`/admin/rent-cars/${car.id}/edit`}>
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
                                                onClick={() => setDeleteCarTarget(car)}
                                                title="Delete Rent Car"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* TAB 2: BOOKINGS */}
                        {activeTab === 'trips' && (
                            <div className="space-y-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="relative w-full sm:max-w-xs">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search car, route, name, phone..."
                                            className="h-9 pl-9 text-sm"
                                        />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {(['all', 'pending', 'confirmed', 'on_trip', 'completed', 'cancelled'] as const).map((st) => (
                                            <Button
                                                key={st}
                                                size="sm"
                                                variant={statusFilter === st ? 'default' : 'outline'}
                                                onClick={() => setStatusFilter(st)}
                                                className="h-8 rounded-full px-3 text-xs capitalize"
                                            >
                                                {st.replace('_', ' ')}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {filteredBookings.length === 0 ? (
                                    <div className="py-14 text-center text-sm text-muted-foreground">
                                        No bookings yet. Click <strong>New Booking</strong> to add one, or customer requests from Rent Car will appear here.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {/* Select All & Bulk Actions */}
                                        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-3.5 lg:flex-row lg:items-center lg:justify-between">
                                            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                                                <Checkbox
                                                    checked={allFilteredSelected}
                                                    onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))}
                                                />
                                                <span>Select All ({filteredBookings.length})</span>
                                                {selectedIds.length > 0 && <Badge className="ml-1">{selectedIds.length} selected</Badge>}
                                            </label>

                                            {selectedIds.length > 0 && (
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <Button size="sm" onClick={() => runBulkAction('confirm')} className="h-8 rounded-full px-3 text-xs font-semibold">
                                                        Confirm
                                                    </Button>
                                                    <Button size="sm" variant="secondary" onClick={() => runBulkAction('on_trip')} className="h-8 rounded-full px-3 text-xs font-semibold">
                                                        On Trip
                                                    </Button>
                                                    <Button size="sm" variant="secondary" onClick={() => runBulkAction('complete')} className="h-8 rounded-full px-3 text-xs font-semibold">
                                                        Complete
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => runBulkAction('mark_paid')} className="h-8 rounded-full px-3 text-xs font-semibold">
                                                        Mark Paid
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => runBulkAction('mark_unpaid')} className="h-8 rounded-full px-3 text-xs font-semibold">
                                                        Mark Unpaid
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => runBulkAction('cancel')} className="h-8 rounded-full px-3 text-xs font-semibold">
                                                        Cancel
                                                    </Button>
                                                    <Button size="sm" variant="destructive" onClick={() => setBulkDeleteOpen(true)} className="h-8 rounded-full px-3 text-xs font-semibold">
                                                        Delete
                                                    </Button>
                                                    <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])} className="h-8 px-2.5 text-xs">
                                                        Clear
                                                    </Button>
                                                </div>
                                            )}
                                        </div>

                                        {filteredBookings.map((trip) => {
                                            const isSelected = selectedIds.includes(trip.id);
                                            return (
                                                <div
                                                    key={trip.id}
                                                    className={`flex flex-col gap-4 rounded-2xl border p-4 transition-colors xl:flex-row xl:items-center xl:justify-between ${
                                                        isSelected ? 'border-primary/50 bg-primary/5' : 'border-border bg-card hover:bg-muted/20'
                                                    }`}
                                                >
                                                    <div className="flex min-w-0 items-start gap-3">
                                                        <Checkbox
                                                            checked={isSelected}
                                                            onCheckedChange={(checked) => toggleSelectOne(trip.id, Boolean(checked))}
                                                            className="mt-1"
                                                            aria-label={`Select trip ${trip.referenceCode}`}
                                                        />
                                                        <div className="min-w-0 space-y-1.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="font-mono text-xs font-bold text-primary">{trip.referenceCode}</span>
                                                                <span className="text-base font-bold text-foreground">{trip.carName}</span>
                                                                <Badge variant="outline" className="text-xs capitalize">
                                                                    {trip.tripType.replace('_', ' ')}
                                                                </Badge>
                                                                <Badge variant={paymentBadgeVariant(trip.paymentStatus)} className="text-xs capitalize">
                                                                    {trip.paymentStatus}
                                                                </Badge>
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-foreground">
                                                                <MapPin className="h-3.5 w-3.5 text-primary" />
                                                                <span>{trip.fromLocation}</span>
                                                                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                                                                <span>{trip.toLocation}</span>
                                                            </div>

                                                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                                <span className="font-semibold text-foreground">{trip.customerName}</span>
                                                                <span>•</span>
                                                                <span>{trip.customerPhone}</span>
                                                                {trip.pickupDate && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span>Date: {trip.pickupDate}</span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                                        <div className="rounded-xl bg-muted/50 px-3.5 py-1.5 font-mono text-sm font-extrabold text-primary">
                                                            ৳ {trip.fareAmount.toLocaleString()}
                                                        </div>

                                                        <Select
                                                            value={trip.tripStatus}
                                                            onValueChange={(val) =>
                                                                quickUpdateTrip(trip, { trip_status: val as RentBookingItem['tripStatus'] })
                                                            }
                                                        >
                                                            <SelectTrigger className="h-9 w-[130px] text-xs capitalize">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="pending">Pending</SelectItem>
                                                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                                                <SelectItem value="on_trip">On Trip</SelectItem>
                                                                <SelectItem value="completed">Completed</SelectItem>
                                                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                                            </SelectContent>
                                                        </Select>

                                                        <Select
                                                            value={trip.paymentStatus}
                                                            onValueChange={(val) =>
                                                                quickUpdateTrip(trip, { payment_status: val as RentBookingItem['paymentStatus'] })
                                                            }
                                                        >
                                                            <SelectTrigger className="h-9 w-[110px] text-xs capitalize">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="unpaid">Unpaid</SelectItem>
                                                                <SelectItem value="partial">Partial</SelectItem>
                                                                <SelectItem value="paid">Paid</SelectItem>
                                                            </SelectContent>
                                                        </Select>

                                                        <Button variant="secondary" size="sm" onClick={() => openEditTrip(trip)} className="h-9 gap-1.5">
                                                            <Pencil className="h-3.5 w-3.5" />
                                                            <span>Edit</span>
                                                        </Button>

                                                        <Button
                                                            variant="destructive"
                                                            size="icon"
                                                            className="h-9 w-9"
                                                            onClick={() => deleteTrip(trip)}
                                                            title="Delete trip"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 3: ROUTES & FARES */}
                        {activeTab === 'routes' && (
                            <div className="space-y-3">
                                {routes.map((r) => (
                                    <div
                                        key={r.id}
                                        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge variant="secondary">{r.carName}</Badge>
                                                {r.estimatedDuration && <span className="text-xs text-muted-foreground">{r.estimatedDuration}</span>}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-1.5 text-base font-bold text-foreground">
                                                <span>{r.fromLocation}</span>
                                                <ArrowRight className="h-4 w-4 text-primary" />
                                                <span>{r.toLocation}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                                            <div className="text-right">
                                                <div className="font-mono text-sm font-extrabold text-primary">
                                                    One Way: ৳ {r.oneWayFare.toLocaleString()}
                                                </div>
                                                {r.roundTripFare && (
                                                    <div className="font-mono text-xs text-muted-foreground">
                                                        Round Trip: ৳ {r.roundTripFare.toLocaleString()}
                                                    </div>
                                                )}
                                            </div>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
                                                onClick={() => setDeleteRouteTarget(r)}
                                                title="Delete Route Fare"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Delete Car Confirmation */}
            <Dialog open={Boolean(deleteCarTarget)} onOpenChange={(open) => !open && setDeleteCarTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Remove Rent Car</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove <strong>{deleteCarTarget?.models}</strong> from the rental fleet?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteCarTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteCar}>
                            Remove Car
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* New / Edit Booking Modal */}
            <Dialog open={tripDialogOpen} onOpenChange={setTripDialogOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingTrip ? `Edit Booking ${editingTrip.referenceCode}` : 'New Rent Booking'}</DialogTitle>
                        <DialogDescription>Select the car, From → To route, fare (৳), and customer details.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitTrip} className="space-y-4">
                        {!editingTrip && routes.length > 0 && (
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Quick Route Preset (Optional)</label>
                                <Select value={selectedRouteId} onValueChange={handlePresetRoute}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose route preset or custom" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {routes.map((r) => (
                                            <SelectItem key={r.id} value={String(r.id)}>
                                                {r.carName}: {r.fromLocation} → {r.toLocation} (৳{r.oneWayFare.toLocaleString()})
                                            </SelectItem>
                                        ))}
                                        <SelectItem value="custom">Custom Route</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Select Car</label>
                                <Select value={selectedCarId} onValueChange={setSelectedCarId} disabled={Boolean(editingTrip)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose vehicle" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {cars.map((c) => (
                                            <SelectItem key={c.id} value={String(c.id)}>
                                                {c.models}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Trip Type</label>
                                <Select value={tripType} onValueChange={(v) => setTripType(v as 'one_way' | 'round_trip')}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="one_way">One Way</SelectItem>
                                        <SelectItem value="round_trip">Round Trip</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">From</label>
                                <Input required value={fromLocation} onChange={(e) => setFromLocation(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">To</label>
                                <Input required value={toLocation} onChange={(e) => setToLocation(e.target.value)} placeholder="Destination" />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Customer Name</label>
                                <Input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} disabled={Boolean(editingTrip)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Phone</label>
                                <Input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} disabled={Boolean(editingTrip)} />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Fare (৳)</label>
                                <Input type="number" min={0} required value={fareAmount} onChange={(e) => setFareAmount(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Pickup Date</label>
                                <DatePicker value={pickupDate} onChange={setPickupDate} placeholder="Select date" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Payment</label>
                                <Select value={paymentStatus} onValueChange={(v) => setPaymentStatus(v as RentBookingItem['paymentStatus'])}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="unpaid">Unpaid</SelectItem>
                                        <SelectItem value="partial">Partial</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setTripDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : editingTrip ? 'Update Booking' : 'Save Booking'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add Route Fare Modal */}
            <Dialog open={routeDialogOpen} onOpenChange={setRouteDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add From → To Route Fare</DialogTitle>
                        <DialogDescription>Set standard one-way and round-trip fares (৳) for any vehicle.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitRoute} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Vehicle</label>
                            <Select value={routeCarId} onValueChange={setRouteCarId}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Vehicles</SelectItem>
                                    {cars.map((c) => (
                                        <SelectItem key={c.id} value={String(c.id)}>
                                            {c.models}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">From</label>
                                <Input required value={routeFrom} onChange={(e) => setRouteFrom(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">To</label>
                                <Input required value={routeTo} onChange={(e) => setRouteTo(e.target.value)} placeholder="Dhaka Airport" />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">One Way Fare (৳)</label>
                                <Input type="number" min={0} required value={oneWayFare} onChange={(e) => setOneWayFare(e.target.value)} placeholder="2500" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Round Trip (৳)</label>
                                <Input type="number" min={0} value={roundTripFare} onChange={(e) => setRoundTripFare(e.target.value)} placeholder="4200" />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Estimated Duration (Optional)</label>
                            <Input value={estimatedDuration} onChange={(e) => setEstimatedDuration(e.target.value)} placeholder="1.5 Hours" />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setRouteDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Save Route Fare</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Bulk Delete Confirmation */}
            <Dialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Selected Bookings</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{selectedIds.length}</strong> selected booking(s)?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setBulkDeleteOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={() => runBulkAction('delete')}>
                            Delete {selectedIds.length} Booking(s)
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Route Fare Confirmation */}
            <Dialog open={Boolean(deleteRouteTarget)} onOpenChange={(open) => !open && setDeleteRouteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Route Fare</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete the route{' '}
                            <strong>
                                {deleteRouteTarget?.fromLocation} → {deleteRouteTarget?.toLocation}
                            </strong>{' '}
                            ({deleteRouteTarget?.carName})?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteRouteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (!deleteRouteTarget) return;
                                router.delete(`/admin/rent-bookings/routes/${deleteRouteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteRouteTarget(null),
                                });
                            }}
                        >
                            Delete Route
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
