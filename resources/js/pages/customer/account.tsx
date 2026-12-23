import { Transition } from '@headlessui/react';
import { Head, Link, router, useForm, usePage, usePoll } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Calendar,
    Car,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    Eye,
    EyeOff,
    KeyRound,
    LayoutGrid,
    Mail,
    MapPin,
    MessageSquarePlus,
    Package,
    Palette,
    Phone,
    Printer,
    Receipt,
    RefreshCw,
    ShoppingBag,
    Star,
    User as UserIcon,
    UserCheck,
    Wrench,
    XCircle,
} from 'lucide-react';
import { type FormEventHandler, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { PosReceiptModal, type LinkedPosInvoice, type PosReceiptData } from '@/components/admin/pos-receipt-modal';
import AppearanceTabs from '@/components/appearance-tabs';
import { AvatarUploader } from '@/components/avatar-uploader';
import { BookingProcessStepper } from '@/components/booking/booking-process-stepper';
import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    updated_at?: string | null;
}

interface CustomerProductOrderLine {
    id: number;
    productId: number | null;
    productName: string;
    productSku: string;
    itemType: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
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
    paymentMethod?: string;
    paymentTrxId?: string;
    notes?: string;
    items?: CustomerProductOrderLine[];
    itemCount?: number;
    createdAt?: string;
}

interface CustomerRentBooking {
    id: number;
    referenceCode: string;
    rentCarId: number | null;
    carName: string;
    carCategory?: string | null;
    carImage?: string | null;
    driverName?: string | null;
    driverPhone?: string | null;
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
    updatedAt?: string;
}

interface CustomerJobCardItem {
    id: number;
    productId: number | null;
    itemName: string;
    quantity: number;
    unitCost: number;
    unitPrice: number;
    lineTotal: number;
}

interface CustomerJobCard {
    id: number;
    jobCode: string;
    bookingId: number | null;
    vehicleNumber: string;
    vehicleModel: string;
    customerName: string;
    customerPhone: string;
    assignedMechanicId: number | null;
    mechanicName: string | null;
    stage: 'inspection' | 'working' | 'painting' | 'ready' | 'delivered' | 'cancelled';
    serviceCharge: number;
    partsTotal: number;
    discount: number;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;
    paymentStatus: 'unpaid' | 'partial' | 'paid';
    estimatedDelivery: string | null;
    notes: string;
    items: CustomerJobCardItem[];
    createdAt: string;
}

interface CustomerAccountProps {
    bookings: CustomerBooking[];
    productOrders: CustomerProductOrder[];
    rentBookings: CustomerRentBooking[];
    jobCards?: CustomerJobCard[];
    linkedInvoicesByKey?: Record<string, LinkedPosInvoice>;
    reviewedKeys?: string[];
    mustVerifyEmail?: boolean;
    status?: string;
    initialTab?: string;
    highlightRef?: string;
}

type AccountTab = 'all' | 'orders' | 'requests' | 'rentals' | 'profile' | 'password' | 'appearance';

const VALID_TABS: AccountTab[] = ['all', 'orders', 'requests', 'rentals', 'profile', 'password', 'appearance'];

function resolveTab(tab?: string): AccountTab {
    if (tab && VALID_TABS.includes(tab as AccountTab)) {
        return tab as AccountTab;
    }
    return 'all';
}

function StatusBadge({ status }: { status: string }) {
    const normalized = status.toLowerCase();
    if (
        normalized === 'completed' ||
        normalized === 'confirmed' ||
        normalized === 'paid' ||
        normalized === 'delivered' ||
        normalized === 'ready'
    ) {
        return (
            <Badge className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold capitalize text-emerald-700 dark:text-emerald-400">
                {status.replace('_', ' ')}
            </Badge>
        );
    }
    if (normalized === 'cancelled' || normalized === 'rejected') {
        return (
            <Badge variant="destructive" className="rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize">
                {status.replace('_', ' ')}
            </Badge>
        );
    }
    if (
        normalized === 'processing' ||
        normalized === 'in_progress' ||
        normalized === 'ongoing' ||
        normalized === 'on_trip' ||
        normalized === 'working' ||
        normalized === 'painting' ||
        normalized === 'inspection'
    ) {
        return (
            <Badge className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-bold capitalize text-blue-700 dark:text-blue-400">
                {status.replace('_', ' ')}
            </Badge>
        );
    }
    return (
        <Badge className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold capitalize text-amber-700 dark:text-amber-400">
            {status.replace('_', ' ')}
        </Badge>
    );
}

