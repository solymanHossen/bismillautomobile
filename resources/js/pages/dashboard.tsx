import {
    LinkedInvoiceActions,
    LinkedInvoiceBadges,
    LinkedInvoiceSummary,
    PosInvoiceEmailModal,
    PosReceiptModal,
    type LinkedPosInvoice,
    type PosReceiptData,
} from '@/components/admin/pos-receipt-modal';
import { BusinessAnalytics, type BusinessAnalyticsData } from '@/components/dashboard/business-analytics';
import { DataList, DataListFooter, DataListRow } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { DashboardStatCard } from '@/components/dashboard/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Boxes, CalendarCheck, Car, Receipt, ShoppingBag, UserCheck, Users, Wrench } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface BookingRow {
    id: number;
    reference_code: string;
    division: string;
    full_name: string;
    phone: string;
    service_or_vehicle: string;
    preferred_date: string | null;
    status: string;
    created_at: string;
}

interface LowStockProductRow {
    id: number;
    name: string;
    sku: string | null;
    stock_qty: number;
}

interface MechanicOption {
    id: number;
    name: string;
}

interface AssignedJobCardMeta {
    id: number;
    jobCode: string;
    stage: string;
    paymentStatus: string;
    totalAmount: number;
}

interface LinkedRentMeta {
    id: number;
    fareAmount: number;
    tripStatus: string;
    paymentStatus: string;
}

interface DashboardProps {
    analytics?: BusinessAnalyticsData | null;
    range?: string;
    stats?: {
        totalBookings: number;
        workshopBookings: number;
        rentalBookings: number;
        totalUsers: number | null;
    };
    recentBookings?: BookingRow[];
    lowStockProducts?: LowStockProductRow[];
    mechanics?: MechanicOption[];
    assignedBookingIds?: number[];
    assignedJobCardsByBooking?: Record<number, AssignedJobCardMeta>;
    rentBookingsByRef?: Record<string, LinkedRentMeta>;
    linkedBookingInvoices?: Record<number, LinkedPosInvoice>;
}

