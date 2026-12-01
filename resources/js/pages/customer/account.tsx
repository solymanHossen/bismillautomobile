import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    Car,
    CheckCircle2,
    Clock,
    KeyRound,
    Mail,
    MapPin,
    Package,
    Palette,
    Phone,
    Settings,
    ShoppingBag,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import AppearanceTabs from '@/components/appearance-tabs';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useInitials } from '@/hooks/use-initials';
import { type SharedData } from '@/types';

interface CustomerBooking {
    id: number;
    reference_code: string;
    division: 'workshop' | 'rental' | string;
    service_or_vehicle: string;
    full_name: string;
    phone: string;
    vehicle_model_or_pickup: string | null;
    preferred_date: string | null;
    notes: string | null;
    status: string;
    created_at: string;
}

interface CustomerProductOrder {
    id: number;
    orderCode: string;
    productId: number | null;
    productName: string;
    productSku: string;
    itemType: string;
    unitPrice: number;
    quantity: number;
    totalAmount: number;
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderStatus: string;
    paymentStatus: string;
    notes?: string;
    createdAt?: string;
}

interface CustomerRentBooking {
    id: number;
    referenceCode: string;
    rentCarId: number | null;
    carName: string;
    fromLocation: string;
    toLocation: string;
    tripType: string;
    fareAmount: number;
    customerName: string;
    customerPhone: string;
    pickupDate: string | null;
    pickupTime: string;
    tripStatus: string;
    paymentStatus: string;
    notes?: string;
    createdAt?: string;
}

interface CustomerAccountProps {
    bookings: CustomerBooking[];
    productOrders: CustomerProductOrder[];
    rentBookings: CustomerRentBooking[];
}

type ActivityTab = 'all' | 'orders' | 'requests' | 'rentals' | 'appearance';

function StatusBadge({ status }: { status: string }) {
    const normalized = status.toLowerCase();
    if (normalized === 'completed' || normalized === 'confirmed' || normalized === 'paid' || normalized === 'delivered') {
        return (
            <Badge className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold capitalize text-emerald-700 dark:text-emerald-400">
                {status}
            </Badge>
        );
    }
    if (normalized === 'cancelled' || normalized === 'rejected') {
        return (
            <Badge variant="destructive" className="rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize">
                {status}
            </Badge>
        );
    }
    if (normalized === 'processing' || normalized === 'in_progress' || normalized === 'ongoing') {
        return (
            <Badge className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-bold capitalize text-blue-700 dark:text-blue-400">
                {status.replace('_', ' ')}
            </Badge>
        );
    }
    return (
        <Badge className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold capitalize text-amber-700 dark:text-amber-400">
            {status}
        </Badge>
    );
}

