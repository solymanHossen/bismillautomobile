import { QuickBookingModal, openQuickBooking } from '@/components/landing/quick-booking-modal';
import { CartDrawer } from '@/components/products/cart-drawer';
import { clearBookingIntent, matchesCurrentPath, readBookingIntent, redirectToBookingAuth } from '@/lib/booking-draft';
import { openCartDrawer, useCart } from '@/lib/cart-store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useInitials } from '@/hooks/use-initials';
import { type SharedData, type UserRole } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CalendarCheck2,
    Car,
    ChevronDown,
    ChevronRight,
    LayoutDashboard,
    LogOut,
    Menu,
    PackageCheck,
    Phone,
    Settings,
    ShoppingBag,
    ShoppingCart,
    Wrench,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from './brand-logo';
import { FloatingContactWidget } from './floating-contact-widget';

interface HeaderProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

interface HeaderPageData extends SharedData {
    siteSettings?: { workshopPhone?: string };
}

function toTelHref(phone: string): string {
    const digits = phone.replace(/[^0-9]/g, '');
    return `tel:${digits.startsWith('880') ? '+' : digits.startsWith('0') ? '+88' : ''}${digits}`;
}

const ROLE_LABELS: Record<UserRole, string> = {
    'super-admin': 'Super Admin',
    staff: 'Staff',
    customer: 'Customer',
};

