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
            setScrolled(window.scrollY > 40);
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
                    ? 'bg-background/90 backdrop-blur-xl border-b border-border shadow-sm py-3.5'
                    : 'bg-gradient-to-b from-black/70 via-black/30 to-transparent py-5'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between">
                <div onClick={() => scrollTo('hero')} className="cursor-pointer">
                    <BrandLogo light={!scrolled} />
                </div>

                <nav className={`hidden md:flex items-center gap-9 text-xs uppercase tracking-wider font-semibold transition-colors ${scrolled ? 'text-foreground/80' : 'text-slate-200'}`}>
                    <button
                        onClick={() => scrollTo('workshop')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Services
                    </button>
                    <button
                        onClick={() => scrollTo('fleet')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Rental Fleet
                    </button>
                    <button
                        onClick={() => scrollTo('about')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        About Us
                    </button>
                    <button
                        onClick={() => scrollTo('reviews')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Reviews
                    </button>
                    <button
                        onClick={() => scrollTo('contact')}
                        className="hover:text-primary transition-colors cursor-pointer"
                    >
                        Contact
                    </button>
                </nav>

                <div className="hidden sm:flex items-center gap-4">
                    <a
                        href="tel:+8801723955460"
                        className={`text-xs font-mono font-bold flex items-center gap-1.5 transition-colors ${scrolled ? 'text-foreground hover:text-primary' : 'text-slate-200 hover:text-primary'}`}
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
                        className="rounded-full px-6 h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs tracking-wider uppercase shadow-md shadow-primary/20 transition-all cursor-pointer"
                    >
                        Get In Touch
                    </Button>
                </div>

                <div className="md:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className={scrolled ? 'text-foreground' : 'text-white'}>
                                <Menu className="w-5 h-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="bg-background text-foreground border-border p-6 flex flex-col justify-between">
                            <SheetHeader className="text-left">
                                <SheetTitle>
                                    <BrandLogo />
                                </SheetTitle>
                            </SheetHeader>

                            <div className="flex flex-col space-y-4 text-sm font-semibold text-foreground text-left my-8">
                                <button onClick={() => scrollTo('workshop')} className="text-left py-1 hover:text-primary">
                                    5 Core Services
                                </button>
                                <button onClick={() => scrollTo('fleet')} className="text-left py-1 hover:text-primary">
                                    Sky Net Rental Fleet
                                </button>
                                <button onClick={() => scrollTo('about')} className="text-left py-1 hover:text-primary">
                                    About Leadership
                                </button>
                                <button onClick={() => scrollTo('reviews')} className="text-left py-1 hover:text-primary">
                                    Client Reviews
                                </button>
                                <button onClick={() => scrollTo('contact')} className="text-left py-1 hover:text-primary">
                                    Location & Contact
                                </button>
                            </div>

                            <div className="space-y-3">
                                <Button
                                    className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('booking');
                                    }}
                                >
                                    Book Workshop Service
                                </Button>
                                <Button
                                    variant="secondary"
                                    className="w-full rounded-full font-semibold"
                                    onClick={() => {
                                        onSelectBookingMode('rental');
                                        scrollTo('booking');
                                    }}
                                >
                                    Rent Sky Net Car
                                </Button>
                                <div className="text-center text-xs text-muted-foreground pt-2 font-mono">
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