function formatDate(dateStr?: string | null): string {
    if (!dateStr) return 'Flexible';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function CustomerAccount({
    bookings = [],
    productOrders = [],
    rentBookings = [],
}: CustomerAccountProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;
    const getInitials = useInitials();

    const [activeTab, setActiveTab] = useState<ActivityTab>('all');

    const totalActivity = productOrders.length + bookings.length + rentBookings.length;

    const tabs = useMemo(
        () => [
            { id: 'all' as const, label: 'All Activity', count: totalActivity },
            { id: 'orders' as const, label: 'Product Orders', count: productOrders.length },
            { id: 'requests' as const, label: 'Service Requests', count: bookings.length },
            { id: 'rentals' as const, label: 'Car Rentals', count: rentBookings.length },
            { id: 'appearance' as const, label: 'Appearance', count: null },
        ],
        [totalActivity, productOrders.length, bookings.length, rentBookings.length],
    );

    const showOrders = activeTab === 'all' || activeTab === 'orders';
    const showRequests = activeTab === 'all' || activeTab === 'requests';
    const showRentals = activeTab === 'all' || activeTab === 'rentals';
    const showAppearance = activeTab === 'appearance';

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
            <Head title="My Account & Orders | Bismillah Automobile" />
            <Header onSelectBookingMode={() => router.visit('/#booking')} />

            <main className="relative flex-1 py-6 sm:py-10">
                <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-80"
                    style={{
                        background:
                            'radial-gradient(circle at 12% 15%, color-mix(in oklch, var(--primary) 5%, transparent) 0%, transparent 50%)',
                    }}
                />

                <div className="relative z-10 mx-auto max-w-7xl space-y-7 px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild>
                                    <Link href="/">Home</Link>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage className="font-semibold">My Account &amp; Orders</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>

                    {/* Customer Profile & Quick Actions Card */}
                    <Card className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
                        <CardContent className="p-6 sm:p-8">
                            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <Avatar className="h-16 w-16 border-2 border-primary/20 shadow-xs sm:h-20 sm:w-20">
                                        <AvatarImage src={user?.avatar} alt={user?.name} />
                                        <AvatarFallback className="bg-primary/10 text-xl font-black text-primary">
                                            {user ? getInitials(user.name) : 'CU'}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                                                {user?.name ?? 'Customer'}
                                            </h1>
                                            <Badge className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">
                                                Verified Member
                                            </Badge>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-muted-foreground sm:text-sm">
                                            {user?.email && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Mail className="h-3.5 w-3.5 text-primary" />
                                                    {user.email}
                                                </span>
                                            )}
                                            {user?.phone ? (
                                                <span className="inline-flex items-center gap-1.5 font-mono">
                                                    <Phone className="h-3.5 w-3.5 text-primary" />
                                                    {user.phone}
                                                </span>
                                            ) : (
                                                <Link
                                                    href={route('profile.edit')}
                                                    className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                                                >
                                                    <Phone className="h-3.5 w-3.5" />
                                                    Add phone number to sync orders
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Button
                                        variant="outline"
                                        asChild
                                        className="h-10 rounded-full border-border/80 px-5 text-sm font-semibold shadow-xs"
                                    >
                                        <Link href={route('profile.edit')}>
                                            <Settings className="mr-2 h-4 w-4 text-primary" />
                                            Edit Profile
                                        </Link>
                                    </Button>

                                    <Button
                                        asChild
                                        className="h-10 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-[0_12px_28px_-6px_color-mix(in_oklch,var(--primary)_40%,transparent)] hover:bg-primary/90"
                                    >
                                        <Link href="/products">
                                            <ShoppingBag className="mr-2 h-4 w-4" />
                                            Browse Store
                                            <ArrowRight className="ml-1.5 h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>

                            <Separator className="my-6 bg-border/70" />

                            {/* Clean Activity Summary Strip */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/35 p-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Package className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xl font-black leading-none text-foreground">
                                            {productOrders.length}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                            Parts &amp; Vehicle Orders
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/35 p-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Wrench className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xl font-black leading-none text-foreground">
                                            {bookings.length}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                            Workshop &amp; Service Requests
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/35 p-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Car className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xl font-black leading-none text-foreground">
                                            {rentBookings.length}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                            Rent Car Reservations
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Tab Switcher */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border/80 bg-card p-1.5 shadow-xs sm:rounded-full">
                            {tabs.map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                                            isActive
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        {tab.count !== null && (
                                            <span
                                                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                                    isActive
                                                        ? 'bg-primary-foreground/20 text-primary-foreground'
                                                        : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                {tab.count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button variant="outline" size="sm" asChild className="h-9 rounded-full px-4 text-xs font-semibold">
                                <Link href="/services">
                                    <Wrench className="mr-1.5 h-3.5 w-3.5 text-primary" />
                                    Book Service
                                </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild className="h-9 rounded-full px-4 text-xs font-semibold">
                                <Link href="/rent-car">
                                    <Car className="mr-1.5 h-3.5 w-3.5 text-primary" />
                                    Rent a Car
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Appearance Tab OR Activity Lists */}
                    {showAppearance ? (
                        <div className="grid gap-6 lg:grid-cols-2">
                            <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
                                <CardContent className="space-y-4 p-6">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Palette className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <h2 className="text-base font-extrabold text-foreground">
                                                Theme &amp; Appearance
                                            </h2>
                                            <p className="text-xs text-muted-foreground">
                                                Choose how Bismillah Automobile looks for you.
                                            </p>
                                        </div>
                                    </div>
                                    <Separator className="bg-border/60" />
                                    <AppearanceTabs />
                                </CardContent>
                            </Card>

                            <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
                                <CardContent className="space-y-4 p-6">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Settings className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <h2 className="text-base font-extrabold text-foreground">
                                                Account &amp; Security
                                            </h2>
                                            <p className="text-xs text-muted-foreground">
                                                Manage your personal details and password.
                                            </p>
                                        </div>
                                    </div>
                                    <Separator className="bg-border/60" />
                                    <div className="flex flex-wrap gap-3">
                                        <Button variant="outline" asChild className="rounded-full px-5 text-xs font-semibold">
                                            <Link href={route('profile.edit')}>
                                                <Settings className="mr-1.5 h-3.5 w-3.5 text-primary" />
                                                Edit Profile Info
                                            </Link>
                                        </Button>
                                        <Button variant="outline" asChild className="rounded-full px-5 text-xs font-semibold">
                                            <Link href={route('password.edit')}>
                                                <KeyRound className="mr-1.5 h-3.5 w-3.5 text-primary" />
                                                Change Password
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    ) : totalActivity === 0 ? (
                        <Card className="rounded-2xl border-dashed border-border bg-card">
                            <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                    <ShoppingBag className="h-7 w-7" />
                                </div>
                                <h2 className="text-xl font-extrabold tracking-tight text-foreground">
                                    No orders or requests yet
                                </h2>
                                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                                    When you order spare parts, book a workshop service, or reserve a rental car using
                                    your email or phone number, everything will appear right here.
                                </p>
                                <div className="mt-6 flex flex-wrap justify-center gap-3">
                                    <Button asChild className="rounded-full px-6 font-bold shadow-sm">
                                        <Link href="/products">Explore Parts &amp; Cars</Link>
                                    </Button>
                                    <Button variant="outline" asChild className="rounded-full px-6 font-semibold">
                                        <Link href="/services">Book Workshop Service</Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-8">
                            {/* Product Orders Section */}
                            {showOrders && (
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-4 w-1 rounded-full bg-primary" />
                                        <h2 className="text-lg font-black tracking-tight text-foreground">
                                            Parts &amp; Vehicle Orders
                                        </h2>
                                        <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                            {productOrders.length}
                                        </Badge>
                                    </div>

                                    {productOrders.length === 0 ? (
                                        <Card className="rounded-2xl border-dashed border-border bg-card/60">
                                            <CardContent className="flex flex-col items-center justify-between gap-3 p-6 sm:flex-row">
                                                <p className="text-sm text-muted-foreground">
                                                    You haven&apos;t placed any parts or vehicle orders yet.
                                                </p>
                                                <Button size="sm" asChild className="rounded-full px-5 font-bold">
                                                    <Link href="/products">Browse Store</Link>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <div className="grid gap-4 md:grid-cols-2">
                                            {productOrders.map((order) => (
                                                <Card
                                                    key={order.id}
                                                    className="rounded-2xl border border-border/70 bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                                                >
                                                    <CardContent className="space-y-3.5 p-5">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-bold text-foreground">
                                                                {order.orderCode}
                                                            </span>
                                                            <div className="flex items-center gap-1.5">
                                                                <StatusBadge status={order.orderStatus} />
                                                                <StatusBadge status={order.paymentStatus} />
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <h3 className="text-base font-extrabold text-foreground">
                                                                {order.productName}
                                                            </h3>
                                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                                SKU:{' '}
                                                                <span className="font-mono font-semibold">
                                                                    {order.productSku || 'N/A'}
                                                                </span>{' '}
                                                                · Qty: <strong className="text-foreground">{order.quantity}</strong>
                                                            </p>
                                                        </div>

                                                        {order.deliveryAddress && (
                                                            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                                                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                                                                <span>{order.deliveryAddress}</span>
                                                            </p>
                                                        )}

                                                        <Separator className="bg-border/60" />

                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <p className="text-[11px] font-medium text-muted-foreground">
                                                                    Total Amount
                                                                </p>
                                                                <p className="text-lg font-black text-primary">
                                                                    ৳{order.totalAmount.toLocaleString()}
                                                                </p>
                                                            </div>
                                                            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                                                                <Clock className="h-3.5 w-3.5" />
                                                                {formatDate(order.createdAt)}
                                                            </span>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Service & Booking Requests Section */}
                            {showRequests && (
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-4 w-1 rounded-full bg-primary" />
                                        <h2 className="text-lg font-black tracking-tight text-foreground">
                                            Workshop &amp; Service Requests
                                        </h2>
                                        <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                            {bookings.length}
                                        </Badge>
                                    </div>

                                    {bookings.length === 0 ? (
                                        <Card className="rounded-2xl border-dashed border-border bg-card/60">
                                            <CardContent className="flex flex-col items-center justify-between gap-3 p-6 sm:flex-row">
                                                <p className="text-sm text-muted-foreground">
                                                    No workshop or service requests found for your account.
                                                </p>
                                                <Button size="sm" asChild className="rounded-full px-5 font-bold">
                                                    <Link href="/services">Book a Service</Link>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <div className="grid gap-4 md:grid-cols-2">
                                            {bookings.map((booking) => (
                                                <Card
                                                    key={booking.id}
                                                    className="rounded-2xl border border-border/70 bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                                                >
                                                    <CardContent className="space-y-3 p-5">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-bold text-foreground">
                                                                    {booking.reference_code}
                                                                </span>
                                                                <Badge variant="outline" className="rounded-full text-[10px] capitalize">
                                                                    {booking.division}
                                                                </Badge>
                                                            </div>
                                                            <StatusBadge status={booking.status} />
                                                        </div>

                                                        <div>
                                                            <h3 className="text-base font-extrabold text-foreground">
                                                                {booking.service_or_vehicle}
                                                            </h3>
                                                            {booking.vehicle_model_or_pickup && (
                                                                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                                                                    {booking.vehicle_model_or_pickup}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {booking.notes && (
                                                            <p className="line-clamp-2 rounded-xl bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                                                                {booking.notes}
                                                            </p>
                                                        )}

                                                        <Separator className="bg-border/60" />

                                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground/80">
                                                                <Calendar className="h-3.5 w-3.5 text-primary" />
                                                                Preferred: {formatDate(booking.preferred_date)}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1">
                                                                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                                                {formatDate(booking.created_at)}
                                                            </span>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Rent Car Trips Section */}
                            {showRentals && (
                                <section className="space-y-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-4 w-1 rounded-full bg-primary" />
                                        <h2 className="text-lg font-black tracking-tight text-foreground">
                                            Rent Car Reservations
                                        </h2>
                                        <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                            {rentBookings.length}
                                        </Badge>
                                    </div>

                                    {rentBookings.length === 0 ? (
                                        <Card className="rounded-2xl border-dashed border-border bg-card/60">
                                            <CardContent className="flex flex-col items-center justify-between gap-3 p-6 sm:flex-row">
                                                <p className="text-sm text-muted-foreground">
                                                    You haven&apos;t reserved any rental cars yet.
                                                </p>
                                                <Button size="sm" asChild className="rounded-full px-5 font-bold">
                                                    <Link href="/rent-car">Explore Fleet</Link>
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <div className="grid gap-4 md:grid-cols-2">
                                            {rentBookings.map((trip) => (
                                                <Card
                                                    key={trip.id}
                                                    className="rounded-2xl border border-border/70 bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                                                >
                                                    <CardContent className="space-y-3 p-5">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-bold text-foreground">
                                                                {trip.referenceCode}
                                                            </span>
                                                            <div className="flex items-center gap-1.5">
                                                                <StatusBadge status={trip.tripStatus} />
                                                                <StatusBadge status={trip.paymentStatus} />
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <h3 className="text-base font-extrabold text-foreground">
                                                                {trip.carName}
                                                            </h3>
                                                            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                                <MapPin className="h-3.5 w-3.5 text-primary" />
                                                                {trip.fromLocation} → {trip.toLocation} ({trip.tripType})
                                                            </p>
                                                        </div>

                                                        <Separator className="bg-border/60" />

                                                        <div className="flex items-center justify-between">
                                                            <div>
                                                                <p className="text-[11px] font-medium text-muted-foreground">
                                                                    Estimated Fare
                                                                </p>
                                                                <p className="text-lg font-black text-primary">
                                                                    ৳{trip.fareAmount.toLocaleString()}
                                                                </p>
                                                            </div>
                                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                                                                <Calendar className="h-3.5 w-3.5 text-primary" />
                                                                {formatDate(trip.pickupDate)}
                                                                {trip.pickupTime ? ` · ${trip.pickupTime}` : ''}
                                                            </span>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            )}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
