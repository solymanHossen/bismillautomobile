import { useState, useEffect } from 'react';
import { Phone, Car, Wrench, Menu, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

interface HeaderProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Header({ onSelectBookingMode }: HeaderProps) {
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
        }
    };

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled
                    ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm py-3'
                    : 'bg-white/80 backdrop-blur-sm border-b border-slate-100 py-4'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
                <div
                    onClick={() => scrollTo('hero')}
                    className="cursor-pointer flex items-center gap-3.5 group text-left"
                >
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-600 to-rose-700 flex items-center justify-center text-white shadow-md shadow-rose-600/20 group-hover:scale-105 transition-transform">
                        <Wrench className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight group-hover:text-rose-600 transition-colors">
                                Bismillah Automobile
                            </span>
                            <Badge variant="secondary" className="hidden sm:inline-flex bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-[10px]">
                                Porabari Bazar
                            </Badge>
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 font-normal">
                            <span>বিস্মিল্লাহ অটোমোবাইল</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-amber-600 font-medium">Sky Net Rent A Car</span>
                        </div>
                    </div>
                </div>

                <nav className="hidden xl:flex items-center gap-7 text-xs font-semibold text-slate-600 tracking-wide">
                    <button onClick={() => scrollTo('divisions')} className="hover:text-slate-950 transition-colors cursor-pointer">
                        Divisions
                    </button>
                    <button onClick={() => scrollTo('workshop')} className="hover:text-slate-950 transition-colors cursor-pointer">
                        5 Services
                    </button>
                    <button onClick={() => scrollTo('fleet')} className="hover:text-slate-950 transition-colors cursor-pointer">
                        Rental Fleet
                    </button>
                    <button onClick={() => scrollTo('parts')} className="hover:text-slate-950 transition-colors cursor-pointer">
                        Spare Parts
                    </button>
                    <button onClick={() => scrollTo('why-us')} className="hover:text-slate-950 transition-colors cursor-pointer">
                        Why Choose Us
                    </button>
                    <button onClick={() => scrollTo('faq')} className="hover:text-slate-950 transition-colors cursor-pointer">
                        FAQ
                    </button>
                    <button onClick={() => scrollTo('contact')} className="hover:text-slate-950 transition-colors cursor-pointer">
                        Contact
                    </button>
                </nav>

                <div className="hidden sm:flex items-center gap-3">
                    <a
                        href="tel:+8801723955460"
                        className="text-xs font-mono font-semibold text-slate-700 hover:text-rose-600 px-3 py-2 flex items-center gap-1.5 transition-colors"
                    >
                        <Phone className="w-3.5 h-3.5 text-rose-600" />
                        <span>01723-955460</span>
                    </a>
                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-600/20 font-semibold cursor-pointer"
                    >
                        <Wrench className="w-3.5 h-3.5" />
                        Book Service
                    </Button>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                            onSelectBookingMode('rental');
                            scrollTo('booking');
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-white shadow-sm shadow-amber-500/20 font-semibold cursor-pointer"
                    >
                        <Car className="w-3.5 h-3.5" />
                        Rent a Car
                    </Button>
                </div>

                <div className="xl:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button variant="outline" size="icon" className="border-slate-200">
                                <Menu className="w-5 h-5 text-slate-700" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="bg-white p-6 flex flex-col justify-between">
                            <SheetHeader className="text-left space-y-1">
                                <SheetTitle className="text-lg font-bold text-slate-900">
                                    Bismillah Automobile
                                </SheetTitle>
                                <div className="text-xs text-slate-500 flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-rose-600" />
                                    Porabari Bazar, Gazipur
                                </div>
                            </SheetHeader>

                            <Separator className="my-4" />

                            <div className="flex flex-col space-y-3.5 text-sm font-semibold text-slate-700 text-left">
                                <button onClick={() => scrollTo('divisions')} className="text-left py-1 hover:text-rose-600">
                                    Dual Divisions
                                </button>
                                <button onClick={() => scrollTo('workshop')} className="text-left py-1 hover:text-rose-600">
                                    5-Pillar Workshop Services
                                </button>
                                <button onClick={() => scrollTo('fleet')} className="text-left py-1 hover:text-rose-600">
                                    Sky Net Rental Fleet
                                </button>
                                <button onClick={() => scrollTo('parts')} className="text-left py-1 hover:text-rose-600">
                                    Genuine Spare Parts
                                </button>
                                <button onClick={() => scrollTo('why-us')} className="text-left py-1 hover:text-rose-600">
                                    Why Choose Us
                                </button>
                                <button onClick={() => scrollTo('faq')} className="text-left py-1 hover:text-rose-600">
                                    FAQ & Contact
                                </button>
                            </div>

                            <div className="pt-6 space-y-2.5">
                                <Button
                                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('booking');
                                    }}
                                >
                                    <Wrench className="w-4 h-4 mr-2" />
                                    Book Workshop Service
                                </Button>
                                <Button
                                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold"
                                    onClick={() => {
                                        onSelectBookingMode('rental');
                                        scrollTo('booking');
                                    }}
                                >
                                    <Car className="w-4 h-4 mr-2" />
                                    Rent Sky Net Vehicle
                                </Button>
                                <div className="pt-3 text-center text-xs text-slate-500">
                                    Call 24/7 Hotline: <a href="tel:+8801723955460" className="font-bold text-slate-900">01723-955460</a>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