function formatDate(dateStr?: string | null): string {
    if (!dateStr) return 'Flexible';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

function toTelHref(phone: string): string {
    const digits = phone.replace(/[^0-9]/g, '');
    return `tel:${digits.startsWith('880') ? '+' : digits.startsWith('0') ? '+88' : ''}${digits}`;
}

export default function CustomerAccount({
    bookings = [],
    productOrders = [],
    rentBookings = [],
    jobCards = [],
    linkedInvoicesByKey = {},
    reviewedKeys = [],
    mustVerifyEmail = false,
    status,
    initialTab = 'all',
    highlightRef = '',
}: CustomerAccountProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;
    const getInitials = useInitials();

    const [activeTab, setActiveTab] = useState<AccountTab>(() => resolveTab(initialTab));
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [receiptInvoice, setReceiptInvoice] = useState<PosReceiptData | null>(null);

    const [cancelTarget, setCancelTarget] = useState<{
        type: 'booking' | 'rent_booking' | 'product_order';
        id: number;
        referenceCode: string;
        title: string;
    } | null>(null);
    const [cancelling, setCancelling] = useState(false);

    const [reviewTarget, setReviewTarget] = useState<{
        referenceType: 'booking' | 'rent_booking' | 'product_order';
        referenceId: number;
        serviceOrItem: string;
    } | null>(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewSubmitting, setReviewSubmitting] = useState(false);
    const [showAccountPasswords, setShowAccountPasswords] = useState({ current: false, next: false, confirm: false });

    const showOrders = activeTab === 'all' || activeTab === 'orders';
    const showRequests = activeTab === 'all' || activeTab === 'requests';
    const showRentals = activeTab === 'all' || activeTab === 'rentals';
    const isActivityTab = showOrders || showRequests || showRentals;

    // Live auto-refresh every 15 seconds while viewing booking/order activity
    usePoll(
        15000,
        {
            only: ['bookings', 'rentBookings', 'jobCards', 'productOrders'],
            showProgress: false,
        },
        { autoStart: isActivityTab },
    );

    // Smoothly scroll to a newly created/highlighted booking when arriving from booking confirmation
    useEffect(() => {
        if (!highlightRef || typeof document === 'undefined') return;
        const el = document.getElementById(`track-${highlightRef}`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [highlightRef, activeTab]);

    const handleManualRefresh = () => {
        setRefreshing(true);
        router.reload({
            only: ['bookings', 'rentBookings', 'jobCards', 'productOrders'],
            onFinish: () => {
                setRefreshing(false);
                toast.success('Booking status updated');
            },
        });
    };

    const copyRefCode = (code: string) => {
        navigator.clipboard?.writeText(code);
        setCopiedCode(code);
        toast.success(`Copied ${code}`);
        window.setTimeout(() => setCopiedCode(null), 2000);
    };

    const submitCancelBooking = () => {
        if (!cancelTarget) return;
        setCancelling(true);
        const endpoint =
            cancelTarget.type === 'rent_booking'
                ? `/my-account/rent-bookings/${cancelTarget.id}/cancel`
                : cancelTarget.type === 'product_order'
                  ? `/my-account/orders/${cancelTarget.id}/cancel`
                  : `/my-account/bookings/${cancelTarget.id}/cancel`;

        router.patch(
            endpoint,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setCancelTarget(null),
                onFinish: () => setCancelling(false),
            },
        );
    };

    const openReviewModal = (
        referenceType: 'booking' | 'rent_booking' | 'product_order',
        referenceId: number,
        serviceOrItem: string,
    ) => {
        setReviewTarget({ referenceType, referenceId, serviceOrItem });
        setReviewRating(5);
        setReviewComment('');
    };

    const submitCustomerReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (!reviewTarget) return;
        setReviewSubmitting(true);
        router.post(
            '/reviews',
            {
                customer_name: user?.name || 'Customer',
                service_or_item: reviewTarget.serviceOrItem,
                rating: reviewRating,
                comment: reviewComment,
                reference_type: reviewTarget.referenceType,
                reference_id: reviewTarget.referenceId,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setReviewTarget(null);
                    setReviewComment('');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setReviewSubmitting(false),
            },
        );
    };

    const switchTab = (tab: AccountTab) => {
        setActiveTab(tab);
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            if (tab === 'all') {
                url.searchParams.delete('tab');
            } else {
                url.searchParams.set('tab', tab);
            }
            window.history.replaceState({}, '', url.toString());
        }
    };

    // Profile Update Form
    const profileForm = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
    });

    const submitProfile: FormEventHandler = (e) => {
        e.preventDefault();
        profileForm.patch(route('profile.update'), {
            preserveScroll: true,
        });
    };

    // Password Update Form
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitPassword: FormEventHandler = (e) => {
        e.preventDefault();
        passwordForm.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
            onError: (errors) => {
                if (errors.password) {
                    passwordForm.reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (errors.current_password) {
                    passwordForm.reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    // Deduplicate rental rows that exist in both `bookings` and `rentBookings` (created via Quick Booking Modal)
    const rentRefSet = useMemo(() => new Set(rentBookings.map((r) => r.referenceCode)), [rentBookings]);
    const serviceBookings = useMemo(
        () => bookings.filter((b) => !(b.division === 'rental' && rentRefSet.has(b.reference_code))),
        [bookings, rentRefSet],
    );

    // Map Job Cards linked to a Booking so each workshop booking shows its unified live repair pipeline
    const jobCardByBookingId = useMemo(() => {
        const map = new Map<number, CustomerJobCard>();
        jobCards.forEach((jc) => {
            if (jc.bookingId) {
                map.set(jc.bookingId, jc);
            }
        });
        return map;
    }, [jobCards]);

    const visibleBookingIds = useMemo(() => new Set(serviceBookings.map((b) => b.id)), [serviceBookings]);
    const standaloneJobCards = useMemo(
        () => jobCards.filter((jc) => !jc.bookingId || !visibleBookingIds.has(jc.bookingId)),
        [jobCards, visibleBookingIds],
    );

    // Live Booking Progress KPIs
    const liveSummary = useMemo(() => {
        const activeRentals = rentBookings.filter((r) => !['completed', 'cancelled'].includes(r.tripStatus.toLowerCase())).length;
        const activeServiceBookings = serviceBookings.filter((b) => {
            const linked = jobCardByBookingId.get(b.id);
            const current = linked ? linked.stage : b.status;
            return !['completed', 'delivered', 'cancelled'].includes(current.toLowerCase());
        }).length;
        const activeStandaloneJobs = standaloneJobCards.filter(
            (jc) => !['delivered', 'cancelled'].includes(jc.stage.toLowerCase()),
        ).length;

        const completedRentals = rentBookings.filter((r) => r.tripStatus.toLowerCase() === 'completed').length;
        const completedServiceBookings = serviceBookings.filter((b) => {
            const linked = jobCardByBookingId.get(b.id);
            const current = linked ? linked.stage : b.status;
            return ['completed', 'delivered'].includes(current.toLowerCase());
        }).length;

        const activeOrders = productOrders.filter((o) => !['delivered', 'cancelled'].includes(o.orderStatus.toLowerCase())).length;
        const completedOrders = productOrders.filter((o) => o.orderStatus.toLowerCase() === 'delivered').length;

        return {
            activeCount: activeRentals + activeServiceBookings + activeStandaloneJobs + activeOrders,
            completedCount: completedRentals + completedServiceBookings + completedOrders,
            totalBookings: rentBookings.length + serviceBookings.length + standaloneJobCards.length + productOrders.length,
        };
    }, [rentBookings, serviceBookings, jobCardByBookingId, standaloneJobCards, productOrders]);

    const totalActivity = productOrders.length + serviceBookings.length + rentBookings.length + standaloneJobCards.length;

    const activityNav = useMemo(
        () => [
            { id: 'all' as const, label: 'All Activity', icon: LayoutGrid, count: totalActivity },
            { id: 'rentals' as const, label: 'Car Rentals', icon: Car, count: rentBookings.length },
            { id: 'requests' as const, label: 'Workshop Bookings', icon: Wrench, count: serviceBookings.length + standaloneJobCards.length },
            { id: 'orders' as const, label: 'Product Orders', icon: Package, count: productOrders.length },
        ],
        [totalActivity, productOrders.length, serviceBookings.length, standaloneJobCards.length, rentBookings.length],
    );

    const accountNav = useMemo(
        () => [
            { id: 'profile' as const, label: 'Profile Info', icon: UserIcon },
            { id: 'password' as const, label: 'Password & Security', icon: KeyRound },
            { id: 'appearance' as const, label: 'Appearance', icon: Palette },
        ],
        [],
    );

    return (
        <div className="bg-background text-foreground flex min-h-screen flex-col font-sans">
            <Head title="My Account & Live Bookings | Bismillah Automobile" />
            <Header onSelectBookingMode={(mode, preset) => openQuickBooking(mode, preset)} />

            <main className="relative flex-1 py-6 sm:py-10">
                <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-80"
                    style={{
                        background:
                            'radial-gradient(circle at 12% 15%, color-mix(in oklch, var(--primary) 5%, transparent) 0%, transparent 50%)',
                    }}
                />

                <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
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
                                <BreadcrumbPage className="font-semibold">My Account &amp; Bookings</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>

                    {/* Compact Customer Identity Banner */}
                    <Card className="border-border/70 bg-card overflow-hidden rounded-2xl border shadow-sm">
                        <CardContent className="p-5 sm:p-7">
                            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <Avatar className="border-primary/20 h-16 w-16 border-2 shadow-xs">
                                        <AvatarImage src={user?.avatar} alt={user?.name} />
                                        <AvatarFallback className="bg-primary/10 text-primary text-xl font-black">
                                            {user ? getInitials(user.name) : 'CU'}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h1 className="text-foreground text-2xl font-black tracking-tight sm:text-3xl">
                                                {user?.name ?? 'Customer'}
                                            </h1>
                                            <Badge className="bg-primary/10 text-primary rounded-full px-3 py-0.5 text-xs font-bold">
                                                Customer Account
                                            </Badge>
                                            {user?.email_verified_at ? (
                                                <Badge
                                                    variant="outline"
                                                    className="gap-1 rounded-full border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                                                >
                                                    <CheckCircle2 className="h-3 w-3" />
                                                    Verified
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="outline"
                                                    className="gap-1 rounded-full border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-400"
                                                >
                                                    Unverified Email
                                                </Badge>
                                            )}
                                        </div>

                                        <div className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium sm:text-sm">
                                            {user?.email && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Mail className="text-primary h-3.5 w-3.5" />
                                                    {user.email}
                                                </span>
                                            )}
                                            {user?.phone ? (
                                                <span className="inline-flex items-center gap-1.5 font-mono">
                                                    <Phone className="text-primary h-3.5 w-3.5" />
                                                    {user.phone}
                                                </span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => switchTab('profile')}
                                                    className="text-primary inline-flex cursor-pointer items-center gap-1 underline-offset-4 hover:underline"
                                                >
                                                    <Phone className="h-3.5 w-3.5" />
                                                    Add phone number to sync orders
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => openQuickBooking('rental')}
                                        className="border-border/80 h-10 rounded-full px-4 text-sm font-semibold shadow-xs"
                                    >
                                        <Car className="text-primary mr-1.5 h-4 w-4" />
                                        Rent a Car
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => openQuickBooking('workshop')}
                                        className="border-border/80 h-10 rounded-full px-4 text-sm font-semibold shadow-xs"
                                    >
                                        <Wrench className="text-primary mr-1.5 h-4 w-4" />
                                        Book Service
                                    </Button>

                                    <Button
                                        asChild
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-full px-5 text-sm font-bold shadow-[0_12px_28px_-6px_color-mix(in_oklch,var(--primary)_40%,transparent)]"
                                    >
                                        <Link href="/products">
                                            <ShoppingBag className="mr-2 h-4 w-4" />
                                            Store
                                            <ArrowRight className="ml-1.5 h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Mobile Horizontal Tab Bar */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
                        {[...activityNav, ...accountNav.map((a) => ({ ...a, count: null }))].map((item) => {
                            const Icon = item.icon;
                            const active = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => switchTab(item.id)}
                                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                                        active
                                            ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                                            : 'border-border/80 bg-card text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    <span>{item.label}</span>
                                    {item.count !== null && (
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                                                active
                                                    ? 'bg-primary-foreground/20 text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            {item.count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Unified 2-Column Account Workspace */}
                    <div className="grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
                        {/* Desktop Sticky Account Sidebar */}
                        <aside className="hidden lg:sticky lg:top-24 lg:block">
                            <Card className="border-border/70 bg-card rounded-2xl border shadow-sm">
                                <CardContent className="space-y-4 p-4">
                                    <div className="space-y-1">
                                        <p className="text-muted-foreground px-3 pb-1 text-[10px] font-bold tracking-[0.14em] uppercase">
                                            Live Bookings &amp; Orders
                                        </p>
                                        {activityNav.map((item) => {
                                            const Icon = item.icon;
                                            const active = activeTab === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => switchTab(item.id)}
                                                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                                                        active
                                                            ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                                                            : 'text-foreground/85 hover:bg-muted font-medium'
                                                    }`}
                                                >
                                                    <span className="flex items-center gap-2.5">
                                                        <Icon className="h-4 w-4" />
                                                        {item.label}
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                                            active
                                                                ? 'bg-primary-foreground/20 text-primary-foreground'
                                                                : 'bg-muted text-muted-foreground'
                                                        }`}
                                                    >
                                                        {item.count}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <Separator className="bg-border/70" />

                                    <div className="space-y-1">
                                        <p className="text-muted-foreground px-3 pb-1 text-[10px] font-bold tracking-[0.14em] uppercase">
                                            Account &amp; Settings
                                        </p>
                                        {accountNav.map((item) => {
                                            const Icon = item.icon;
                                            const active = activeTab === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => switchTab(item.id)}
                                                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                                                        active
                                                            ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                                                            : 'text-foreground/85 hover:bg-muted font-medium'
                                                    }`}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                    <span>{item.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        </aside>

                        {/* Right Main Content */}
                        <div className="min-w-0 space-y-6">
                            {/* PROFILE TAB */}
                            {activeTab === 'profile' && (
                                <div className="space-y-6">
                                    <Card className="border-border/70 bg-card rounded-2xl border shadow-sm">
                                        <CardContent className="space-y-6 p-6">
                                            <HeadingSmall
                                                title="Profile information"
                                                description="Update your photo, name, email address, and phone number used to sync orders"
                                            />

                                            {user && <AvatarUploader user={user} />}

                                            <Separator />

                                            <form onSubmit={submitProfile} className="max-w-xl space-y-5">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="profile-name">Full Name</Label>
                                                    <Input
                                                        id="profile-name"
                                                        value={profileForm.data.name}
                                                        onChange={(e) => profileForm.setData('name', e.target.value)}
                                                        required
                                                        autoComplete="name"
                                                        placeholder="Your full name"
                                                    />
                                                    <InputError message={profileForm.errors.name} />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="profile-email">Email Address</Label>
                                                    <Input
                                                        id="profile-email"
                                                        type="email"
                                                        value={profileForm.data.email}
                                                        onChange={(e) => profileForm.setData('email', e.target.value)}
                                                        required
                                                        autoComplete="username"
                                                        placeholder="Email address"
                                                    />
                                                    <InputError message={profileForm.errors.email} />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="profile-phone">Phone Number</Label>
                                                    <Input
                                                        id="profile-phone"
                                                        type="tel"
                                                        value={profileForm.data.phone}
                                                        onChange={(e) => profileForm.setData('phone', e.target.value)}
                                                        autoComplete="tel"
                                                        placeholder="+880 17XX-XXXXXX"
                                                    />
                                                    <InputError message={profileForm.errors.phone} />
                                                </div>

                                                {mustVerifyEmail && user?.email_verified_at === null && (
                                                    <div>
                                                        <p className="text-muted-foreground text-sm">
                                                            Your email address is unverified.{' '}
                                                            <Link
                                                                href={route('verification.send')}
                                                                method="post"
                                                                as="button"
                                                                className="text-primary underline underline-offset-4"
                                                            >
                                                                Click here to re-send the verification email.
                                                            </Link>
                                                        </p>
                                                        {status === 'verification-link-sent' && (
                                                            <p className="mt-2 text-sm font-medium text-emerald-600">
                                                                A new verification link has been sent to your email address.
                                                            </p>
                                                        )}
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-4">
                                                    <Button
                                                        type="submit"
                                                        disabled={profileForm.processing}
                                                        className="rounded-full px-6 font-bold"
                                                    >
                                                        Save Changes
                                                    </Button>

                                                    <Transition
                                                        show={profileForm.recentlySuccessful}
                                                        enter="transition ease-in-out"
                                                        enterFrom="opacity-0"
                                                        leave="transition ease-in-out"
                                                        leaveTo="opacity-0"
                                                    >
                                                        <p className="text-sm font-semibold text-emerald-600">Saved</p>
                                                    </Transition>
                                                </div>
                                            </form>
                                        </CardContent>
                                    </Card>

                                    <Card className="border-border/70 bg-card rounded-2xl border shadow-sm">
                                        <CardContent className="p-6">
                                            <DeleteUser />
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {/* PASSWORD TAB */}
                            {activeTab === 'password' && (
                                <Card className="border-border/70 bg-card rounded-2xl border shadow-sm">
                                    <CardContent className="space-y-6 p-6">
                                        <HeadingSmall
                                            title="Update password"
                                            description="Ensure your account is using a long, random password to stay secure"
                                        />

                                        <form onSubmit={submitPassword} className="max-w-xl space-y-5">
                                            <div className="grid gap-2">
                                                <Label htmlFor="current_password">Current Password</Label>
                                                <div className="relative">
                                                    <Input
                                                        id="current_password"
                                                        ref={currentPasswordInput}
                                                        type={showAccountPasswords.current ? 'text' : 'password'}
                                                        className="pr-10"
                                                        value={passwordForm.data.current_password}
                                                        onChange={(e) =>
                                                            passwordForm.setData('current_password', e.target.value)
                                                        }
                                                        autoComplete="current-password"
                                                        placeholder="Current password"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowAccountPasswords((p) => ({ ...p, current: !p.current }))
                                                        }
                                                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
                                                        aria-label={showAccountPasswords.current ? 'Hide password' : 'Show password'}
                                                    >
                                                        {showAccountPasswords.current ? (
                                                            <EyeOff className="h-4 w-4" />
                                                        ) : (
                                                            <Eye className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                                <InputError message={passwordForm.errors.current_password} />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="new_password">New Password</Label>
                                                <div className="relative">
                                                    <Input
                                                        id="new_password"
                                                        ref={passwordInput}
                                                        type={showAccountPasswords.next ? 'text' : 'password'}
                                                        className="pr-10"
                                                        value={passwordForm.data.password}
                                                        onChange={(e) => passwordForm.setData('password', e.target.value)}
                                                        autoComplete="new-password"
                                                        placeholder="New password"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowAccountPasswords((p) => ({ ...p, next: !p.next }))
                                                        }
                                                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
                                                        aria-label={showAccountPasswords.next ? 'Hide password' : 'Show password'}
                                                    >
                                                        {showAccountPasswords.next ? (
                                                            <EyeOff className="h-4 w-4" />
                                                        ) : (
                                                            <Eye className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                                <InputError message={passwordForm.errors.password} />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="password_confirmation">Confirm Password</Label>
                                                <div className="relative">
                                                    <Input
                                                        id="password_confirmation"
                                                        type={showAccountPasswords.confirm ? 'text' : 'password'}
                                                        className="pr-10"
                                                        value={passwordForm.data.password_confirmation}
                                                        onChange={(e) =>
                                                            passwordForm.setData('password_confirmation', e.target.value)
                                                        }
                                                        autoComplete="new-password"
                                                        placeholder="Confirm new password"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowAccountPasswords((p) => ({ ...p, confirm: !p.confirm }))
                                                        }
                                                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
                                                        aria-label={showAccountPasswords.confirm ? 'Hide password' : 'Show password'}
                                                    >
                                                        {showAccountPasswords.confirm ? (
                                                            <EyeOff className="h-4 w-4" />
                                                        ) : (
                                                            <Eye className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                                <InputError message={passwordForm.errors.password_confirmation} />
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <Button
                                                    type="submit"
                                                    disabled={passwordForm.processing}
                                                    className="rounded-full px-6 font-bold"
                                                >
                                                    Update Password
                                                </Button>

                                                <Transition
                                                    show={passwordForm.recentlySuccessful}
                                                    enter="transition ease-in-out"
                                                    enterFrom="opacity-0"
                                                    leave="transition ease-in-out"
                                                    leaveTo="opacity-0"
                                                >
                                                    <p className="text-sm font-semibold text-emerald-600">Updated</p>
                                                </Transition>
                                            </div>
                                        </form>
                                    </CardContent>
                                </Card>
                            )}

                            {/* APPEARANCE TAB */}
                            {activeTab === 'appearance' && (
                                <Card className="border-border/70 bg-card rounded-2xl border shadow-sm">
                                    <CardContent className="space-y-6 p-6">
                                        <HeadingSmall
                                            title="Appearance settings"
                                            description="Choose Light, Dark, or System theme for your Bismillah Automobile experience"
                                        />
                                        <AppearanceTabs />
                                    </CardContent>
                                </Card>
                            )}

                            {/* ACTIVITY TABS */}
                            {isActivityTab && (
                                <>
                                    {/* Live Tracking Status Bar */}
                                    <div className="border-border/70 bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 shadow-xs sm:px-5">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                                                Live Booking Tracker
                                            </span>
                                            <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
                                                <span>
                                                    <strong className="text-foreground">{liveSummary.activeCount}</strong> Active
                                                </span>
                                                <span>•</span>
                                                <span>
                                                    <strong className="text-foreground">{liveSummary.completedCount}</strong> Completed
                                                </span>
                                                <span className="hidden sm:inline">• Auto-updates every 15s</span>
                                            </div>
                                        </div>

                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={refreshing}
                                            onClick={handleManualRefresh}
                                            className="h-8 gap-1.5 rounded-full px-3 text-xs font-semibold"
                                        >
                                            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                                            <span>{refreshing ? 'Refreshing...' : 'Refresh Status'}</span>
                                        </Button>
                                    </div>

                                    {activeTab === 'all' && totalActivity === 0 ? (
                                        <Card className="border-border bg-card rounded-2xl border-dashed">
                                            <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                                <div className="bg-primary/10 text-primary mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
                                                    <Activity className="h-7 w-7" />
                                                </div>
                                                <h2 className="text-foreground text-xl font-extrabold tracking-tight">
                                                    No bookings or orders yet
                                                </h2>
                                                <p className="text-muted-foreground mt-1.5 max-w-md text-sm">
                                                    Reserve a Sky Net rental car, book a workshop service, or order spare parts — you&apos;ll be
                                                    able to follow every stage live right here.
                                                </p>
                                                <div className="mt-6 flex flex-wrap justify-center gap-3">
                                                    <Button
                                                        type="button"
                                                        onClick={() => openQuickBooking('rental')}
                                                        className="rounded-full px-6 font-bold shadow-sm"
                                                    >
                                                        <Car className="mr-1.5 h-4 w-4" />
                                                        Book a Rental Car
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => openQuickBooking('workshop')}
                                                        className="rounded-full px-6 font-semibold"
                                                    >
                                                        <Wrench className="mr-1.5 h-4 w-4" />
                                                        Book Workshop Service
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ) : (
                                        <div className="space-y-8">
                                            {/* Rent Car Trips with Live 4-Step Process Tracker */}
                                            {showRentals && (
                                                <section className="space-y-4">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className="bg-primary h-4 w-1 rounded-full" />
                                                            <h2 className="text-foreground text-lg font-black tracking-tight">
                                                                Sky Net Rent A Car Bookings
                                                            </h2>
                                                            <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                                                {rentBookings.length}
                                                            </Badge>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => openQuickBooking('rental')}
                                                            className="text-primary h-8 rounded-full px-3 text-xs font-bold"
                                                        >
                                                            + New Rental
                                                        </Button>
                                                    </div>

                                                    {rentBookings.length === 0 ? (
                                                        <Card className="border-border bg-card/60 rounded-2xl border-dashed">
                                                            <CardContent className="flex flex-col items-center justify-between gap-3 p-6 sm:flex-row">
                                                                <p className="text-muted-foreground text-sm">
                                                                    You haven&apos;t reserved any rental cars yet.
                                                                </p>
                                                                <Button size="sm" asChild className="rounded-full px-5 font-bold">
                                                                    <Link href="/rent-car">Explore Fleet</Link>
                                                                </Button>
                                                            </CardContent>
                                                        </Card>
                                                    ) : (
                                                        <div className="space-y-4">
                                                            {rentBookings.map((trip) => {
                                                                const isHighlighted =
                                                                    Boolean(highlightRef) &&
                                                                    highlightRef.toUpperCase() === trip.referenceCode.toUpperCase();
                                                                const showDriverCard =
                                                                    (trip.driverName || trip.driverPhone) &&
                                                                    ['confirmed', 'on_trip'].includes(trip.tripStatus.toLowerCase());

                                                                return (
                                                                    <Card
                                                                        key={trip.id}
                                                                        id={`track-${trip.referenceCode}`}
                                                                        className={`bg-card rounded-2xl border shadow-xs transition-all hover:shadow-md ${
                                                                            isHighlighted
                                                                                ? 'border-primary ring-primary/15 ring-4'
                                                                                : 'border-border/70 hover:border-primary/40'
                                                                        }`}
                                                                    >
                                                                        <CardContent className="space-y-4 p-5">
                                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                <div className="flex flex-wrap items-center gap-2">
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => copyRefCode(trip.referenceCode)}
                                                                                        className="bg-muted hover:bg-muted/80 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-foreground transition-colors"
                                                                                        title="Copy reference code"
                                                                                    >
                                                                                        <span>{trip.referenceCode}</span>
                                                                                        {copiedCode === trip.referenceCode ? (
                                                                                            <Check className="h-3 w-3 text-emerald-600" />
                                                                                        ) : (
                                                                                            <Copy className="text-muted-foreground h-3 w-3" />
                                                                                        )}
                                                                                    </button>
                                                                                    {isHighlighted && (
                                                                                        <Badge className="bg-primary text-primary-foreground rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                                                                                            Tracked Booking
                                                                                        </Badge>
                                                                                    )}
                                                                                    <Badge
                                                                                        variant="outline"
                                                                                        className="rounded-full text-[10px] capitalize"
                                                                                    >
                                                                                        {trip.tripType.replace('_', ' ')}
                                                                                    </Badge>
                                                                                </div>
                                                                                <div className="flex flex-wrap items-center gap-1.5">
                                                                                    {linkedInvoicesByKey[`rent_booking:${trip.id}`] && (
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() =>
                                                                                                setReceiptInvoice(
                                                                                                    linkedInvoicesByKey[`rent_booking:${trip.id}`],
                                                                                                )
                                                                                            }
                                                                                            className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold transition-colors"
                                                                                        >
                                                                                            <Printer className="h-3 w-3" />
                                                                                            {linkedInvoicesByKey[`rent_booking:${trip.id}`].invoiceCode}
                                                                                        </button>
                                                                                    )}
                                                                                    <StatusBadge status={trip.tripStatus} />
                                                                                    <StatusBadge status={trip.paymentStatus} />
                                                                                </div>
                                                                            </div>

                                                                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                                                                <div>
                                                                                    <h3 className="text-foreground text-base font-extrabold sm:text-lg">
                                                                                        {trip.carName}
                                                                                    </h3>
                                                                                    <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs font-medium sm:text-sm">
                                                                                        <MapPin className="text-primary h-3.5 w-3.5 shrink-0" />
                                                                                        <span>
                                                                                            {trip.fromLocation} → {trip.toLocation}
                                                                                        </span>
                                                                                    </p>
                                                                                </div>
                                                                                <div className="sm:text-right">
                                                                                    <p className="text-muted-foreground text-[11px] font-medium">
                                                                                        Estimated Fare
                                                                                    </p>
                                                                                    <p className="text-primary font-mono text-lg font-black">
                                                                                        {trip.fareAmount > 0
                                                                                            ? `৳${trip.fareAmount.toLocaleString()}`
                                                                                            : 'Quote on Confirmation'}
                                                                                    </p>
                                                                                </div>
                                                                            </div>

                                                                            {/* Live 4-Step Rental Progress Tracker */}
                                                                            <BookingProcessStepper kind="rental" status={trip.tripStatus} />

                                                                            {/* Assigned Chauffeur Strip when Confirmed / On Trip */}
                                                                            {showDriverCard && (
                                                                                <div className="border-primary/20 bg-primary/[0.04] flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs">
                                                                                    <div className="flex items-center gap-2.5">
                                                                                        <div className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                                                                                            <UserCheck className="h-4 w-4" />
                                                                                        </div>
                                                                                        <div>
                                                                                            <p className="text-muted-foreground text-[11px] font-medium">
                                                                                                Assigned Chauffeur
                                                                                            </p>
                                                                                            <p className="text-foreground font-bold">
                                                                                                {trip.driverName || 'Sky Net Chauffeur'}
                                                                                                {trip.driverPhone ? ` · ${trip.driverPhone}` : ''}
                                                                                            </p>
                                                                                        </div>
                                                                                    </div>
                                                                                    {trip.driverPhone && (
                                                                                        <Button
                                                                                            size="sm"
                                                                                            variant="outline"
                                                                                            asChild
                                                                                            className="h-8 gap-1.5 rounded-full px-3 text-xs font-bold"
                                                                                        >
                                                                                            <a href={toTelHref(trip.driverPhone)}>
                                                                                                <Phone className="text-primary h-3.5 w-3.5" />
                                                                                                Call Chauffeur
                                                                                            </a>
                                                                                        </Button>
                                                                                    )}
                                                                                </div>
                                                                            )}

                                                                            {trip.notes && (
                                                                                <p className="bg-muted/40 text-muted-foreground rounded-xl px-3 py-2 text-xs">
                                                                                    {trip.notes}
                                                                                </p>
                                                                            )}

                                                                            <Separator className="bg-border/60" />

                                                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                                                <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1">
                                                                                    <span className="text-foreground/85 inline-flex items-center gap-1.5 font-semibold">
                                                                                        <Calendar className="text-primary h-3.5 w-3.5" />
                                                                                        Pickup: {formatDate(trip.pickupDate)}
                                                                                        {trip.pickupTime ? ` · ${trip.pickupTime}` : ''}
                                                                                    </span>
                                                                                    <span className="inline-flex items-center gap-1">
                                                                                        <Clock className="h-3.5 w-3.5" />
                                                                                        Booked {formatDate(trip.createdAt)}
                                                                                    </span>
                                                                                </div>

                                                                                <div className="flex flex-wrap items-center gap-2">
                                                                                    {trip.tripStatus === 'pending' && (
                                                                                        <Button
                                                                                            type="button"
                                                                                            size="sm"
                                                                                            variant="ghost"
                                                                                            onClick={() =>
                                                                                                setCancelTarget({
                                                                                                    type: 'rent_booking',
                                                                                                    id: trip.id,
                                                                                                    referenceCode: trip.referenceCode,
                                                                                                    title: `${trip.carName} (${trip.fromLocation} → ${trip.toLocation})`,
                                                                                                })
                                                                                            }
                                                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                        >
                                                                                            <XCircle className="h-3 w-3" />
                                                                                            Cancel Request
                                                                                        </Button>
                                                                                    )}
                                                                                    {reviewedKeys.includes(`rent_booking:${trip.id}`) ? (
                                                                                        <Badge
                                                                                            variant="secondary"
                                                                                            className="gap-1 rounded-full text-[11px]"
                                                                                        >
                                                                                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                                                            Reviewed
                                                                                        </Badge>
                                                                                    ) : trip.tripStatus !== 'cancelled' ? (
                                                                                        <Button
                                                                                            type="button"
                                                                                            size="sm"
                                                                                            variant="outline"
                                                                                            onClick={() =>
                                                                                                openReviewModal(
                                                                                                    'rent_booking',
                                                                                                    trip.id,
                                                                                                    `${trip.carName} (${trip.fromLocation} → ${trip.toLocation})`,
                                                                                                )
                                                                                            }
                                                                                            className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                        >
                                                                                            <MessageSquarePlus className="text-primary h-3 w-3" />
                                                                                            Leave Review
                                                                                        </Button>
                                                                                    ) : null}
                                                                                </div>
                                                                            </div>
                                                                        </CardContent>
                                                                    </Card>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </section>
                                            )}

                                            {/* Workshop Bookings & Unified Live Job Cards */}
                                            {showRequests && (
                                                <>
                                                    <section className="space-y-4">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <div className="flex items-center gap-2.5">
                                                                <div className="bg-primary h-4 w-1 rounded-full" />
                                                                <h2 className="text-foreground text-lg font-black tracking-tight">
                                                                    Workshop Service Bookings
                                                                </h2>
                                                                <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                                                    {serviceBookings.length}
                                                                </Badge>
                                                            </div>
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="ghost"
                                                                onClick={() => openQuickBooking('workshop')}
                                                                className="text-primary h-8 rounded-full px-3 text-xs font-bold"
                                                            >
                                                                + Book Service
                                                            </Button>
                                                        </div>

                                                        {serviceBookings.length === 0 ? (
                                                            <Card className="border-border bg-card/60 rounded-2xl border-dashed">
                                                                <CardContent className="flex flex-col items-center justify-between gap-3 p-6 sm:flex-row">
                                                                    <p className="text-muted-foreground text-sm">
                                                                        No workshop service bookings yet.
                                                                    </p>
                                                                    <Button size="sm" asChild className="rounded-full px-5 font-bold">
                                                                        <Link href="/services">Book a Service</Link>
                                                                    </Button>
                                                                </CardContent>
                                                            </Card>
                                                        ) : (
                                                            <div className="space-y-4">
                                                                {serviceBookings.map((booking) => {
                                                                    const linkedJob = jobCardByBookingId.get(booking.id);
                                                                    const isHighlighted =
                                                                        Boolean(highlightRef) &&
                                                                        highlightRef.toUpperCase() === booking.reference_code.toUpperCase();

                                                                    return (
                                                                        <Card
                                                                            key={booking.id}
                                                                            id={`track-${booking.reference_code}`}
                                                                            className={`bg-card rounded-2xl border shadow-xs transition-all hover:shadow-md ${
                                                                                isHighlighted
                                                                                    ? 'border-primary ring-primary/15 ring-4'
                                                                                    : 'border-border/70 hover:border-primary/40'
                                                                            }`}
                                                                        >
                                                                            <CardContent className="space-y-4 p-5">
                                                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => copyRefCode(booking.reference_code)}
                                                                                            className="bg-muted hover:bg-muted/80 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-foreground transition-colors"
                                                                                            title="Copy reference code"
                                                                                        >
                                                                                            <span>{booking.reference_code}</span>
                                                                                            {copiedCode === booking.reference_code ? (
                                                                                                <Check className="h-3 w-3 text-emerald-600" />
                                                                                            ) : (
                                                                                                <Copy className="text-muted-foreground h-3 w-3" />
                                                                                            )}
                                                                                        </button>
                                                                                        {linkedJob && (
                                                                                            <Badge
                                                                                                variant="secondary"
                                                                                                className="font-mono text-[11px] font-bold"
                                                                                            >
                                                                                                Job {linkedJob.jobCode}
                                                                                            </Badge>
                                                                                        )}
                                                                                        {isHighlighted && (
                                                                                            <Badge className="bg-primary text-primary-foreground rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                                                                                                Tracked Booking
                                                                                            </Badge>
                                                                                        )}
                                                                                    </div>
                                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                                        {(() => {
                                                                                            const inv =
                                                                                                linkedInvoicesByKey[`booking:${booking.id}`] ??
                                                                                                (linkedJob
                                                                                                    ? linkedInvoicesByKey[`job_card:${linkedJob.id}`]
                                                                                                    : undefined);
                                                                                            if (!inv) return null;
                                                                                            return (
                                                                                                <button
                                                                                                    type="button"
                                                                                                    onClick={() => setReceiptInvoice(inv)}
                                                                                                    className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold transition-colors"
                                                                                                >
                                                                                                    <Printer className="h-3 w-3" />
                                                                                                    {inv.invoiceCode}
                                                                                                </button>
                                                                                            );
                                                                                        })()}
                                                                                        <StatusBadge
                                                                                            status={linkedJob ? linkedJob.stage : booking.status}
                                                                                        />
                                                                                        {linkedJob && (
                                                                                            <StatusBadge status={linkedJob.paymentStatus} />
                                                                                        )}
                                                                                    </div>
                                                                                </div>

                                                                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                                                                    <div>
                                                                                        <h3 className="text-foreground text-base font-extrabold sm:text-lg">
                                                                                            {booking.service_or_vehicle}
                                                                                        </h3>
                                                                                        {(booking.vehicle_model_or_pickup || linkedJob) && (
                                                                                            <p className="text-muted-foreground mt-0.5 text-xs font-medium sm:text-sm">
                                                                                                {linkedJob
                                                                                                    ? `${linkedJob.vehicleModel} (${linkedJob.vehicleNumber}) · Mechanic: ${linkedJob.mechanicName ?? 'Assigned'}`
                                                                                                    : booking.vehicle_model_or_pickup}
                                                                                            </p>
                                                                                        )}
                                                                                    </div>
                                                                                    {linkedJob && (
                                                                                        <div className="sm:text-right">
                                                                                            <p className="text-muted-foreground text-[11px] font-medium">
                                                                                                Workshop Bill
                                                                                            </p>
                                                                                            <p className="text-primary font-mono text-lg font-black">
                                                                                                ৳{linkedJob.totalAmount.toLocaleString()}
                                                                                            </p>
                                                                                            {linkedJob.dueAmount > 0 && (
                                                                                                <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                                                                                    Due: ৳{linkedJob.dueAmount.toLocaleString()}
                                                                                                </p>
                                                                                            )}
                                                                                        </div>
                                                                                    )}
                                                                                </div>

                                                                                {/* Unified Live Process Stepper */}
                                                                                <BookingProcessStepper
                                                                                    kind={linkedJob ? 'job_card' : 'workshop'}
                                                                                    status={linkedJob ? linkedJob.stage : booking.status}
                                                                                />

                                                                                {linkedJob && linkedJob.items.length > 0 && (
                                                                                    <div className="border-border/60 bg-muted/30 space-y-1 rounded-xl border p-3 text-xs">
                                                                                        <p className="text-foreground font-semibold">
                                                                                            Parts &amp; Items Used
                                                                                        </p>
                                                                                        {linkedJob.items.map((item) => (
                                                                                            <div
                                                                                                key={item.id}
                                                                                                className="text-muted-foreground flex items-center justify-between"
                                                                                            >
                                                                                                <span>
                                                                                                    {item.itemName} × {item.quantity}
                                                                                                </span>
                                                                                                <span className="text-foreground font-mono font-semibold">
                                                                                                    ৳{item.lineTotal.toLocaleString()}
                                                                                                </span>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}

                                                                                {booking.notes && (
                                                                                    <p className="bg-muted/40 text-muted-foreground rounded-xl px-3 py-2 text-xs">
                                                                                        {booking.notes}
                                                                                    </p>
                                                                                )}

                                                                                <Separator className="bg-border/60" />

                                                                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                                                    <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1">
                                                                                        <span className="text-foreground/85 inline-flex items-center gap-1.5 font-semibold">
                                                                                            <Calendar className="text-primary h-3.5 w-3.5" />
                                                                                            {linkedJob?.estimatedDelivery
                                                                                                ? `Est. Delivery: ${formatDate(linkedJob.estimatedDelivery)}`
                                                                                                : `Preferred: ${formatDate(booking.preferred_date)}`}
                                                                                        </span>
                                                                                        <span className="inline-flex items-center gap-1">
                                                                                            <Clock className="h-3.5 w-3.5" />
                                                                                            Booked {formatDate(booking.created_at)}
                                                                                        </span>
                                                                                    </div>

                                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                                        {booking.status === 'pending' && !linkedJob && (
                                                                                            <Button
                                                                                                type="button"
                                                                                                size="sm"
                                                                                                variant="ghost"
                                                                                                onClick={() =>
                                                                                                    setCancelTarget({
                                                                                                        type: 'booking',
                                                                                                        id: booking.id,
                                                                                                        referenceCode: booking.reference_code,
                                                                                                        title: booking.service_or_vehicle,
                                                                                                    })
                                                                                                }
                                                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                            >
                                                                                                <XCircle className="h-3 w-3" />
                                                                                                Cancel Request
                                                                                            </Button>
                                                                                        )}
                                                                                        {reviewedKeys.includes(`booking:${booking.id}`) ? (
                                                                                            <Badge
                                                                                                variant="secondary"
                                                                                                className="gap-1 rounded-full text-[11px]"
                                                                                            >
                                                                                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                                                                Reviewed
                                                                                            </Badge>
                                                                                        ) : booking.status !== 'cancelled' ? (
                                                                                            <Button
                                                                                                type="button"
                                                                                                size="sm"
                                                                                                variant="outline"
                                                                                                onClick={() =>
                                                                                                    openReviewModal(
                                                                                                        'booking',
                                                                                                        booking.id,
                                                                                                        booking.service_or_vehicle,
                                                                                                    )
                                                                                                }
                                                                                                className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                            >
                                                                                                <MessageSquarePlus className="text-primary h-3 w-3" />
                                                                                                Leave Review
                                                                                            </Button>
                                                                                        ) : null}
                                                                                    </div>
                                                                                </div>
                                                                            </CardContent>
                                                                        </Card>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </section>

                                                    {/* Standalone Walk-In Job Cards (created directly at workshop counter) */}
                                                    {standaloneJobCards.length > 0 && (
                                                        <section className="space-y-4">
                                                            <div className="flex items-center gap-2.5">
                                                                <div className="bg-primary h-4 w-1 rounded-full" />
                                                                <h2 className="text-foreground text-lg font-black tracking-tight">
                                                                    Live Workshop Job Cards
                                                                </h2>
                                                                <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                                                    {standaloneJobCards.length}
                                                                </Badge>
                                                            </div>

                                                            <div className="space-y-4">
                                                                {standaloneJobCards.map((job) => (
                                                                    <Card
                                                                        key={job.id}
                                                                        className="border-border/70 bg-card hover:border-primary/40 rounded-2xl border shadow-xs transition-all hover:shadow-md"
                                                                    >
                                                                        <CardContent className="space-y-4 p-5">
                                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                <span className="bg-muted text-foreground rounded-md px-2.5 py-1 font-mono text-xs font-bold">
                                                                                    {job.jobCode}
                                                                                </span>
                                                                                <div className="flex flex-wrap items-center gap-1.5">
                                                                                    {linkedInvoicesByKey[`job_card:${job.id}`] && (
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() =>
                                                                                                setReceiptInvoice(
                                                                                                    linkedInvoicesByKey[`job_card:${job.id}`],
                                                                                                )
                                                                                            }
                                                                                            className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold transition-colors"
                                                                                        >
                                                                                            <Receipt className="h-3 w-3" />
                                                                                            {linkedInvoicesByKey[`job_card:${job.id}`].invoiceCode}
                                                                                        </button>
                                                                                    )}
                                                                                    <StatusBadge status={job.stage} />
                                                                                    <StatusBadge status={job.paymentStatus} />
                                                                                </div>
                                                                            </div>

                                                                            <div>
                                                                                <h3 className="text-foreground text-base font-extrabold">
                                                                                    {job.vehicleModel} ({job.vehicleNumber})
                                                                                </h3>
                                                                                <p className="text-muted-foreground mt-0.5 text-xs font-medium">
                                                                                    Mechanic: {job.mechanicName ?? 'Assigned at Workshop'}
                                                                                    {job.estimatedDelivery
                                                                                        ? ` • Est. Delivery: ${formatDate(job.estimatedDelivery)}`
                                                                                        : ''}
                                                                                </p>
                                                                            </div>

                                                                            <BookingProcessStepper kind="job_card" status={job.stage} />

                                                                            {job.items.length > 0 && (
                                                                                <div className="border-border/60 bg-muted/30 space-y-1 rounded-xl border p-3 text-xs">
                                                                                    <p className="text-foreground font-semibold">
                                                                                        Parts &amp; Items Used
                                                                                    </p>
                                                                                    {job.items.map((item) => (
                                                                                        <div
                                                                                            key={item.id}
                                                                                            className="text-muted-foreground flex items-center justify-between"
                                                                                        >
                                                                                            <span>
                                                                                                {item.itemName} × {item.quantity}
                                                                                            </span>
                                                                                            <span className="text-foreground font-mono font-semibold">
                                                                                                ৳{item.lineTotal.toLocaleString()}
                                                                                            </span>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            )}

                                                                            <div className="border-border/60 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs">
                                                                                <div className="space-y-0.5">
                                                                                    <span className="text-muted-foreground">
                                                                                        Total:{' '}
                                                                                        <strong className="text-foreground font-mono">
                                                                                            ৳{job.totalAmount.toLocaleString()}
                                                                                        </strong>
                                                                                    </span>
                                                                                    {job.dueAmount > 0 && (
                                                                                        <span className="block text-amber-600 dark:text-amber-400">
                                                                                            Due:{' '}
                                                                                            <strong className="font-mono">
                                                                                                ৳{job.dueAmount.toLocaleString()}
                                                                                            </strong>
                                                                                        </span>
                                                                                    )}
                                                                                </div>
                                                                                <span className="text-muted-foreground inline-flex items-center gap-1">
                                                                                    <Clock className="h-3.5 w-3.5" />
                                                                                    {formatDate(job.createdAt)}
                                                                                </span>
                                                                            </div>
                                                                        </CardContent>
                                                                    </Card>
                                                                ))}
                                                            </div>
                                                        </section>
                                                    )}
                                                </>
                                            )}

                                            {/* Product Orders */}
                                            {showOrders && (
                                                <section className="space-y-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="bg-primary h-4 w-1 rounded-full" />
                                                        <h2 className="text-foreground text-lg font-black tracking-tight">
                                                            Parts &amp; Vehicle Orders
                                                        </h2>
                                                        <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                                            {productOrders.length}
                                                        </Badge>
                                                    </div>

                                                    {productOrders.length === 0 ? (
                                                        <Card className="border-border bg-card/60 rounded-2xl border-dashed">
                                                            <CardContent className="flex flex-col items-center justify-between gap-3 p-6 sm:flex-row">
                                                                <p className="text-muted-foreground text-sm">
                                                                    You haven&apos;t placed any parts or vehicle orders yet.
                                                                </p>
                                                                <Button size="sm" asChild className="rounded-full px-5 font-bold">
                                                                    <Link href="/products">Browse Store</Link>
                                                                </Button>
                                                            </CardContent>
                                                        </Card>
                                                    ) : (
                                                        <div className="space-y-4">
                                                            {productOrders.map((order) => {
                                                                const isHighlighted =
                                                                    Boolean(highlightRef) &&
                                                                    highlightRef.toUpperCase() === order.orderCode.toUpperCase();

                                                                return (
                                                                    <Card
                                                                        key={order.id}
                                                                        id={`track-${order.orderCode}`}
                                                                        className={`bg-card rounded-2xl border shadow-xs transition-all hover:shadow-md ${
                                                                            isHighlighted
                                                                                ? 'border-primary ring-primary/15 ring-4'
                                                                                : 'border-border/70 hover:border-primary/40'
                                                                        }`}
                                                                    >
                                                                        <CardContent className="space-y-4 p-5">
                                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                <div className="flex flex-wrap items-center gap-2">
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => copyRefCode(order.orderCode)}
                                                                                        className="bg-muted hover:bg-muted/80 inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-foreground transition-colors"
                                                                                        title="Copy order code"
                                                                                    >
                                                                                        <span>{order.orderCode}</span>
                                                                                        {copiedCode === order.orderCode ? (
                                                                                            <Check className="h-3 w-3 text-emerald-600" />
                                                                                        ) : (
                                                                                            <Copy className="text-muted-foreground h-3 w-3" />
                                                                                        )}
                                                                                    </button>
                                                                                    {isHighlighted && (
                                                                                        <Badge className="bg-primary text-primary-foreground rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                                                                                            Tracked Order
                                                                                        </Badge>
                                                                                    )}
                                                                                </div>
                                                                                <div className="flex flex-wrap items-center gap-1.5">
                                                                                    {linkedInvoicesByKey[`product_order:${order.id}`] && (
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() =>
                                                                                                setReceiptInvoice(
                                                                                                    linkedInvoicesByKey[`product_order:${order.id}`],
                                                                                                )
                                                                                            }
                                                                                            className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold transition-colors"
                                                                                        >
                                                                                            <Printer className="h-3 w-3" />
                                                                                            {linkedInvoicesByKey[`product_order:${order.id}`].invoiceCode}
                                                                                        </button>
                                                                                    )}
                                                                                    <Badge variant="secondary" className="text-[11px] uppercase">
                                                                                        {order.paymentMethod === 'cod'
                                                                                            ? 'COD'
                                                                                            : order.paymentMethod || 'COD'}
                                                                                    </Badge>
                                                                                    <StatusBadge status={order.orderStatus} />
                                                                                    <StatusBadge status={order.paymentStatus} />
                                                                                </div>
                                                                            </div>

                                                                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                                                                <div>
                                                                                    <h3 className="text-foreground text-base font-extrabold sm:text-lg">
                                                                                        {order.productName}
                                                                                    </h3>
                                                                                    <p className="text-muted-foreground mt-0.5 text-xs">
                                                                                        SKU:{' '}
                                                                                        <span className="font-mono font-semibold">
                                                                                            {order.productSku || 'N/A'}
                                                                                        </span>{' '}
                                                                                        · Qty:{' '}
                                                                                        <strong className="text-foreground">
                                                                                            {order.quantity}
                                                                                        </strong>
                                                                                        {order.paymentTrxId && (
                                                                                            <>
                                                                                                {' '}
                                                                                                · TrxID:{' '}
                                                                                                <span className="text-foreground font-mono font-semibold">
                                                                                                    {order.paymentTrxId}
                                                                                                </span>
                                                                                            </>
                                                                                        )}
                                                                                    </p>
                                                                                </div>
                                                                                <div className="sm:text-right">
                                                                                    <p className="text-muted-foreground text-[11px] font-medium">
                                                                                        Total Payable
                                                                                    </p>
                                                                                    <p className="text-primary font-mono text-lg font-black">
                                                                                        ৳{order.totalAmount.toLocaleString()}
                                                                                    </p>
                                                                                </div>
                                                                            </div>

                                                                            {/* Live 3-Step Order Progress Tracker */}
                                                                            <BookingProcessStepper kind="order" status={order.orderStatus} />

                                                                            {order.items && order.items.length > 1 && (
                                                                                <div className="border-border/60 bg-muted/30 space-y-1.5 rounded-xl border p-3 text-xs">
                                                                                    <p className="text-foreground font-semibold">
                                                                                        Items in this order ({order.items.length})
                                                                                    </p>
                                                                                    {order.items.map((line) => (
                                                                                        <div
                                                                                            key={line.id}
                                                                                            className="text-muted-foreground flex items-center justify-between gap-2"
                                                                                        >
                                                                                            <span className="min-w-0 truncate">
                                                                                                {line.productName} ×{' '}
                                                                                                <strong className="text-foreground">{line.quantity}</strong>
                                                                                            </span>
                                                                                            <span className="text-foreground shrink-0 font-mono font-semibold tabular-nums">
                                                                                                ৳{line.lineTotal.toLocaleString()}
                                                                                            </span>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            )}

                                                                            {order.deliveryAddress && (
                                                                                <p className="text-muted-foreground flex items-start gap-1.5 text-xs">
                                                                                    <MapPin className="text-primary mt-0.5 h-3.5 w-3.5 shrink-0" />
                                                                                    <span>{order.deliveryAddress}</span>
                                                                                </p>
                                                                            )}

                                                                            <Separator className="bg-border/60" />

                                                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                                                <span className="text-muted-foreground inline-flex items-center gap-1 font-medium">
                                                                                    <Clock className="h-3.5 w-3.5" />
                                                                                    Ordered {formatDate(order.createdAt)}
                                                                                </span>
                                                                                <div className="flex flex-wrap items-center gap-2">
                                                                                    {order.orderStatus === 'pending' && (
                                                                                        <Button
                                                                                            type="button"
                                                                                            size="sm"
                                                                                            variant="ghost"
                                                                                            onClick={() =>
                                                                                                setCancelTarget({
                                                                                                    type: 'product_order',
                                                                                                    id: order.id,
                                                                                                    referenceCode: order.orderCode,
                                                                                                    title: `${order.productName} × ${order.quantity}`,
                                                                                                })
                                                                                            }
                                                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                        >
                                                                                            <XCircle className="h-3 w-3" />
                                                                                            Cancel Order
                                                                                        </Button>
                                                                                    )}
                                                                                    {reviewedKeys.includes(`product_order:${order.id}`) ? (
                                                                                        <Badge
                                                                                            variant="secondary"
                                                                                            className="gap-1 rounded-full text-[11px]"
                                                                                        >
                                                                                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                                                            Reviewed
                                                                                        </Badge>
                                                                                    ) : order.orderStatus !== 'cancelled' ? (
                                                                                        <Button
                                                                                            type="button"
                                                                                            size="sm"
                                                                                            variant="outline"
                                                                                            onClick={() =>
                                                                                                openReviewModal(
                                                                                                    'product_order',
                                                                                                    order.id,
                                                                                                    order.productName,
                                                                                                )
                                                                                            }
                                                                                            className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                        >
                                                                                            <MessageSquarePlus className="text-primary h-3 w-3" />
                                                                                            Leave Review
                                                                                        </Button>
                                                                                    ) : null}
                                                                                </div>
                                                                            </div>
                                                                        </CardContent>
                                                                    </Card>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </section>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            {/* Cancel Pending Booking / Order Confirmation Dialog */}
            <Dialog open={Boolean(cancelTarget)} onOpenChange={(open) => !open && setCancelTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Cancel {cancelTarget?.type === 'product_order' ? 'Order' : 'Booking'} {cancelTarget?.referenceCode}?
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to cancel your pending {cancelTarget?.type === 'product_order' ? 'order' : 'booking'} for{' '}
                            <strong className="text-foreground">{cancelTarget?.title}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" disabled={cancelling} onClick={() => setCancelTarget(null)}>
                            Keep {cancelTarget?.type === 'product_order' ? 'Order' : 'Booking'}
                        </Button>
                        <Button type="button" variant="destructive" disabled={cancelling} onClick={submitCancelBooking}>
                            {cancelling
                                ? 'Cancelling...'
                                : cancelTarget?.type === 'product_order'
                                  ? 'Yes, Cancel Order'
                                  : 'Yes, Cancel Booking'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Review Modal */}
            <Dialog open={Boolean(reviewTarget)} onOpenChange={(open) => !open && setReviewTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Write a Review</DialogTitle>
                        <DialogDescription>
                            Share your feedback for <strong className="text-foreground">{reviewTarget?.serviceOrItem}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitCustomerReview} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Your Rating</Label>
                            <div className="flex items-center gap-1.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() => setReviewRating(n)}
                                        className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110"
                                    >
                                        <Star
                                            className={`h-6 w-6 ${
                                                n <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="account-review-comment">Your Review</Label>
                            <textarea
                                id="account-review-comment"
                                rows={3}
                                required
                                minLength={5}
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder="How was the service, product quality, or rental experience?"
                                className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setReviewTarget(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={reviewSubmitting}>
                                {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <PosReceiptModal invoice={receiptInvoice} onClose={() => setReceiptInvoice(null)} />
        </div>
    );
}
