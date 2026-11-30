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
            setScrolled(window.scrollY > 30);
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
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-sans ${
                scrolled
                    ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-xs py-4 text-slate-900'
                    : 'bg-gradient-to-b from-black/50 via-black/20 to-transparent py-6 text-white'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between">
                <div onClick={() => scrollTo('hero')} className="cursor-pointer">
                    <BrandLogo light={!scrolled} />
                </div>

                <nav className={`hidden lg:flex items-center gap-8 xl:gap-11 text-sm sm:text-base font-semibold transition-colors ${scrolled ? 'text-slate-700' : 'text-slate-100'}`}>
                    <button
                        onClick={() => scrollTo('workshop')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Models
                    </button>
                    <button
                        onClick={() => scrollTo('about')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Experiences
                    </button>
                    <button
                        onClick={() => scrollTo('about')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        About us
                    </button>
                    <button
                        onClick={() => scrollTo('workshop')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Electric & Hybrid
                    </button>
                    <button
                        onClick={() => scrollTo('fleet')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Rental Fleet
                    </button>
                    <button
                        onClick={() => scrollTo('reviews')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Reviews
                    </button>
                </nav>

                <div className="hidden sm:flex items-center gap-4">
                    <a
                        href="tel:+8801723955460"
                        className={`text-xs sm:text-sm font-mono font-bold flex items-center gap-1.5 transition-colors ${scrolled ? 'text-slate-900 hover:text-primary' : 'text-white hover:text-primary'}`}
                    >
                        <Phone className="w-3.5 h-3.5 text-primary" />
                        <span>01723-955460</span>
                    </a>

                    <Button
                        size="sm"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className={`rounded-full px-6 h-10 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                            scrolled
                                ? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm'
                                : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/30 shadow-sm'
                        }`}
                    >
                        Get In Touch
                    </Button>
                </div>

                <div className="lg:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={`rounded-full ${scrolled ? 'text-slate-900 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`}
                            >
                                <Menu className="w-6 h-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[300px] p-6 bg-white text-slate-900 flex flex-col justify-between">
                            <div className="space-y-6">
                                <SheetHeader className="text-left pb-4 border-b border-slate-100">
                                    <SheetTitle>
                                        <BrandLogo light={false} />
                                    </SheetTitle>
                                </SheetHeader>

                                <div className="flex flex-col space-y-4 text-base font-bold text-slate-800">
                                    <button
                                        onClick={() => scrollTo('workshop')}
                                        className="text-left hover:text-primary transition-colors py-1"
                                    >
                                        Models & Services
                                    </button>
                                    <button
                                        onClick={() => scrollTo('about')}
                                        className="text-left hover:text-primary transition-colors py-1"
                                    >
                                        Experiences & Leadership
                                    </button>
                                    <button
                                        onClick={() => scrollTo('fleet')}
                                        className="text-left hover:text-primary transition-colors py-1"
                                    >
                                        Sky Net Rental Fleet
                                    </button>
                                    <button
                                        onClick={() => scrollTo('parts')}
                                        className="text-left hover:text-primary transition-colors py-1"
                                    >
                                        Genuine Spare Parts
                                    </button>
                                    <button
                                        onClick={() => scrollTo('reviews')}
                                        className="text-left hover:text-primary transition-colors py-1"
                                    >
                                        Client Reviews
                                    </button>
                                    <button
                                        onClick={() => scrollTo('contact')}
                                        className="text-left hover:text-primary transition-colors py-1"
                                    >
                                        Contact & Location
                                    </button>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 space-y-3">
                                <Button
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('booking');
                                    }}
                                    className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-11 text-xs uppercase tracking-wider"
                                >
                                    Get In Touch / Book
                                </Button>
                                <div className="text-center text-xs text-slate-500 font-mono">
                                    Porabari Bazar, Gazipur
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}