export function Header({ onSelectBookingMode }: HeaderProps) {
    const { props, url: currentUrl } = usePage<HeaderPageData>();
    const { auth, siteSettings } = props;
    const workshopPhone = siteSettings?.workshopPhone || '01723-955460';
    const phoneHref = toTelHref(workshopPhone);
    const getInitials = useInitials();
    const { totalUnits: cartCount } = useCart();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const homeLinkRef = useRef<HTMLAnchorElement>(null);
    const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);

    const navLinks = [
        { label: 'Services', href: '/services', icon: Wrench },
        { label: 'Rent Car', href: '/rent-car', icon: Car },
        { label: 'Products', href: '/products', icon: ShoppingBag },
    ];
    const currentPath = currentUrl.split(/[?#]/)[0];
    const isNavActive = (href: string) => currentPath === href || currentPath.startsWith(`${href}/`);
    const user = auth?.user;
    const needsEmailVerification = Boolean(user && auth?.emailVerificationRequired && !user.email_verified_at);

    const [quickBookingOpen, setQuickBookingOpen] = useState(false);
    const [quickBookingMode, setQuickBookingMode] = useState<'workshop' | 'rental'>('workshop');
    const [quickBookingPreset, setQuickBookingPreset] = useState<string | undefined>(undefined);
    const [returnBookingFocusToMenu, setReturnBookingFocusToMenu] = useState(false);

    useEffect(() => {
        const openOrRedirect = (mode: 'workshop' | 'rental', preset?: string) => {
            if (!user) {
                redirectToBookingAuth(
                    {
                        kind: 'quick',
                        mode,
                        preset,
                        label: preset || (mode === 'rental' ? 'Sky Net Rent A Car' : 'Workshop Service'),
                    },
                    'login',
                );
                return;
            }

            if (needsEmailVerification) {
                redirectToBookingAuth(
                    {
                        kind: 'quick',
                        mode,
                        preset,
                        label: preset || (mode === 'rental' ? 'Sky Net Rent A Car' : 'Workshop Service'),
                    },
                    'verify-email',
                );
                return;
            }

            setQuickBookingMode(mode);
            setQuickBookingPreset(preset);
            setReturnBookingFocusToMenu(false);
            setQuickBookingOpen(true);
        };

        const handleOpenBooking = (event: Event) => {
            const custom = event as CustomEvent<{ mode?: 'workshop' | 'rental'; preset?: string }>;
            openOrRedirect(custom.detail?.mode ?? 'workshop', custom.detail?.preset);
        };

        window.addEventListener('open-quick-booking', handleOpenBooking);

        if (window.location.hash === '#booking') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            openOrRedirect('workshop', undefined);
        }

        return () => window.removeEventListener('open-quick-booking', handleOpenBooking);
    }, [user, needsEmailVerification]);

    // Automatically open the booking modal when returning from login/register/Google OAuth
    useEffect(() => {
        if (!user || needsEmailVerification || quickBookingOpen) return;
        const intent = readBookingIntent();
        if (intent?.kind === 'quick' && matchesCurrentPath(intent.returnPath)) {
            clearBookingIntent();
            setQuickBookingMode(intent.mode);
            setQuickBookingPreset(intent.preset);
            setQuickBookingOpen(true);
        }
    }, [user, needsEmailVerification, quickBookingOpen]);
    const isStaffOrAdmin = Boolean(user && user.role !== 'customer');
    const roleLabel = user?.role ? (ROLE_LABELS[user.role] ?? 'Member') : 'Member';

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 15);
        };
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <header
                className={`automobile-header sticky top-0 right-0 left-0 z-50 w-full border-b py-2.5 font-sans backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-200 lg:py-3 ${
                    scrolled ? 'bg-card/95 border-border/90 shadow-[0_4px_18px_-12px_rgba(15,23,42,0.22)]' : 'bg-card/95 border-border/65'
                }`}
            >
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                    <Link
                        ref={homeLinkRef}
                        href="/"
                        aria-label="Bismillah Automobile home"
                        className="focus-visible:ring-ring flex min-h-11 min-w-0 shrink-0 items-center rounded-lg focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none"
                    >
                        <BrandLogo className="[&_img]:h-14 sm:[&_img]:h-16" />
                    </Link>

                    <nav aria-label="Main navigation" className="bg-muted/65 hidden items-center gap-1 rounded-2xl p-1 text-sm font-semibold lg:flex">
                        {navLinks.map((item) => {
                            const active = isNavActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`focus-visible:ring-ring relative flex min-h-11 items-center rounded-xl px-4 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${
                                        active
                                            ? 'bg-card text-primary font-bold shadow-xs'
                                            : 'text-muted-foreground hover:bg-card/75 hover:text-foreground'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="hidden items-center gap-3 lg:flex">
                        <a
                            href={phoneHref}
                            className="bg-muted/50 text-foreground hover:bg-muted hover:text-primary focus-visible:ring-ring flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <Phone className="text-primary h-4 w-4" />
                            <span className="tabular-nums">{workshopPhone}</span>
                        </a>

                        <button
                            type="button"
                            onClick={() => openCartDrawer('cart')}
                            aria-label={cartCount > 0 ? `Open shopping cart (${cartCount} items)` : 'Open shopping cart'}
                            className="border-border/80 bg-card text-foreground hover:bg-muted/70 hover:text-primary focus-visible:ring-ring relative flex h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-bold shadow-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                        >
                            <ShoppingCart className="text-primary h-4 w-4" aria-hidden="true" />
                            <span>Cart</span>
                            {cartCount > 0 && (
                                <span className="bg-primary text-primary-foreground inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[11px] leading-none font-extrabold tabular-nums">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </button>

                        {user ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="border-border/80 bg-card hover:bg-muted/60 focus-visible:ring-ring flex h-11 cursor-pointer items-center gap-2 rounded-xl border py-1 pr-3 pl-1.5 shadow-xs transition-colors outline-none focus-visible:ring-2"
                                        aria-label="Open account menu"
                                    >
                                        <Avatar className="border-primary/20 h-7 w-7 border">
                                            <AvatarImage src={user.avatar} alt={user.name} />
                                            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                                                {getInitials(user.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-foreground max-w-[110px] truncate text-sm font-semibold">{user.name}</span>
                                        <ChevronDown className="text-muted-foreground h-3.5 w-3.5 shrink-0" />
                                    </button>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent
                                    align="end"
                                    sideOffset={10}
                                    className="border-border/70 bg-card w-80 rounded-2xl p-2.5 shadow-xl"
                                >
                                    <DropdownMenuLabel className="p-0 font-normal">
                                        <div className="border-border/60 bg-muted/35 mb-1.5 flex items-center gap-3 rounded-xl border p-3">
                                            <Avatar className="border-primary/25 h-11 w-11 border-2 shadow-xs">
                                                <AvatarImage src={user.avatar} alt={user.name} />
                                                <AvatarFallback className="bg-primary/10 text-primary text-sm font-black">
                                                    {getInitials(user.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1 space-y-0.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="text-foreground truncate text-sm font-extrabold">{user.name}</p>
                                                    <Badge
                                                        variant="secondary"
                                                        className="bg-primary/10 text-primary shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                                                    >
                                                        {roleLabel}
                                                    </Badge>
                                                </div>
                                                <p className="text-muted-foreground truncate text-xs font-medium">{user.email}</p>
                                            </div>
                                        </div>
                                    </DropdownMenuLabel>

                                    <DropdownMenuGroup className="space-y-0.5">
                                        {isStaffOrAdmin && (
                                            <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2.5">
                                                <Link href={route('dashboard')} className="flex w-full items-center gap-3">
                                                    <div className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                                                        <LayoutDashboard className="h-4 w-4" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-foreground text-sm leading-none font-bold">Admin Dashboard</p>
                                                        <p className="text-muted-foreground mt-1 text-[11px]">Manage workshop, fleet &amp; orders</p>
                                                    </div>
                                                </Link>
                                            </DropdownMenuItem>
                                        )}

                                        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2.5">
                                            <Link href={route('customer.account')} className="flex w-full items-center gap-3">
                                                <div className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                                                    <PackageCheck className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-foreground text-sm leading-none font-bold">My Requests &amp; Orders</p>
                                                    <p className="text-muted-foreground mt-1 text-[11px]">Track orders, bookings &amp; rentals</p>
                                                </div>
                                            </Link>
                                        </DropdownMenuItem>

                                        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2.5">
                                            <Link
                                                href={isStaffOrAdmin ? route('profile.edit') : route('customer.account', { tab: 'profile' })}
                                                className="flex w-full items-center gap-3"
                                            >
                                                <div className="bg-muted text-foreground/80 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                                                    <Settings className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-foreground text-sm leading-none font-bold">Profile &amp; Account</p>
                                                    <p className="text-muted-foreground mt-1 text-[11px]">Update name, phone &amp; password</p>
                                                </div>
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>

                                    <DropdownMenuSeparator className="my-2" />

                                    <p className="text-muted-foreground px-3 pb-1 text-[10px] font-bold tracking-[0.14em] uppercase">Quick Explore</p>
                                    <DropdownMenuGroup className="space-y-0.5">
                                        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2">
                                            <Link href="/products" className="flex w-full items-center gap-2.5">
                                                <ShoppingBag className="text-primary h-4 w-4" />
                                                <span className="text-sm font-semibold">Auto Parts &amp; Cars</span>
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2">
                                            <Link href="/services" className="flex w-full items-center gap-2.5">
                                                <Wrench className="text-primary h-4 w-4" />
                                                <span className="text-sm font-semibold">Workshop Services</span>
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2">
                                            <Link href="/rent-car" className="flex w-full items-center gap-2.5">
                                                <Car className="text-primary h-4 w-4" />
                                                <span className="text-sm font-semibold">Rent a Car</span>
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>

                                    <DropdownMenuSeparator className="my-2" />

                                    <DropdownMenuItem
                                        asChild
                                        className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer rounded-xl px-3 py-2.5"
                                    >
                                        <Link method="post" href={route('logout')} as="button" className="flex w-full items-center gap-2.5">
                                            <LogOut className="h-4 w-4" />
                                            <span className="text-sm font-bold">Log out</span>
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <Button
                                size="sm"
                                variant="outline"
                                asChild
                                className="border-primary/20 bg-primary/7 text-primary hover:bg-primary/12 h-11 rounded-xl px-5 text-sm font-bold shadow-none"
                            >
                                <Link href={route('login')}>Sign in</Link>
                            </Button>
                        )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
                        <button
                            type="button"
                            onClick={() => openCartDrawer('cart')}
                            aria-label={cartCount > 0 ? `Open shopping cart (${cartCount} items)` : 'Open shopping cart'}
                            className="border-border/80 bg-card text-foreground hover:bg-muted focus-visible:ring-ring relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <ShoppingCart className="text-primary h-5 w-5" aria-hidden="true" />
                            {cartCount > 0 && (
                                <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] leading-none font-extrabold tabular-nums shadow-xs">
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </button>
                        <a
                            href={phoneHref}
                            aria-label={`Call Bismillah Automobile on ${workshopPhone}`}
                            className="bg-primary/7 text-primary hover:bg-primary/10 focus-visible:ring-ring flex h-11 w-11 items-center justify-center rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <Phone className="h-5 w-5" aria-hidden="true" />
                        </a>
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    ref={mobileMenuTriggerRef}
                                    variant="outline"
                                    size="icon"
                                    aria-label="Open navigation menu"
                                    className="text-foreground border-border/80 hover:bg-muted h-11 w-11 rounded-xl shadow-none"
                                >
                                    <Menu className="h-5 w-5" aria-hidden="true" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="right"
                                className="automobile-header bg-background text-foreground [&>button:last-child]:bg-muted flex h-dvh w-full max-w-[380px] flex-col gap-6 overflow-y-auto overscroll-contain p-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] [&>button:last-child]:top-[max(1rem,env(safe-area-inset-top))] [&>button:last-child]:right-4 [&>button:last-child]:flex [&>button:last-child]:h-11 [&>button:last-child]:w-11 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-xl [&>button:last-child]:opacity-100 [&>button:last-child>svg]:h-5 [&>button:last-child>svg]:w-5"
                            >
                                <div className="shrink-0 space-y-6">
                                    <SheetHeader className="border-border border-b pr-12 pb-5 text-left">
                                        <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                                        <BrandLogo className="[&_img]:h-14" />
                                        <SheetDescription className="sr-only">
                                            Explore our services, car rentals and products, or manage your account.
                                        </SheetDescription>
                                    </SheetHeader>

                                    {user && (
                                        <div className="border-border/70 bg-muted/40 flex items-center gap-3 rounded-2xl border p-3">
                                            <Avatar className="border-primary/20 h-10 w-10 border">
                                                <AvatarImage src={user.avatar} alt={user.name} />
                                                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                                                    {getInitials(user.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-1.5">
                                                    <p className="truncate text-sm font-bold">{user.name}</p>
                                                    <Badge
                                                        variant="secondary"
                                                        className="bg-primary/10 text-primary shrink-0 rounded-full px-2 py-0 text-[10px] font-bold"
                                                    >
                                                        {roleLabel}
                                                    </Badge>
                                                </div>
                                                <p className="text-muted-foreground truncate text-xs">{user.email}</p>
                                            </div>
                                        </div>
                                    )}

                                    <nav aria-label="Mobile navigation" className="text-foreground flex flex-col gap-2 text-[15px] font-semibold">
                                        {navLinks.map((item) => {
                                            const active = isNavActive(item.href);
                                            const Icon = item.icon;
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    aria-current={active ? 'page' : undefined}
                                                    onClick={() => setMobileOpen(false)}
                                                    className={`focus-visible:ring-ring flex min-h-14 items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none ${
                                                        active ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted/60 hover:text-primary'
                                                    }`}
                                                >
                                                    <Icon className="text-primary h-5 w-5" aria-hidden="true" />
                                                    <span className="flex-1">{item.label}</span>
                                                    <ChevronRight className="text-muted-foreground h-4 w-4" aria-hidden="true" />
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                    <div className="border-primary/10 bg-primary/[0.04] rounded-2xl border p-4">
                                        <p className="text-sm font-bold">Your next visit, sorted.</p>
                                        <p className="text-muted-foreground mt-1 mb-4 text-xs leading-relaxed">
                                            Send a service request. Our workshop will confirm the details with you.
                                        </p>
                                        <Button
                                            type="button"
                                            className="h-12 w-full rounded-xl font-bold shadow-none"
                                            onClick={() => {
                                                setMobileOpen(false);
                                                onSelectBookingMode('workshop');
                                                setReturnBookingFocusToMenu(true);
                                            }}
                                        >
                                            <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                                            Book a service
                                        </Button>
                                    </div>
                                </div>

                                <div className="border-border mt-auto shrink-0 space-y-3 border-t pt-5">
                                    <a
                                        href={phoneHref}
                                        className="text-primary focus-visible:ring-ring flex min-h-11 items-center justify-center gap-2 rounded-xl font-mono text-sm font-bold focus-visible:ring-2 focus-visible:outline-none"
                                    >
                                        <Phone className="h-4 w-4" />
                                        <span>{workshopPhone}</span>
                                    </a>

                                    {user ? (
                                        <div className="space-y-2">
                                            {isStaffOrAdmin && (
                                                <Button
                                                    variant="outline"
                                                    asChild
                                                    className="border-border hover:bg-muted h-11 w-full rounded-xl text-sm font-semibold"
                                                >
                                                    <Link href={route('dashboard')} onClick={() => setMobileOpen(false)}>
                                                        <LayoutDashboard className="text-primary mr-2 h-4 w-4" />
                                                        Admin Dashboard
                                                    </Link>
                                                </Button>
                                            )}
                                            <Button
                                                variant="outline"
                                                asChild
                                                className="border-border hover:bg-muted h-11 w-full rounded-xl text-sm font-semibold"
                                            >
                                                <Link href={route('customer.account')} onClick={() => setMobileOpen(false)}>
                                                    <PackageCheck className="text-primary mr-2 h-4 w-4" />
                                                    My Requests &amp; Orders
                                                </Link>
                                            </Button>
                                            <div className="grid grid-cols-2 gap-2">
                                                <Button
                                                    variant="outline"
                                                    asChild
                                                    className="border-border hover:bg-muted h-11 rounded-xl text-xs font-semibold"
                                                >
                                                    <Link
                                                        href={isStaffOrAdmin ? route('profile.edit') : route('customer.account', { tab: 'profile' })}
                                                        onClick={() => setMobileOpen(false)}
                                                    >
                                                        <Settings className="mr-1.5 h-3.5 w-3.5" />
                                                        Profile
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    asChild
                                                    className="border-destructive/30 text-destructive hover:bg-destructive/10 h-11 rounded-xl text-xs font-semibold"
                                                >
                                                    <Link method="post" href={route('logout')} as="button" onClick={() => setMobileOpen(false)}>
                                                        <LogOut className="mr-1.5 h-3.5 w-3.5" />
                                                        Log out
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            asChild
                                            className="border-border hover:bg-muted h-11 w-full rounded-xl text-sm font-semibold"
                                        >
                                            <Link href={route('login')} onClick={() => setMobileOpen(false)}>
                                                Sign in
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>
            <FloatingContactWidget onSelectBookingMode={onSelectBookingMode ?? ((mode, preset) => openQuickBooking(mode, preset))} />
            <CartDrawer />
            <QuickBookingModal
                open={quickBookingOpen}
                onOpenChange={setQuickBookingOpen}
                initialMode={quickBookingMode}
                initialPreset={quickBookingPreset}
                onCloseAutoFocus={
                    returnBookingFocusToMenu
                        ? (event) => {
                              const trigger = mobileMenuTriggerRef.current;
                              const target = trigger?.getClientRects().length ? trigger : homeLinkRef.current;
                              if (target?.isConnected) {
                                  event.preventDefault();
                                  target.focus();
                              }
                          }
                        : undefined
                }
            />
        </>
    );
}
