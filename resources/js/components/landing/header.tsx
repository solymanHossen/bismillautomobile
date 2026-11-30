import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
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
            className={`sticky top-0 left-0 right-0 z-50 w-full transition-all duration-300 font-sans ${
                scrolled
                    ? 'bg-background/95 backdrop-blur-md border-b border-border shadow-xs py-3'
                    : 'bg-background border-b border-border/80 py-3.5'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between">
                <div onClick={() => scrollTo('hero')} className="cursor-pointer">
                    <BrandLogo />
                </div>

                <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium tracking-normal text-foreground/90">
                    <button
                        onClick={() => scrollTo('workshop')}
                        className="hover:text-primary transition-colors cursor-pointer py-1"
                    >
                        Services
                    </button>
                    <button
                        onClick={() => scrollTo('fleet')}
                        className="hover:text-primary transition-colors cursor-pointer py-1"
                    >
                        Rental Fleet
                    </button>
                    <button
                        onClick={() => scrollTo('about')}
                        className="hover:text-primary transition-colors cursor-pointer py-1"
                    >
                        About Us
                    </button>
                    <button
                        onClick={() => scrollTo('contact')}
                        className="hover:text-primary transition-colors cursor-pointer py-1"
                    >
                        Contact
                    </button>
                </nav>

                <div className="hidden sm:flex items-center gap-4">
                    <div className="h-5 w-px bg-border" />
                    <a
                        href="tel:+8801723955460"
                        className="text-sm font-semibold flex items-center gap-2 text-foreground hover:text-primary transition-colors px-1"
                    >
                        <Phone className="w-4 h-4 text-primary" />
                        <span className="font-mono tracking-tight">01723-955460</span>
                    </a>

                    <Button
                        size="sm"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="rounded-full px-6 h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm tracking-normal shadow-xs cursor-pointer transition-all hover:scale-105"
                    >
                        Get in Touch
                    </Button>
                </div>

                <div className="md:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-full text-foreground hover:bg-muted"
                            >
                                <Menu className="w-6 h-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[300px] p-6 bg-background text-foreground flex flex-col justify-between">
                            <div className="space-y-6">
                                <SheetHeader className="text-left pb-4 border-b border-border">
                                    <SheetTitle>
                                        <BrandLogo />
                                    </SheetTitle>
                                </SheetHeader>

                                <div className="flex flex-col space-y-2 text-[15px] font-medium text-foreground">
                                    <button
                                        onClick={() => scrollTo('workshop')}
                                        className="text-left hover:text-primary transition-colors py-2"
                                    >
                                        Services
                                    </button>
                                    <button
                                        onClick={() => scrollTo('fleet')}
                                        className="text-left hover:text-primary transition-colors py-2"
                                    >
                                        Rental Fleet
                                    </button>
                                    <button
                                        onClick={() => scrollTo('about')}
                                        className="text-left hover:text-primary transition-colors py-2"
                                    >
                                        About Us
                                    </button>
                                    <button
                                        onClick={() => scrollTo('contact')}
                                        className="text-left hover:text-primary transition-colors py-2"
                                    >
                                        Contact & Location
                                    </button>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-border space-y-3">
                                <a
                                    href="tel:+8801723955460"
                                    className="flex items-center justify-center gap-2 text-sm font-bold text-primary font-mono py-2"
                                >
                                    <Phone className="w-4 h-4" />
                                    <span>01723-955460</span>
                                </a>
                                <Button
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('booking');
                                    }}
                                    className="w-full rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-11 text-sm shadow-xs"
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