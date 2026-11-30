import { useState, useEffect } from 'react';
import { Phone, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { BrandLogo } from './brand-logo';

interface HeaderProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Header({ onSelectBookingMode }: HeaderProps) {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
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
        }
    };

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled
                    ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100 py-3'
                    : 'bg-white/80 backdrop-blur-md py-4'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between">
                <div onClick={() => scrollTo('hero')} className="cursor-pointer">
                    <BrandLogo />
                </div>

                <nav className="hidden md:flex items-center gap-9 text-xs uppercase tracking-wider font-semibold text-slate-600">
                    <button
                        onClick={() => scrollTo('workshop')}
                        className="hover:text-rose-600 transition-colors cursor-pointer"
                    >
                        Services
                    </button>
                    <button
                        onClick={() => scrollTo('fleet')}
                        className="hover:text-rose-600 transition-colors cursor-pointer"
                    >
                        Rental Fleet
                    </button>
                    <button
                        onClick={() => scrollTo('about')}
                        className="hover:text-rose-600 transition-colors cursor-pointer"
                    >
                        About Us
                    </button>
                    <button
                        onClick={() => scrollTo('reviews')}
                        className="hover:text-rose-600 transition-colors cursor-pointer"
                    >
                        Reviews
                    </button>
                    <button
                        onClick={() => scrollTo('contact')}
                        className="hover:text-rose-600 transition-colors cursor-pointer"
                    >
                        Contact
                    </button>
                </nav>

                <div className="hidden sm:flex items-center gap-3">
                    <a
                        href="tel:+8801723955460"
                        className="text-xs font-mono font-bold text-slate-700 hover:text-rose-600 flex items-center gap-1.5 transition-colors mr-1"
                    >
                        <Phone className="w-3.5 h-3.5 text-rose-600" />
                        <span>01723-955460</span>
                    </a>
                    <Button
                        size="sm"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="rounded-full px-5 bg-slate-900 hover:bg-rose-600 text-white font-semibold text-xs tracking-wider uppercase shadow-sm transition-all cursor-pointer"
                    >
                        Get In Touch
                    </Button>
                </div>

                <div className="md:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-slate-800">
                                <Menu className="w-5 h-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="bg-white p-6 flex flex-col justify-between">
                            <SheetHeader className="text-left">
                                <SheetTitle>
                                    <BrandLogo />
                                </SheetTitle>
                            </SheetHeader>

                            <div className="flex flex-col space-y-4 text-sm font-semibold text-slate-800 text-left my-8">
                                <button onClick={() => scrollTo('workshop')} className="text-left py-1 hover:text-rose-600">
                                    5 Core Services
                                </button>
                                <button onClick={() => scrollTo('fleet')} className="text-left py-1 hover:text-rose-600">
                                    Sky Net Rental Fleet
                                </button>
                                <button onClick={() => scrollTo('about')} className="text-left py-1 hover:text-rose-600">
                                    About Leadership
                                </button>
                                <button onClick={() => scrollTo('reviews')} className="text-left py-1 hover:text-rose-600">
                                    Client Reviews
                                </button>
                                <button onClick={() => scrollTo('contact')} className="text-left py-1 hover:text-rose-600">
                                    Location & Contact
                                </button>
                            </div>

                            <div className="space-y-3">
                                <Button
                                    className="w-full rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('booking');
                                    }}
                                >
                                    Book Workshop Service
                                </Button>
                                <Button
                                    className="w-full rounded-full bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                                    onClick={() => {
                                        onSelectBookingMode('rental');
                                        scrollTo('booking');
                                    }}
                                >
                                    Rent Sky Net Car
                                </Button>
                                <div className="text-center text-xs text-slate-500 pt-2 font-mono">
                                    Hotline: 01723-955460 / 01946-949100
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
