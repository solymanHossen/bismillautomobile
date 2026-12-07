import { Transition } from '@headlessui/react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    Car,
    CheckCircle2,
    Clock,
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
    ShoppingBag,
    Star,
    User as UserIcon,
    Wrench,
} from 'lucide-react';
import { type FormEventHandler, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import AppearanceTabs from '@/components/appearance-tabs';
import { AvatarUploader } from '@/components/avatar-uploader';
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
    stage: 'inspection' | 'working' | 'painting' | 'ready' | 'delivered';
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
    reviewedKeys?: string[];
    mustVerifyEmail?: boolean;
    status?: string;
    initialTab?: string;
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
        normalized === 'delivered'
    ) {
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
    jobCards = [],
    reviewedKeys = [],
    mustVerifyEmail = false,
    status,
    initialTab = 'all',
}: CustomerAccountProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;
    const getInitials = useInitials();

    const [activeTab, setActiveTab] = useState<AccountTab>(() => resolveTab(initialTab));
    const [reviewTarget, setReviewTarget] = useState<{
        referenceType: 'booking' | 'rent_booking' | 'product_order';
        referenceId: number;
        serviceOrItem: string;
    } | null>(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewSubmitting, setReviewSubmitting] = useState(false);
    const [showAccountPasswords, setShowAccountPasswords] = useState({ current: false, next: false, confirm: false });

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

    const totalActivity = productOrders.length + bookings.length + rentBookings.length;

    const activityNav = useMemo(
        () => [
            { id: 'all' as const, label: 'All Activity', icon: LayoutGrid, count: totalActivity },
            { id: 'orders' as const, label: 'Product Orders', icon: Package, count: productOrders.length },
            { id: 'requests' as const, label: 'Service Requests', icon: Wrench, count: bookings.length },
            { id: 'rentals' as const, label: 'Car Rentals', icon: Car, count: rentBookings.length },
        ],
        [totalActivity, productOrders.length, bookings.length, rentBookings.length],
    );

    const accountNav = useMemo(
        () => [
            { id: 'profile' as const, label: 'Profile Info', icon: UserIcon },
            { id: 'password' as const, label: 'Password & Security', icon: KeyRound },
            { id: 'appearance' as const, label: 'Appearance', icon: Palette },
        ],
        [],
    );

    const showOrders = activeTab === 'all' || activeTab === 'orders';
    const showRequests = activeTab === 'all' || activeTab === 'requests';
    const showRentals = activeTab === 'all' || activeTab === 'rentals';
    const isActivityTab = showOrders || showRequests || showRentals;

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
            <Head title="My Account & Orders | Bismillah Automobile" />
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
                                <BreadcrumbPage className="font-semibold">My Account</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>

                    {/* Compact Customer Identity Banner */}
                    <Card className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
                        <CardContent className="p-5 sm:p-7">
                            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <Avatar className="h-16 w-16 border-2 border-primary/20 shadow-xs">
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
                                                <button
                                                    type="button"
                                                    onClick={() => switchTab('profile')}
                                                    className="inline-flex cursor-pointer items-center gap-1 text-primary underline-offset-4 hover:underline"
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
                                        variant="outline"
                                        asChild
                                        className="h-10 rounded-full border-border/80 px-5 text-sm font-semibold shadow-xs"
                                    >
                                        <Link href="/services">
                                            <Wrench className="mr-2 h-4 w-4 text-primary" />
                                            Book Service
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
                            <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
                                <CardContent className="space-y-4 p-4">
                                    <div className="space-y-1">
                                        <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                                            Orders &amp; Bookings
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
                                        <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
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
                                    <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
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
                                                        <p className="text-sm text-muted-foreground">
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

                                    <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
                                        <CardContent className="p-6">
                                            <DeleteUser />
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {/* PASSWORD TAB */}
                            {activeTab === 'password' && (
                                <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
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
                                                        {showAccountPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
                                                        {showAccountPasswords.next ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
                                                        {showAccountPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
                                <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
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
                                    {activeTab === 'all' && totalActivity === 0 ? (
                                        <Card className="rounded-2xl border-dashed border-border bg-card">
                                            <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                                    <ShoppingBag className="h-7 w-7" />
                                                </div>
                                                <h2 className="text-xl font-extrabold tracking-tight text-foreground">
                                                    No orders or requests yet
                                                </h2>
                                                <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                                                    When you order spare parts, book a workshop service, or reserve a
                                                    rental car using your email or phone number, everything will appear
                                                    right here.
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
                                            {/* Product Orders */}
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
                                                                                <Badge variant="secondary" className="text-[11px] uppercase">
                                                                                    {order.paymentMethod === 'cod'
                                                                                        ? 'COD'
                                                                                        : order.paymentMethod || 'COD'}
                                                                                </Badge>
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
                                                                                · Qty:{' '}
                                                                                <strong className="text-foreground">
                                                                                    {order.quantity}
                                                                                </strong>
                                                                                {order.paymentTrxId && (
                                                                                    <>
                                                                                        {' '}
                                                                                        · TrxID:{' '}
                                                                                        <span className="font-mono font-semibold text-foreground">
                                                                                            {order.paymentTrxId}
                                                                                        </span>
                                                                                    </>
                                                                                )}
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
                                                                            <div className="flex items-center gap-2">
                                                                                {reviewedKeys.includes(`product_order:${order.id}`) ? (
                                                                                    <Badge variant="secondary" className="gap-1 rounded-full text-[11px]">
                                                                                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                                                        Reviewed
                                                                                    </Badge>
                                                                                ) : order.orderStatus !== 'cancelled' ? (
                                                                                    <Button
                                                                                        type="button"
                                                                                        size="sm"
                                                                                        variant="outline"
                                                                                        onClick={() => openReviewModal('product_order', order.id, order.productName)}
                                                                                        className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                    >
                                                                                        <MessageSquarePlus className="h-3 w-3 text-primary" />
                                                                                        Leave Review
                                                                                    </Button>
                                                                                ) : null}
                                                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                                                                                    <Clock className="h-3.5 w-3.5" />
                                                                                    {formatDate(order.createdAt)}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </CardContent>
                                                                </Card>
                                                            ))}
                                                        </div>
                                                    )}
                                                </section>
                                            )}

                                            {/* Service Requests & Job Cards */}
                                            {showRequests && (
                                                <>
                                                    {jobCards.length > 0 && (
                                                        <section className="space-y-4">
                                                            <div className="flex items-center gap-2.5">
                                                                <div className="h-4 w-1 rounded-full bg-primary" />
                                                                <h2 className="text-lg font-black tracking-tight text-foreground">
                                                                    Live Workshop Job Cards
                                                                </h2>
                                                                <Badge variant="secondary" className="rounded-full px-2.5 text-xs font-bold">
                                                                    {jobCards.length}
                                                                </Badge>
                                                            </div>

                                                            <div className="grid gap-4 md:grid-cols-2">
                                                                {jobCards.map((job) => (
                                                                    <Card
                                                                        key={job.id}
                                                                        className="rounded-2xl border border-border/70 bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
                                                                    >
                                                                        <CardContent className="space-y-3 p-5">
                                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-bold text-foreground">
                                                                                    {job.jobCode}
                                                                                </span>
                                                                                <div className="flex items-center gap-1.5">
                                                                                    <Badge variant="default" className="text-[11px] capitalize">
                                                                                        {job.stage}
                                                                                    </Badge>
                                                                                    <StatusBadge status={job.paymentStatus} />
                                                                                </div>
                                                                            </div>

                                                                            <div>
                                                                                <h3 className="text-base font-extrabold text-foreground">
                                                                                    {job.vehicleModel} ({job.vehicleNumber})
                                                                                </h3>
                                                                                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                                                                                    Mechanic: {job.mechanicName ?? 'Assigned at Workshop'}
                                                                                    {job.estimatedDelivery ? ` • Est. Delivery: ${formatDate(job.estimatedDelivery)}` : ''}
                                                                                </p>
                                                                            </div>

                                                                            {/* 5-Step Live Repair Progress */}
                                                                            <div className="space-y-1.5 pt-1">
                                                                                <div className="grid grid-cols-5 gap-1">
                                                                                    {(['inspection', 'working', 'painting', 'ready', 'delivered'] as const).map((step, idx) => {
                                                                                        const stageOrder = ['inspection', 'working', 'painting', 'ready', 'delivered'];
                                                                                        const activeIdx = stageOrder.indexOf(job.stage);
                                                                                        const done = activeIdx >= idx;
                                                                                        return (
                                                                                            <div key={step} className="space-y-1 text-center">
                                                                                                <div
                                                                                                    className={`h-1.5 rounded-full transition-colors ${
                                                                                                        done ? 'bg-primary' : 'bg-muted'
                                                                                                    }`}
                                                                                                />
                                                                                                <span
                                                                                                    className={`block text-[10px] capitalize ${
                                                                                                        done ? 'font-bold text-foreground' : 'text-muted-foreground'
                                                                                                    }`}
                                                                                                >
                                                                                                    {step}
                                                                                                </span>
                                                                                            </div>
                                                                                        );
                                                                                    })}
                                                                                </div>
                                                                            </div>

                                                                            {job.items.length > 0 && (
                                                                                <div className="space-y-1 rounded-xl border border-border/60 bg-muted/30 p-3 text-xs">
                                                                                    <p className="font-semibold text-foreground">Parts &amp; Items Used</p>
                                                                                    {job.items.map((item) => (
                                                                                        <div key={item.id} className="flex items-center justify-between text-muted-foreground">
                                                                                            <span>
                                                                                                {item.itemName} × {item.quantity}
                                                                                            </span>
                                                                                            <span className="font-mono font-semibold text-foreground">
                                                                                                ৳{item.lineTotal.toLocaleString()}
                                                                                            </span>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            )}

                                                                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
                                                                                <div className="space-y-0.5">
                                                                                    <span className="text-muted-foreground">
                                                                                        Total: <strong className="font-mono text-foreground">৳{job.totalAmount.toLocaleString()}</strong>
                                                                                    </span>
                                                                                    {job.dueAmount > 0 && (
                                                                                        <span className="block text-amber-600 dark:text-amber-400">
                                                                                            Due: <strong className="font-mono">৳{job.dueAmount.toLocaleString()}</strong>
                                                                                        </span>
                                                                                    )}
                                                                                </div>
                                                                                <span className="inline-flex items-center gap-1 text-muted-foreground">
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
                                                                            {reviewedKeys.includes(`booking:${booking.id}`) ? (
                                                                                <Badge variant="secondary" className="gap-1 rounded-full text-[11px]">
                                                                                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                                                    Reviewed
                                                                                </Badge>
                                                                            ) : booking.status !== 'cancelled' ? (
                                                                                <Button
                                                                                    type="button"
                                                                                    size="sm"
                                                                                    variant="outline"
                                                                                    onClick={() => openReviewModal('booking', booking.id, booking.service_or_vehicle)}
                                                                                    className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                >
                                                                                    <MessageSquarePlus className="h-3 w-3 text-primary" />
                                                                                    Leave Review
                                                                                </Button>
                                                                            ) : (
                                                                                <span className="inline-flex items-center gap-1">
                                                                                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                                                                    {formatDate(booking.created_at)}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </CardContent>
                                                                </Card>
                                                            ))}
                                                        </div>
                                                    )}
                                                </section>
                                                </>
                                            )}

                                            {/* Rent Car Trips */}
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
                                                                            <div className="flex items-center gap-2">
                                                                                {reviewedKeys.includes(`rent_booking:${trip.id}`) ? (
                                                                                    <Badge variant="secondary" className="gap-1 rounded-full text-[11px]">
                                                                                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                                                        Reviewed
                                                                                    </Badge>
                                                                                ) : trip.tripStatus !== 'cancelled' ? (
                                                                                    <Button
                                                                                        type="button"
                                                                                        size="sm"
                                                                                        variant="outline"
                                                                                        onClick={() => openReviewModal('rent_booking', trip.id, `${trip.carName} (${trip.fromLocation} → ${trip.toLocation})`)}
                                                                                        className="h-7 gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                                                                                    >
                                                                                        <MessageSquarePlus className="h-3 w-3 text-primary" />
                                                                                        Leave Review
                                                                                    </Button>
                                                                                ) : null}
                                                                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                                                                                    <Calendar className="h-3.5 w-3.5 text-primary" />
                                                                                    {formatDate(trip.pickupDate)}
                                                                                    {trip.pickupTime ? ` · ${trip.pickupTime}` : ''}
                                                                                </span>
                                                                            </div>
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
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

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
                                                n <= reviewRating
                                                    ? 'fill-amber-400 text-amber-400'
                                                    : 'text-muted-foreground/30'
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
        </div>
    );
}
