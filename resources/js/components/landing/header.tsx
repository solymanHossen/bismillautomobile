import { useState, useEffect } from 'react';
import { Phone, Car, Wrench, Menu, X, MapPin } from 'lucide-react';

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
                    ? 'bg-[#090B0E]/90 backdrop-blur-xl border-b border-white/10 shadow-xl py-3.5'
                    : 'bg-[#090B0E]/80 backdrop-blur-md border-b border-white/5 py-4'
            }`}
        >
            <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                <div
                    onClick={() => scrollTo('hero')}
                    className="cursor-pointer flex items-center gap-3.5 group text-left"
                >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 to-rose-700 flex items-center justify-center text-white shadow-md shadow-rose-950/40 border border-white/10 group-hover:scale-105 transition-transform">
                        <Wrench className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <div className="text-base font-bold text-white tracking-tight group-hover:text-rose-400 transition-colors">
                            Bismillah Automobile
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-light">
                            <span>Porabari Bazar</span>
                            <span className="text-slate-600">•</span>
                            <span className="text-amber-400 font-medium">Sky Net Rent A Car</span>
                        </div>
                    </div>
                </div>

                <nav className="hidden lg:flex items-center gap-8 text-xs font-medium text-slate-300 tracking-wide">
                    <button onClick={() => scrollTo('divisions')} className="hover:text-white transition-colors cursor-pointer">
                        Divisions
                    </button>
                    <button onClick={() => scrollTo('workshop')} className="hover:text-white transition-colors cursor-pointer">
                        Services
                    </button>
                    <button onClick={() => scrollTo('fleet')} className="hover:text-white transition-colors cursor-pointer">
                        Fleet Rental
                    </button>
                    <button onClick={() => scrollTo('parts')} className="hover:text-white transition-colors cursor-pointer">
                        Genuine Parts
                    </button>
                    <button onClick={() => scrollTo('why-us')} className="hover:text-white transition-colors cursor-pointer">
                        Why Us
                    </button>
                    <button onClick={() => scrollTo('faq')} className="hover:text-white transition-colors cursor-pointer">
                        FAQ
                    </button>
                    <button onClick={() => scrollTo('contact')} className="hover:text-white transition-colors cursor-pointer">
                        Contact
                    </button>
                </nav>

                <div className="hidden sm:flex items-center gap-3">
                    <a
                        href="tel:+8801723955460"
                        className="text-xs font-mono text-slate-300 hover:text-white px-3 py-2 flex items-center gap-1.5 transition-colors"
                    >
                        <Phone className="w-3.5 h-3.5 text-rose-500" />
                        <span>01723-955460</span>
                    </a>
                    <button
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors cursor-pointer shadow-sm shadow-rose-950/40"
                    >
                        Book Service
                    </button>
                    <button
                        onClick={() => {
                            onSelectBookingMode('rental');
                            scrollTo('booking');
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors cursor-pointer shadow-sm shadow-amber-950/30"
                    >
                        Rent a Car
                    </button>
                </div>

                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-300 sm:hidden"
                    aria-label="Toggle menu"
                >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {mobileOpen && (
                <div className="lg:hidden bg-[#090B0E] border-b border-white/10 px-6 py-6 mt-3 space-y-4 animate-in fade-in duration-200 text-left">
                    <nav className="flex flex-col space-y-3 text-sm font-medium text-slate-300">
                        <button onClick={() => scrollTo('divisions')} className="text-left py-1 hover:text-white">
                            Divisions Overview
                        </button>
                        <button onClick={() => scrollTo('workshop')} className="text-left py-1 hover:text-white">
                            Workshop Services
                        </button>
                        <button onClick={() => scrollTo('fleet')} className="text-left py-1 hover:text-white">
                            Sky Net Rental Fleet
                        </button>
                        <button onClick={() => scrollTo('parts')} className="text-left py-1 hover:text-white">
                            Genuine Spare Parts
                        </button>
                        <button onClick={() => scrollTo('why-us')} className="text-left py-1 hover:text-white">
                            Why Us
                        </button>
                        <button onClick={() => scrollTo('faq')} className="text-left py-1 hover:text-white">
                            FAQ & Location
                        </button>
                    </nav>

                    <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                        <a
                            href="tel:+8801723955460"
                            className="w-full py-2.5 rounded-lg text-xs font-semibold text-center text-white bg-rose-600 flex items-center justify-center gap-2"
                        >
                            <Phone className="w-3.5 h-3.5" />
                            Call Workshop: 01723-955460
                        </a>
                        <a
                            href="tel:+8801946949100"
                            className="w-full py-2.5 rounded-lg text-xs font-semibold text-center text-slate-950 bg-amber-400 flex items-center justify-center gap-2"
                        >
                            <Car className="w-3.5 h-3.5" />
                            Call Rental: 01946-949100
                        </a>
                    </div>
                </div>
            )}
        </header>
    );
}
