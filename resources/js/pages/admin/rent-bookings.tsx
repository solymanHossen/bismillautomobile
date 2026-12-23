import { PosReceiptModal, type PosReceiptData } from '@/components/admin/pos-receipt-modal';
import {
    PosInvoiceEmailModal,
    QuickPosBillModal,
    type LinkedPosInvoice,
    type QuickPosBillSource,
} from '@/components/admin/quick-pos-bill-modal';
import { CountFilterButton } from '@/components/dashboard/count-filter-button';
import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { countItemsBy } from '@/lib/filter-counts';
import { type RentCarRouteItem, type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Mail, MailCheck, MapPin, MessageCircle, Pencil, Plus, Printer, Receipt, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
    fuelCost?: number;
    tollCost?: number;
    driverAllowance?: number;
    tripExpense?: number;
    netTripProfit?: number;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    pickupDate: string | null;
    pickupTime: string;
    tripStatus: 'pending' | 'confirmed' | 'on_trip' | 'completed' | 'cancelled';
    paymentStatus: 'unpaid' | 'partial' | 'paid';
    notes: string;
    createdAt: string;
}

interface AdminRentBookingsProps {
    bookings: RentBookingItem[];
    linkedInvoices?: Record<number, LinkedPosInvoice>;
    cars: RentalVehicle[];
    routes: RentCarRouteItem[];
    stats: {
        totalTrips: number;
        activeTrips: number;
        completedTrips: number;
        paidRevenue: number;
        pendingCollection: number;
    };
}