export default function Dashboard({
    analytics = null,
    range = 'month',
    stats = { totalBookings: 0, workshopBookings: 0, rentalBookings: 0, totalUsers: null },
    recentBookings = [],
    lowStockProducts = [],
    mechanics = [],
    assignedBookingIds = [],
    assignedJobCardsByBooking = {},
    rentBookingsByRef = {},
    linkedBookingInvoices = {},
}: DashboardProps) {
    const { auth } = usePage<SharedData>().props;
    const userRole = auth.user?.role ?? 'customer';
    const permissions = auth.permissions ?? {};
    const isAdminOrStaff = userRole === 'super-admin' || userRole === 'staff';
    const canAssignBookings = userRole === 'super-admin' || Boolean(permissions.manage_bookings);
    const canUsePos = userRole === 'super-admin' || Boolean(permissions.manage_pos_accounts);

    const [receiptInvoice, setReceiptInvoice] = useState<PosReceiptData | null>(null);
    const [emailInvoice, setEmailInvoice] = useState<LinkedPosInvoice | null>(null);

    const [assignTarget, setAssignTarget] = useState<BookingRow | null>(null);
    const [mechanicId, setMechanicId] = useState<string>(mechanics[0] ? String(mechanics[0].id) : '');
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [serviceCharge, setServiceCharge] = useState('');
    const [estimatedDelivery, setEstimatedDelivery] = useState('');
    const [assigning, setAssigning] = useState(false);

    const openAssignDialog = (booking: BookingRow) => {
        setAssignTarget(booking);
        setMechanicId(mechanics[0] ? String(mechanics[0].id) : '');
        setVehicleNumber('');
        setServiceCharge('');
        setEstimatedDelivery(booking.preferred_date ?? '');
    };

    const updateBookingStatus = (booking: BookingRow, nextStatus: string) => {
        router.patch(
            `/admin/bookings/${booking.id}/status`,
            { status: nextStatus },
            {
                preserveScroll: true,
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
            },
        );
    };

    const submitAssignment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignTarget || !mechanicId) return;
        setAssigning(true);
        router.post(
            `/admin/bookings/${assignTarget.id}/assign`,
            {
                assigned_mechanic_id: Number(mechanicId),
                vehicle_number: vehicleNumber || null,
                service_charge: Number(serviceCharge || 0),
                estimated_delivery: estimatedDelivery || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => setAssignTarget(null),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setAssigning(false),
            },
        );
    };

    const statCards = [
        {
            title: isAdminOrStaff ? 'Total bookings' : 'My bookings',
            value: stats.totalBookings,
            description: 'Workshop and rental requests',
            icon: CalendarCheck,
        },
        {
            title: 'Workshop services',
            value: stats.workshopBookings,
            description: 'Servicing and repair requests',
            icon: Wrench,
        },
        {
            title: 'Rental bookings',
            value: stats.rentalBookings,
            description: 'Car and microbus reservations',
            icon: Car,
        },
        ...(stats.totalUsers !== null
            ? [
                  {
                      title: 'Accounts',
                      value: stats.totalUsers,
                      description: 'Staff and customer accounts',
                      icon: Users,
                  },
              ]
            : []),
    ];

    const isSuperAdmin = userRole === 'super-admin';
    const canManageStock = isSuperAdmin || Boolean(permissions.manage_products);
    const quickLinks = [
        { label: 'Workshop', description: 'Services and job cards', href: '/admin/job-cards', Icon: Wrench, visible: canAssignBookings },
        {
            label: 'Services',
            description: 'Manage workshop services',
            href: '/admin/services',
            Icon: Wrench,
            visible: isSuperAdmin || Boolean(permissions.manage_services),
        },
        { label: 'Products & stock', description: 'Your catalog and inventory', href: '/admin/products', Icon: ShoppingBag, visible: canManageStock },
        {
            label: 'Rentals',
            description: 'Vehicles and reservations',
            href: '/admin/rent-cars',
            Icon: Car,
            visible: isSuperAdmin || Boolean(permissions.manage_rent_cars),
        },
        {
            label: 'Counter sale',
            description: 'Create a bill and collect payment',
            href: '/admin/pos',
            Icon: Receipt,
            visible: isSuperAdmin || Boolean(permissions.manage_pos_accounts),
        },
        { label: 'My account', description: 'Your orders and requests', href: '/my-account', Icon: Users, visible: !isAdminOrStaff },
        { label: 'Browse services', description: 'Find care for your vehicle', href: '/services', Icon: Wrench, visible: !isAdminOrStaff },
    ].filter((link) => link.visible);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard — Bismillah Automobile" />
            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 sm:flex-1">
                        <DashboardPageTitle>Business overview</DashboardPageTitle>
                        <DashboardPageDescription>
                            Welcome back, {auth.user?.name?.split(' ')[0] || 'there'}.{' '}
                            {isAdminOrStaff ? 'Your workshop, store and rentals at a glance.' : 'Your bookings and requests, all in one place.'}
                        </DashboardPageDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        {(isSuperAdmin || permissions.manage_pos_accounts) && (
                            <Button size="comfortable" variant="outline" asChild>
                                <Link href="/admin/pos">
                                    <Receipt className="size-4" aria-hidden="true" />
                                    Counter sale
                                </Link>
                            </Button>
                        )}
                        <Button size="comfortable" asChild>
                            <Link href={canAssignBookings ? '/admin/job-cards' : '/services'}>
                                <Wrench className="size-4" aria-hidden="true" />
                                {canAssignBookings ? 'Open job cards' : 'Browse services'}
                            </Link>
                        </Button>
                    </div>
                </DashboardPageHeader>

                {analytics && (
                    <>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-muted-foreground mr-2 text-sm font-medium">Reporting period</span>
                            {[
                                { value: 'today', label: 'Today' },
                                { value: 'week', label: 'This week' },
                                { value: 'month', label: 'This month' },
                                { value: 'quarter', label: 'This quarter' },
                                { value: 'year', label: 'This year' },
                            ].map((period) => (
                                <Button
                                    key={period.value}
                                    variant={range === period.value ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => router.get('/dashboard', { range: period.value }, { preserveScroll: true })}
                                >
                                    {period.label}
                                </Button>
                            ))}
                            <Button variant="ghost" size="sm" asChild>
                                <Link href="/admin/profit-loss">Detailed report →</Link>
                            </Button>
                        </div>
                        <BusinessAnalytics data={analytics} periodLabel={range === 'today' ? 'Today' : `This ${range}`} />
                    </>
                )}
                <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold tracking-tight">Operations overview</h2>
                    <Badge variant="secondary">All time</Badge>
                </div>
                <div
                    className={
                        statCards.length === 4 ? 'grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4' : 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4'
                    }
                >
                    {statCards.map((item) => (
                        <DashboardStatCard
                            key={item.title}
                            title={item.title}
                            value={item.value ?? 0}
                            description={item.description}
                            icon={item.icon}
                        />
                    ))}
                </div>

                <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
                    <Card variant="panel" className="overflow-hidden">
                        <CardHeader className="border-border flex flex-col gap-2 space-y-0 border-b p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="text-lg leading-normal font-bold tracking-tight">
                                    {isAdminOrStaff ? 'Recent bookings' : 'My recent requests'}
                                </CardTitle>
                                <CardDescription className="mt-1 text-sm leading-7">Latest workshop and rental requests.</CardDescription>
                            </div>
                            <Badge className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold" variant="secondary">
                                {recentBookings.length} {recentBookings.length === 1 ? 'request' : 'requests'}
                            </Badge>
                        </CardHeader>
                        <CardContent className="p-0">
                            {recentBookings.length === 0 ? (
                                <div className="bg-muted/35 flex flex-col items-center px-5 py-12 text-center">
                                    <span className="bg-card text-muted-foreground border-border/70 mb-4 flex size-12 items-center justify-center rounded-2xl border">
                                        <CalendarCheck className="size-5" aria-hidden="true" />
                                    </span>
                                    <p className="font-bold">No bookings yet</p>
                                    <p className="text-muted-foreground mt-2 max-w-xs text-sm leading-6">
                                        New workshop and rental requests will appear here.
                                    </p>
                                    <Button size="comfortable" variant="outline" asChild className="mt-5">
                                        <Link href="/services">Browse services</Link>
                                    </Button>
                                </div>
                            ) : (
                                <DataList>
                                    {recentBookings.map((booking) => {
                                        const linkedJob = assignedJobCardsByBooking[booking.id];
                                        const linkedRent = rentBookingsByRef[booking.reference_code];
                                        const linkedInvoice = linkedBookingInvoices[booking.id] ?? null;
                                        const posHref =
                                            booking.division === 'rental' && linkedRent
                                                ? `/admin/pos?source_type=rent_booking&source_id=${linkedRent.id}`
                                                : linkedJob
                                                  ? `/admin/pos?source_type=job_card&source_id=${linkedJob.id}`
                                                  : `/admin/pos?source_type=booking&source_id=${booking.id}`;
                                        const isCancelled =
                                            booking.status === 'cancelled' ||
                                            linkedJob?.stage === 'cancelled' ||
                                            linkedRent?.tripStatus === 'cancelled';
                                        const isPaid =
                                            linkedInvoice?.paymentStatus === 'paid' ||
                                            linkedJob?.paymentStatus === 'paid' ||
                                            linkedRent?.paymentStatus === 'paid';

                                        return (
                                            <DataListRow key={booking.id} className="flex flex-col justify-between gap-4 2xl:flex-row 2xl:items-center">
                                                <div className="min-w-0 space-y-1.5">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-primary font-mono text-sm font-semibold">{booking.reference_code}</span>
                                                        <Badge
                                                            variant="outline"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                        >
                                                            {booking.division}
                                                        </Badge>
                                                        {linkedJob && (
                                                            <Badge variant="secondary" className="rounded-lg px-2 py-0.5 font-mono text-xs font-bold">
                                                                {linkedJob.jobCode}
                                                            </Badge>
                                                        )}
                                                        <LinkedInvoiceBadges
                                                            invoice={linkedInvoice}
                                                            onOpenReceipt={setReceiptInvoice}
                                                            showPaymentStatus
                                                        />
                                                    </div>
                                                    <p className="text-base font-bold">{booking.service_or_vehicle}</p>
                                                    <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-6">
                                                        <span>{booking.full_name}</span>
                                                        <a
                                                            href={'tel:' + booking.phone}
                                                            className="hover:text-foreground rounded-sm underline-offset-4 hover:underline"
                                                        >
                                                            {booking.phone}
                                                        </a>
                                                        {booking.preferred_date && <span>{booking.preferred_date}</span>}
                                                    </p>
                                                    {linkedInvoice && <LinkedInvoiceSummary invoice={linkedInvoice} />}
                                                </div>
                                                <div className="flex shrink-0 flex-wrap items-center gap-2">
                                                    {canAssignBookings ? (
                                                        <Select
                                                            value={booking.status}
                                                            onValueChange={(val) => updateBookingStatus(booking, val)}
                                                        >
                                                            <SelectTrigger density="comfortable" className="w-[135px] capitalize">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                                <SelectItem value="pending">Pending</SelectItem>
                                                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                                                <SelectItem value="in_progress">In Progress</SelectItem>
                                                                <SelectItem value="completed">Completed</SelectItem>
                                                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    ) : (
                                                        <Badge
                                                            variant="secondary"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                        >
                                                            {booking.status.replace('_', ' ')}
                                                        </Badge>
                                                    )}
                                                    {canAssignBookings &&
                                                        booking.division === 'workshop' &&
                                                        (assignedBookingIds.includes(booking.id) ? (
                                                            <Button size="comfortable" variant="outline" asChild>
                                                                <Link href="/admin/job-cards">
                                                                    {linkedJob?.jobCode ?? 'View job card'}
                                                                </Link>
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                size="comfortable"
                                                                type="button"
                                                                variant="outline"
                                                                onClick={() => openAssignDialog(booking)}
                                                            >
                                                                <UserCheck className="size-4" aria-hidden="true" />
                                                                Assign mechanic
                                                            </Button>
                                                        ))}
                                                    <LinkedInvoiceActions
                                                        canUsePos={canUsePos}
                                                        cancelled={isCancelled}
                                                        alreadyPaid={isPaid}
                                                        highlightBill={!isPaid}
                                                        posHref={posHref}
                                                        invoice={linkedInvoice}
                                                        onOpenReceipt={setReceiptInvoice}
                                                        onOpenEmail={setEmailInvoice}
                                                    />
                                                </div>
                                            </DataListRow>
                                        );
                                    })}
                                </DataList>
                            )}
                        </CardContent>
                    </Card>

                    <aside className="min-w-0 space-y-6">
                        {canManageStock && lowStockProducts.length > 0 && (
                            <Card variant="panel" className="overflow-hidden">
                                <CardHeader className="border-border gap-2 space-y-0 border-b p-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <CardTitle className="text-lg leading-normal font-bold tracking-tight">Stock attention</CardTitle>
                                        <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                                    </div>
                                    <CardDescription className="text-sm leading-7">
                                        {lowStockProducts.length} {lowStockProducts.length === 1 ? 'item needs' : 'items need'} a stock check.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <DataList>
                                        {lowStockProducts.slice(0, 5).map((product) => (
                                            <DataListRow key={product.id} className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-sm leading-6 font-semibold">{product.name}</p>
                                                    {product.sku && <p className="text-muted-foreground mt-1 text-sm">{product.sku}</p>}
                                                </div>
                                                <Badge
                                                    variant="outline"
                                                    className="max-w-full shrink-0 rounded-lg border-amber-500/25 bg-amber-500/8 px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold text-amber-800 dark:text-amber-300"
                                                >
                                                    {product.stock_qty} left
                                                </Badge>
                                            </DataListRow>
                                        ))}
                                    </DataList>
                                    <DataListFooter>
                                        <Button size="comfortable" variant="outline" asChild className="w-full">
                                            <Link href="/admin/stock">
                                                <Boxes className="size-4" aria-hidden="true" />
                                                View inventory
                                            </Link>
                                        </Button>
                                    </DataListFooter>
                                </CardContent>
                            </Card>
                        )}
                        {quickLinks.length > 0 && (
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="gap-2 space-y-0 p-6">
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Quick access</CardTitle>
                                    <CardDescription className="text-sm leading-7">Your everyday workspace.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-1">
                                    {quickLinks.map(({ label, description, href, Icon }) => (
                                        <Link
                                            key={href}
                                            href={href}
                                            className="hover:bg-muted/60 focus-visible:ring-ring -mx-2 flex items-start gap-3 rounded-xl px-2 py-3 outline-none focus-visible:ring-2"
                                        >
                                            <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
                                                <Icon className="size-4" aria-hidden="true" />
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block text-sm font-semibold">{label}</span>
                                                <span className="text-muted-foreground mt-1 block text-sm leading-5">{description}</span>
                                            </span>
                                        </Link>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </aside>
                </div>
            </DashboardPage>

            <Dialog open={Boolean(assignTarget)} onOpenChange={(open) => !open && setAssignTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            Assign Mechanic — {assignTarget?.reference_code}
                        </DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Create a live Job Card for {assignTarget?.full_name} ({assignTarget?.service_or_vehicle}).
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitAssignment} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Select Mechanic / Staff</Label>
                            <Select value={mechanicId} onValueChange={setMechanicId}>
                                <SelectTrigger density="comfortable">
                                    <SelectValue placeholder="Choose mechanic" />
                                </SelectTrigger>
                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                    {mechanics.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>
                                            {m.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Vehicle Reg. No (Optional)</Label>
                                <Input
                                    density="comfortable"
                                    value={vehicleNumber}
                                    onChange={(e) => setVehicleNumber(e.target.value)}
                                    placeholder="e.g. DHA-GA-21-4455"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Est. Service Charge (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={serviceCharge}
                                    placeholder="0"
                                    onChange={(e) => setServiceCharge(e.target.value.replace(/^0+(?=\d)/, ''))}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Estimated Delivery (Optional)</Label>
                            <Input
                                density="comfortable"
                                value={estimatedDelivery}
                                onChange={(e) => setEstimatedDelivery(e.target.value)}
                                placeholder="e.g. Tomorrow 5 PM"
                            />
                        </div>

                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setAssignTarget(null)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={assigning || !mechanicId}>
                                {assigning ? 'Assigning...' : 'Assign & Create Job Card'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <PosReceiptModal
                invoice={receiptInvoice}
                onClose={() => setReceiptInvoice(null)}
                onEmail={canUsePos ? (inv) => inv.id && setEmailInvoice(inv as LinkedPosInvoice) : undefined}
            />
            <PosInvoiceEmailModal invoice={emailInvoice} onClose={() => setEmailInvoice(null)} />
        </AppLayout>
    );
}
