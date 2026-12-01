import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { Menu, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BrandLogo } from './brand-logo';

interface HeaderProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Header({ onSelectBookingMode }: HeaderProps) {
    const { auth } = usePage<SharedData>().props;
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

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

                <div className="hidden items-center gap-4 sm:flex">
                    <div className="bg-border h-5 w-px" />
                    <a
                        href="tel:+8801723955460"
                        className="text-foreground hover:text-primary flex items-center gap-2 px-1 text-sm font-semibold transition-colors"
                    >
                        <Phone className="text-primary h-4 w-4" />
                        <span className="font-mono tracking-tight">01723-955460</span>
                    </a>

                    <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="border-border hover:bg-muted h-10 rounded-full px-5 text-sm font-semibold shadow-xs"
                    >
                        <Link href={auth?.user ? route('dashboard') : route('login')}>
                            {auth?.user ? 'Dashboard' : 'Sign in'}
                        </Link>
                    </Button>

                    <Button
                        size="sm"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 cursor-pointer rounded-full px-6 text-sm font-semibold tracking-normal shadow-xs transition-all hover:scale-105"
                    >
                        Get in Touch
                    </Button>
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

                            <div className="border-border space-y-3 border-t pt-6">
                                <a
                                    href="tel:+8801723955460"
                                    className="text-primary flex items-center justify-center gap-2 py-2 font-mono text-sm font-bold"
                                >
                                    <Phone className="h-4 w-4" />
                                    <span>01723-955460</span>
                                </a>
                                <Button
                                    variant="outline"
                                    asChild
                                    className="border-border hover:bg-muted h-11 w-full rounded-full text-sm font-semibold"
                                >
                                    <Link href={auth?.user ? route('dashboard') : route('login')}>
                                        {auth?.user ? 'Dashboard' : 'Sign in'}
                                    </Link>
                                </Button>
                                <Button
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('booking');
                                    }}
                                    className="bg-primary hover:bg-primary/90 text-primary-foreground h-11 w-full rounded-full text-sm font-bold shadow-xs"
                                >
                                    Get in Touch
                                </Button>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