function buildRentBillSource(trip: RentBookingItem): QuickPosBillSource {
    const tripLabel = trip.tripType === 'round_trip' ? 'Round Trip' : 'One Way';

    return {
        sourceType: 'rent_booking',
        sourceId: trip.id,
        referenceCode: trip.referenceCode,
        sourceLabel: 'Rent',
        customerName: trip.customerName,
        customerPhone: trip.customerPhone,
        customerEmail: trip.customerEmail ?? '',
        discount: 0,
        alreadyPaid: trip.paymentStatus === 'paid',
        items: [
            {
                productId: null,
                itemType: 'rental',
                itemName: `${trip.carName} — ${trip.fromLocation} → ${trip.toLocation} (${tripLabel})`,
                sku: trip.referenceCode,
                unitPrice: trip.fareAmount,
                quantity: 1,
                deductStock: false,
            },
        ],
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Rent Bookings & Fares', href: '/admin/rent-bookings' },
];

function paymentBadgeVariant(status: RentBookingItem['paymentStatus']): 'default' | 'secondary' | 'outline' {
    if (status === 'paid') return 'default';
    if (status === 'partial') return 'secondary';
    return 'outline';
}

export default function AdminRentBookings({ bookings, linkedInvoices = {}, cars, routes, stats }: AdminRentBookingsProps) {
    const pageProps = usePage<SharedData & { flash?: { posInvoice?: LinkedPosInvoice } }>().props;
    const { auth } = pageProps;
    const canUsePos = auth?.user?.role === 'super-admin' || Boolean(auth?.permissions?.manage_pos_accounts);
    const [billSource, setBillSource] = useState<QuickPosBillSource | null>(null);
    const [receiptInvoice, setReceiptInvoice] = useState<PosReceiptData | null>(null);
    const [emailInvoice, setEmailInvoice] = useState<LinkedPosInvoice | null>(null);
    const lastFlashInvoiceIdRef = useRef<number | null>(null);

    useEffect(() => {
        const flashed = pageProps.flash?.posInvoice;
        if (flashed && flashed.id !== lastFlashInvoiceIdRef.current) {
            lastFlashInvoiceIdRef.current = flashed.id;
            setReceiptInvoice(flashed);
        }
    }, [pageProps.flash?.posInvoice]);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | RentBookingItem['tripStatus']>('all');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

    // New / Edit Trip Dialog
    const [tripDialogOpen, setTripDialogOpen] = useState(false);
    const [editingTrip, setEditingTrip] = useState<RentBookingItem | null>(null);
    const [selectedCarId, setSelectedCarId] = useState<string>('');
    const [selectedRouteId, setSelectedRouteId] = useState<string>('custom');
    const [fromLocation, setFromLocation] = useState('Porabari Bazar, Gazipur');
    const [toLocation, setToLocation] = useState('');
    const [tripType, setTripType] = useState<'one_way' | 'round_trip'>('one_way');
    const [fareAmount, setFareAmount] = useState<string>('0');
    const [fuelCost, setFuelCost] = useState<string>('0');
    const [tollCost, setTollCost] = useState<string>('0');
    const [driverAllowance, setDriverAllowance] = useState<string>('0');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [sendEmail, setSendEmail] = useState(true);
    const [pickupDate, setPickupDate] = useState('');
    const [tripStatus, setTripStatus] = useState<RentBookingItem['tripStatus']>('confirmed');
    const [paymentStatus, setPaymentStatus] = useState<RentBookingItem['paymentStatus']>('unpaid');
    const [submitting, setSubmitting] = useState(false);

    // New Route Fare Dialog
    const [routeDialogOpen, setRouteDialogOpen] = useState(false);
    const [routeCarId, setRouteCarId] = useState<string>('all');
    const [routeFrom, setRouteFrom] = useState('Porabari Bazar, Gazipur');
    const [routeTo, setRouteTo] = useState('');
    const [oneWayFare, setOneWayFare] = useState('');
    const [roundTripFare, setRoundTripFare] = useState('');
    const [estimatedDuration, setEstimatedDuration] = useState('');

    const searchedBookings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return bookings.filter((b) => {
            const matchesSearch =
                !q ||
                b.referenceCode.toLowerCase().includes(q) ||
                b.customerName.toLowerCase().includes(q) ||
                b.customerPhone.toLowerCase().includes(q) ||
                (b.customerEmail ?? '').toLowerCase().includes(q) ||
                b.carName.toLowerCase().includes(q) ||
                b.fromLocation.toLowerCase().includes(q) ||
                b.toLocation.toLowerCase().includes(q);
            return matchesSearch;
        });
    }, [bookings, searchQuery]);
    const statusCounts = useMemo(() => countItemsBy(searchedBookings, (b) => b.tripStatus), [searchedBookings]);
    const filteredBookings = searchedBookings.filter((b) => statusFilter === 'all' || b.tripStatus === statusFilter);

    const openNewTrip = () => {
        setEditingTrip(null);
        setSelectedCarId(cars[0] ? String(cars[0].id) : '');
        setSelectedRouteId('custom');
        setFromLocation('Porabari Bazar, Gazipur');
        setToLocation('');
        setTripType('one_way');
        setFareAmount('2500');
        setFuelCost('0');
        setTollCost('0');
        setDriverAllowance('0');
        setCustomerName('');
        setCustomerPhone('');
        setCustomerEmail('');
        setSendEmail(true);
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
        setFuelCost(String(trip.fuelCost ?? 0));
        setTollCost(String(trip.tollCost ?? 0));
        setDriverAllowance(String(trip.driverAllowance ?? 0));
        setCustomerName(trip.customerName);
        setCustomerPhone(trip.customerPhone);
        setCustomerEmail(trip.customerEmail ?? '');
        setSendEmail(true);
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
            if (found.rentCarId) {
                setSelectedCarId(String(found.rentCarId));
            }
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
            fuel_cost: Number(fuelCost || 0),
            toll_cost: Number(tollCost || 0),
            driver_allowance: Number(driverAllowance || 0),
            customer_name: customerName,
            customer_phone: customerPhone,
            customer_email: customerEmail.trim() || null,
            send_email: Boolean(customerEmail.trim()) && sendEmail,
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

    const allFilteredSelected = filteredBookings.length > 0 && filteredBookings.every((b) => selectedIds.includes(b.id));

    const toggleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedIds(filteredBookings.map((b) => b.id));
        } else {
            setSelectedIds([]);
        }
    };

    const toggleSelectOne = (id: number, checked: boolean) => {
        setSelectedIds((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((item) => item !== id)));
    };

    const runBulkAction = (action: 'confirm' | 'on_trip' | 'complete' | 'cancel' | 'mark_paid' | 'mark_unpaid' | 'delete') => {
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
            <Head title="Rent Bookings" />

            <DashboardPage>
                {/* Main Clean Card */}
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1.5 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <DashboardPageTitle>Rent Bookings ({bookings.length})</DashboardPageTitle>
                            <Badge
                                variant="secondary"
                                className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                            >
                                Paid ৳{stats.paidRevenue.toLocaleString()} • Due ৳{stats.pendingCollection.toLocaleString()}
                            </Badge>
                        </div>
                        <DashboardPageDescription>Track booked cars, From → To routes, fares (৳), and payment status.</DashboardPageDescription>
                    </div>

                    <Button size="comfortable" onClick={openNewTrip} className="gap-1.5 self-start sm:self-center">
                        <Plus className="h-4 w-4" />
                        <span>New Booking</span>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        {/* Search & Status Filter */}
                        <DataListToolbar>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="relative w-full sm:max-w-xs">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        density="comfortable"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search car, route, name, phone..."
                                        className="pl-9"
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {(['all', 'pending', 'confirmed', 'on_trip', 'completed', 'cancelled'] as const).map((st) => (
                                        <CountFilterButton
                                            key={st}
                                            size="comfortable"
                                            active={statusFilter === st}
                                            count={statusCounts[st] ?? 0}
                                            onClick={() => setStatusFilter(st)}
                                            className="capitalize"
                                        >
                                            {st.replace('_', ' ')}
                                        </CountFilterButton>
                                    ))}
                                </div>
                            </div>
                        </DataListToolbar>

                        {filteredBookings.length === 0 ? (
                            <DataListEmpty>
                                No bookings yet. Click <strong>New Booking</strong> to add one, or customer requests from Rent Car will appear here.
                            </DataListEmpty>
                        ) : (
                            <DataList>
                                {/* Select All & Bulk Actions Bar */}
                                <DataListToolbar className="bg-muted/30 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                                        <Checkbox checked={allFilteredSelected} onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))} />
                                        <span>Select All ({filteredBookings.length})</span>
                                        {selectedIds.length > 0 && (
                                            <Badge
                                                variant="soft"
                                                className="ml-1 max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                            >
                                                {selectedIds.length} selected
                                            </Badge>
                                        )}
                                    </label>

                                    {selectedIds.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <Button size="comfortable" variant="default" onClick={() => runBulkAction('confirm')}>
                                                Confirm
                                            </Button>
                                            <Button size="comfortable" variant="secondary" onClick={() => runBulkAction('on_trip')}>
                                                On Trip
                                            </Button>
                                            <Button size="comfortable" variant="secondary" onClick={() => runBulkAction('complete')}>
                                                Complete
                                            </Button>
                                            <Button size="comfortable" variant="outline" onClick={() => runBulkAction('mark_paid')}>
                                                Mark Paid
                                            </Button>
                                            <Button size="comfortable" variant="outline" onClick={() => runBulkAction('mark_unpaid')}>
                                                Mark Unpaid
                                            </Button>
                                            <Button size="comfortable" variant="outline" onClick={() => runBulkAction('cancel')}>
                                                Cancel
                                            </Button>
                                            <Button size="comfortable" variant="destructive" onClick={() => setBulkDeleteOpen(true)}>
                                                Delete
                                            </Button>
                                            <Button size="comfortable" variant="ghost" onClick={() => setSelectedIds([])}>
                                                Clear
                                            </Button>
                                        </div>
                                    )}
                                </DataListToolbar>

                                {filteredBookings.map((trip) => {
                                    const isSelected = selectedIds.includes(trip.id);
                                    const linkedInvoice = linkedInvoices[trip.id] ?? null;
                                    return (
                                        <DataListRow
                                            key={trip.id}
                                            className={`flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between ${
                                                isSelected ? 'bg-primary/5 hover:bg-primary/10' : ''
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
                                                        <span className="text-primary font-mono text-sm font-bold">{trip.referenceCode}</span>
                                                        <span className="text-foreground text-base font-bold">{trip.carName}</span>
                                                        <Badge
                                                            variant="outline"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                        >
                                                            {trip.tripType.replace('_', ' ')}
                                                        </Badge>
                                                        <Badge
                                                            variant={paymentBadgeVariant(trip.paymentStatus)}
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                        >
                                                            {trip.paymentStatus}
                                                        </Badge>
                                                        {linkedInvoice && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setReceiptInvoice(linkedInvoice)}
                                                                className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-xs font-bold transition-colors"
                                                                title="Open printable receipt"
                                                            >
                                                                <Receipt className="h-3 w-3" />
                                                                {linkedInvoice.invoiceCode}
                                                            </button>
                                                        )}
                                                        {linkedInvoice?.emailSentAt && (
                                                            <Badge
                                                                variant="outline"
                                                                className="gap-1 rounded-lg border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                                                            >
                                                                <MailCheck className="h-3 w-3" />
                                                                Emailed
                                                            </Badge>
                                                        )}
                                                    </div>

                                                    <div className="text-foreground flex flex-wrap items-center gap-1.5 text-sm font-medium">
                                                        <MapPin className="text-primary h-3.5 w-3.5" />
                                                        <span>{trip.fromLocation}</span>
                                                        <ArrowRight className="text-muted-foreground h-3.5 w-3.5" />
                                                        <span>{trip.toLocation}</span>
                                                    </div>

                                                    <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                                        <span className="text-foreground font-semibold">{trip.customerName}</span>
                                                        <span>•</span>
                                                        <span>{trip.customerPhone}</span>
                                                        {trip.customerEmail && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                                                    <Mail className="h-3.5 w-3.5" />
                                                                    {trip.customerEmail}
                                                                </span>
                                                            </>
                                                        )}
                                                        {trip.pickupDate && (
                                                            <>
                                                                <span>•</span>
                                                                <span>Date: {trip.pickupDate}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                                                <div className="bg-muted/50 flex flex-col items-end gap-0.5 rounded-xl px-3.5 py-1.5 font-mono">
                                                    <span className="text-primary text-sm font-extrabold">৳ {trip.fareAmount.toLocaleString()}</span>
                                                    {(trip.tripExpense ?? 0) > 0 && (
                                                        <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                                            Net: ৳{' '}
                                                            {(trip.netTripProfit ?? trip.fareAmount - (trip.tripExpense ?? 0)).toLocaleString()}
                                                        </span>
                                                    )}
                                                </div>

                                                <Select
                                                    value={trip.tripStatus}
                                                    onValueChange={(val) =>
                                                        quickUpdateTrip(trip, { trip_status: val as RentBookingItem['tripStatus'] })
                                                    }
                                                >
                                                    <SelectTrigger density="comfortable" className="w-[130px] capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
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
                                                    <SelectTrigger density="comfortable" className="w-[110px] capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                        <SelectItem value="unpaid">Unpaid</SelectItem>
                                                        <SelectItem value="partial">Partial</SelectItem>
                                                        <SelectItem value="paid">Paid</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                {canUsePos && trip.tripStatus !== 'cancelled' && !linkedInvoice && (
                                                    <Button
                                                        type="button"
                                                        variant={trip.paymentStatus !== 'paid' ? 'default' : 'secondary'}
                                                        size="comfortable"
                                                        onClick={() => setBillSource(buildRentBillSource(trip))}
                                                        className="gap-1.5 font-bold"
                                                        title="Open instant POS billing, payment & printable receipt"
                                                    >
                                                        <Receipt className={trip.paymentStatus !== 'paid' ? 'h-3.5 w-3.5' : 'text-primary h-3.5 w-3.5'} />
                                                        <span>{trip.paymentStatus === 'paid' ? 'Generate Receipt' : 'Bill & Receipt'}</span>
                                                    </Button>
                                                )}

                                                {canUsePos && linkedInvoice && (
                                                    <>
                                                        {linkedInvoice.dueAmount > 0 && trip.tripStatus !== 'cancelled' && (
                                                            <Button
                                                                type="button"
                                                                size="comfortable"
                                                                variant="default"
                                                                onClick={() =>
                                                                    router.patch(
                                                                        `/admin/pos/${linkedInvoice.id}/payment`,
                                                                        { paid_amount: linkedInvoice.totalAmount },
                                                                        { preserveScroll: true },
                                                                    )
                                                                }
                                                                className="gap-1 font-bold"
                                                            >
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                                <span>Collect ৳{linkedInvoice.dueAmount.toLocaleString()}</span>
                                                            </Button>
                                                        )}
                                                        <Button
                                                            type="button"
                                                            size="comfortable"
                                                            variant="secondary"
                                                            onClick={() => setReceiptInvoice(linkedInvoice)}
                                                            className="gap-1.5 font-bold"
                                                            title="Print A4 invoice or 80mm POS receipt"
                                                        >
                                                            <Printer className="text-primary h-3.5 w-3.5" />
                                                            <span>Receipt</span>
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="icon-lg"
                                                            variant="outline"
                                                            onClick={() => setEmailInvoice(linkedInvoice)}
                                                            title={linkedInvoice.emailSentAt ? 'Resend receipt email' : 'Email receipt'}
                                                        >
                                                            <Mail className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}

                                                <Button
                                                    variant="outline"
                                                    size="icon-lg"
                                                    asChild
                                                    className="text-emerald-700 dark:text-emerald-400"
                                                    title="Send WhatsApp update"
                                                >
                                                    <a
                                                        href={`https://wa.me/${trip.customerPhone.replace(/[^0-9]/g, '').replace(/^0/, '880')}?text=${encodeURIComponent(
                                                            `Assalamu Alaikum ${trip.customerName}, your Sky Net Rent A Car trip ${trip.referenceCode} (${trip.carName}: ${trip.fromLocation} -> ${trip.toLocation}) is "${trip.tripStatus.toUpperCase()}". Fare: ৳${trip.fareAmount.toLocaleString()}.`,
                                                        )}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        <MessageCircle className="h-4 w-4" />
                                                    </a>
                                                </Button>

                                                <Button variant="secondary" size="comfortable" onClick={() => openEditTrip(trip)} className="gap-1.5">
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Button>

                                                <Button
                                                    aria-label="Delete item"
                                                    variant="destructive"
                                                    size="icon-lg"
                                                    onClick={() => deleteTrip(trip)}
                                                    title="Delete trip"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </DataListRow>
                                    );
                                })}
                            </DataList>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* New / Edit Trip Modal */}
            <Dialog open={tripDialogOpen} onOpenChange={setTripDialogOpen}>
                <DialogContent variant="panel" className="sm:max-w-2xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            {editingTrip ? `Edit Trip ${editingTrip.referenceCode}` : 'Record New Rental Trip'}
                        </DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Select the car, From → To route, fare (৳), and customer details.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitTrip} className="space-y-4">
                        {!editingTrip && routes.length > 0 && (
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Quick Route Preset (Optional)</label>
                                <Select value={selectedRouteId} onValueChange={handlePresetRoute}>
                                    <SelectTrigger density="comfortable">
                                        <SelectValue placeholder="Choose route preset or custom" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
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
                                    <SelectTrigger density="comfortable">
                                        <SelectValue placeholder="Choose vehicle" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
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
                                    <SelectTrigger density="comfortable">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        <SelectItem value="one_way">One Way</SelectItem>
                                        <SelectItem value="round_trip">Round Trip</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">From</label>
                                <Input density="comfortable" required value={fromLocation} onChange={(e) => setFromLocation(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">To</label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={toLocation}
                                    onChange={(e) => setToLocation(e.target.value)}
                                    placeholder="Destination"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Customer Name</label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    disabled={Boolean(editingTrip)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Phone</label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    disabled={Boolean(editingTrip)}
                                />
                            </div>
                        </div>

                        <div className="border-border/70 bg-muted/25 space-y-2 rounded-xl border p-3">
                            <label className="flex items-center gap-1.5 text-sm font-semibold">
                                <Mail className="text-primary h-3.5 w-3.5" />
                                Customer Email (Optional — Confirmation &amp; Billing)
                            </label>
                            <Input
                                density="comfortable"
                                type="email"
                                value={customerEmail}
                                onChange={(e) => setCustomerEmail(e.target.value)}
                                placeholder="customer@example.com"
                                className="bg-background"
                            />
                            {!editingTrip && (
                                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                                    <Checkbox
                                        checked={Boolean(customerEmail.trim()) && sendEmail}
                                        disabled={!customerEmail.trim()}
                                        onCheckedChange={(checked) => setSendEmail(Boolean(checked))}
                                    />
                                    <span className={customerEmail.trim() ? 'text-foreground' : 'text-muted-foreground'}>
                                        Send booking confirmation &amp; fare email automatically
                                    </span>
                                </label>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Fare (৳)</label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    required
                                    value={fareAmount}
                                    onChange={(e) => setFareAmount(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Pickup Date</label>
                                <DatePicker density="comfortable" value={pickupDate} onChange={setPickupDate} placeholder="Select date" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Payment</label>
                                <Select value={paymentStatus} onValueChange={(v) => setPaymentStatus(v as RentBookingItem['paymentStatus'])}>
                                    <SelectTrigger density="comfortable">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        <SelectItem value="unpaid">Unpaid</SelectItem>
                                        <SelectItem value="partial">Partial</SelectItem>
                                        <SelectItem value="paid">Paid</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Fuel Cost (৳)</label>
                                <Input density="comfortable" type="number" min={0} value={fuelCost} onChange={(e) => setFuelCost(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Toll Cost (৳)</label>
                                <Input density="comfortable" type="number" min={0} value={tollCost} onChange={(e) => setTollCost(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Driver Allowance (৳)</label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={driverAllowance}
                                    onChange={(e) => setDriverAllowance(e.target.value)}
                                />
                            </div>
                        </div>

                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setTripDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : editingTrip ? 'Update Trip' : 'Create Trip'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add Route Fare Modal */}
            <Dialog open={routeDialogOpen} onOpenChange={setRouteDialogOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Add From → To Route Fare</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Set standard one-way and round-trip fares (৳) for any vehicle.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitRoute} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Vehicle</label>
                            <Select value={routeCarId} onValueChange={setRouteCarId}>
                                <SelectTrigger density="comfortable">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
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
                                <Input density="comfortable" required value={routeFrom} onChange={(e) => setRouteFrom(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">To</label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={routeTo}
                                    onChange={(e) => setRouteTo(e.target.value)}
                                    placeholder="Dhaka Airport"
                                />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">One Way Fare (৳)</label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    required
                                    value={oneWayFare}
                                    onChange={(e) => setOneWayFare(e.target.value)}
                                    placeholder="2500"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Round Trip (৳)</label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={roundTripFare}
                                    onChange={(e) => setRoundTripFare(e.target.value)}
                                    placeholder="4200"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Estimated Duration (Optional)</label>
                            <Input
                                density="comfortable"
                                value={estimatedDuration}
                                onChange={(e) => setEstimatedDuration(e.target.value)}
                                placeholder="1.5 Hours"
                            />
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setRouteDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit">
                                Save Route Fare
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Bulk Delete Confirmation */}
            <Dialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Selected Trips</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete <strong>{selectedIds.length}</strong> selected rental booking(s)?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setBulkDeleteOpen(false)}>
                            Cancel
                        </Button>
                        <Button size="comfortable" variant="destructive" onClick={() => runBulkAction('delete')}>
                            Delete {selectedIds.length} Trip(s)
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <QuickPosBillModal source={billSource} onClose={() => setBillSource(null)} />
            <PosReceiptModal
                invoice={receiptInvoice}
                onClose={() => setReceiptInvoice(null)}
                onEmail={canUsePos ? (inv) => inv.id && setEmailInvoice(inv as LinkedPosInvoice) : undefined}
            />
            <PosInvoiceEmailModal invoice={emailInvoice} onClose={() => setEmailInvoice(null)} />
        </AppLayout>
    );
}
