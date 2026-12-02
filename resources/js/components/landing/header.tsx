import { Link, router, usePage } from '@inertiajs/react';
import {
    Car,
    ChevronDown,
    LayoutDashboard,
    LogOut,
    Menu,
    PackageCheck,
    Phone,
    Settings,
    ShoppingBag,
    Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { QuickBookingModal, openQuickBooking } from '@/components/landing/quick-booking-modal';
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useInitials } from '@/hooks/use-initials';
import { type SharedData, type UserRole } from '@/types';
import { BrandLogo } from './brand-logo';
import { FloatingContactWidget } from './floating-contact-widget';

interface HeaderProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
    'super-admin': 'Super Admin',
    staff: 'Staff',
    customer: 'Customer',
};

export function Header({ onSelectBookingMode }: HeaderProps) {
    const { auth } = usePage<SharedData>().props;
    const getInitials = useInitials();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [quickBookingOpen, setQuickBookingOpen] = useState(false);
    const [quickBookingMode, setQuickBookingMode] = useState<'workshop' | 'rental'>('workshop');
    const [quickBookingPreset, setQuickBookingPreset] = useState<string | undefined>(undefined);

    useEffect(() => {
        const handleOpenBooking = (event: Event) => {
            const custom = event as CustomEvent<{ mode?: 'workshop' | 'rental'; preset?: string }>;
            setQuickBookingMode(custom.detail?.mode ?? 'workshop');
            setQuickBookingPreset(custom.detail?.preset);
            setQuickBookingOpen(true);
        };

        window.addEventListener('open-quick-booking', handleOpenBooking);

        if (window.location.hash === '#booking') {
            setQuickBookingMode('workshop');
            setQuickBookingPreset(undefined);
            setQuickBookingOpen(true);
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }

        return () => window.removeEventListener('open-quick-booking', handleOpenBooking);
    }, []);

    const user = auth?.user;
    const isStaffOrAdmin = Boolean(user && user.role !== 'customer');
    const roleLabel = user?.role ? (ROLE_LABELS[user.role] ?? 'Member') : 'Member';

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 15);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollTo = (id: string) => {
        setMobileOpen(false);
        const el = document.getElementById(id);
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        } else {
            router.visit(`/#${id}`);
        }
    };

    return (
        <>
        <header
            className={`sticky top-0 right-0 left-0 z-50 w-full border-b py-3.5 font-sans transition-shadow duration-300 ${
                scrolled
                    ? 'bg-background/95 border-border shadow-xs backdrop-blur-md'
                    : 'bg-background border-border/80'
            }`}
        >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link href="/" className="cursor-pointer">
                    <BrandLogo />
                </Link>

                <nav className="text-foreground/90 hidden items-center gap-8 text-[15px] font-medium tracking-normal md:flex">
                    <Link href="/services" className="hover:text-primary cursor-pointer py-1 transition-colors">
                        Services
                    </Link>
                    <Link href="/rent-car" className="hover:text-primary cursor-pointer py-1 transition-colors">
                        Rent Car
                    </Link>
                    <Link href="/products" className="hover:text-primary cursor-pointer py-1 transition-colors">
                        Products
                    </Link>
                    <button onClick={() => scrollTo('about')} className="hover:text-primary cursor-pointer py-1 transition-colors">
                        About Us
                    </button>
                    <button onClick={() => scrollTo('contact')} className="hover:text-primary cursor-pointer py-1 transition-colors">
                        Contact
                    </button>
                </nav>

                <div className="hidden items-center gap-3.5 sm:flex">
                    <div className="bg-border h-5 w-px" />
                    <a
                        href="tel:+8801723955460"
                        className="text-foreground hover:text-primary flex items-center gap-2 px-1 text-sm font-semibold transition-colors"
                    >
                        <Phone className="text-primary h-4 w-4" />
                        <span className="font-mono tracking-tight">01723-955460</span>
                    </a>

                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="border-border/80 bg-card hover:bg-muted/60 focus-visible:ring-ring flex h-10 cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 shadow-xs transition-colors outline-none focus-visible:ring-2"
                                    aria-label="Open account menu"
                                >
                                    <Avatar className="border-primary/20 h-7 w-7 border">
                                        <AvatarImage src={user.avatar} alt={user.name} />
                                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                                            {getInitials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="text-foreground max-w-[110px] truncate text-sm font-semibold">
                                        {user.name}
                                    </span>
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
                                                    <p className="text-foreground text-sm font-bold leading-none">Admin Dashboard</p>
                                                    <p className="text-muted-foreground mt-1 text-[11px]">
                                                        Manage workshop, fleet &amp; orders
                                                    </p>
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
                                                <p className="text-foreground text-sm font-bold leading-none">
                                                    My Requests &amp; Orders
                                                </p>
                                                <p className="text-muted-foreground mt-1 text-[11px]">
                                                    Track orders, bookings &amp; rentals
                                                </p>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="cursor-pointer rounded-xl px-3 py-2.5">
                                        <Link
                                            href={
                                                isStaffOrAdmin
                                                    ? route('profile.edit')
                                                    : route('customer.account', { tab: 'profile' })
                                            }
                                            className="flex w-full items-center gap-3"
                                        >
                                            <div className="bg-muted text-foreground/80 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                                                <Settings className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-foreground text-sm font-bold leading-none">
                                                    Profile &amp; Account
                                                </p>
                                                <p className="text-muted-foreground mt-1 text-[11px]">
                                                    Update name, phone &amp; password
                                                </p>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>

                                <DropdownMenuSeparator className="my-2" />

                                <p className="text-muted-foreground px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em]">
                                    Quick Explore
                                </p>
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
                            className="border-border hover:bg-muted h-10 rounded-full px-5 text-sm font-semibold shadow-xs"
                        >
                            <Link href={route('login')}>Sign in</Link>
                        </Button>
                    )}
                </div>

                <div className="md:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-foreground hover:bg-muted rounded-full">
                                <Menu className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="bg-background text-foreground flex w-[300px] flex-col justify-between p-6">
                            <div className="space-y-6">
                                <SheetHeader className="border-border border-b pb-4 text-left">
                                    <SheetTitle>
                                        <BrandLogo />
                                    </SheetTitle>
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

                                <div className="text-foreground flex flex-col space-y-2 text-[15px] font-medium">
                                    <Link
                                        href="/services"
                                        onClick={() => setMobileOpen(false)}
                                        className="hover:text-primary py-2 text-left transition-colors"
                                    >
                                        Services
                                    </Link>
                                    <Link
                                        href="/rent-car"
                                        onClick={() => setMobileOpen(false)}
                                        className="hover:text-primary py-2 text-left transition-colors"
                                    >
                                        Rent Car
                                    </Link>
                                    <Link
                                        href="/products"
                                        onClick={() => setMobileOpen(false)}
                                        className="hover:text-primary py-2 text-left transition-colors"
                                    >
                                        Products
                                    </Link>
                                    <button onClick={() => scrollTo('about')} className="hover:text-primary py-2 text-left transition-colors">
                                        About Us
                                    </button>
                                    <button onClick={() => scrollTo('contact')} className="hover:text-primary py-2 text-left transition-colors">
                                        Contact &amp; Location
                                    </button>
                                </div>
                            </div>

                            <div className="border-border space-y-2.5 border-t pt-5">
                                <a
                                    href="tel:+8801723955460"
                                    className="text-primary flex items-center justify-center gap-2 py-1.5 font-mono text-sm font-bold"
                                >
                                    <Phone className="h-4 w-4" />
                                    <span>01723-955460</span>
                                </a>

                                {user ? (
                                    <div className="space-y-2">
                                        {isStaffOrAdmin && (
                                            <Button
                                                variant="outline"
                                                asChild
                                                className="border-border hover:bg-muted h-10 w-full rounded-full text-sm font-semibold"
                                            >
                                                <Link href={route('dashboard')} onClick={() => setMobileOpen(false)}>
                                                    <LayoutDashboard className="mr-2 h-4 w-4 text-primary" />
                                                    Admin Dashboard
                                                </Link>
                                            </Button>
                                        )}
                                        <Button
                                            variant="outline"
                                            asChild
                                            className="border-border hover:bg-muted h-10 w-full rounded-full text-sm font-semibold"
                                        >
                                            <Link href={route('customer.account')} onClick={() => setMobileOpen(false)}>
                                                <PackageCheck className="mr-2 h-4 w-4 text-primary" />
                                                My Requests &amp; Orders
                                            </Link>
                                        </Button>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button
                                                variant="outline"
                                                asChild
                                                className="border-border hover:bg-muted h-10 rounded-full text-xs font-semibold"
                                            >
                                                <Link
                                                    href={
                                                        isStaffOrAdmin
                                                            ? route('profile.edit')
                                                            : route('customer.account', { tab: 'profile' })
                                                    }
                                                    onClick={() => setMobileOpen(false)}
                                                >
                                                    <Settings className="mr-1.5 h-3.5 w-3.5" />
                                                    Profile
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                asChild
                                                className="border-destructive/30 text-destructive hover:bg-destructive/10 h-10 rounded-full text-xs font-semibold"
                                            >
                                                <Link
                                                    method="post"
                                                    href={route('logout')}
                                                    as="button"
                                                    onClick={() => setMobileOpen(false)}
                                                >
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
                                        className="border-border hover:bg-muted h-11 w-full rounded-full text-sm font-semibold"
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
        <QuickBookingModal
            open={quickBookingOpen}
            onOpenChange={setQuickBookingOpen}
            initialMode={quickBookingMode}
            initialPreset={quickBookingPreset}
        />
        </>
    );
}
