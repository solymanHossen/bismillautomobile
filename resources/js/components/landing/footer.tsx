import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from './brand-logo';

interface FooterProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Footer({ onSelectBookingMode }: FooterProps) {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="bg-muted/40 text-muted-foreground text-xs border-t border-border font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-border text-left">
                    <div className="space-y-4 md:col-span-2">
                        <BrandLogo />
                        <p className="text-muted-foreground text-xs leading-relaxed max-w-md font-normal">
                            Flagship dual-division automotive care in Porabari Bazar, Gazipur. Complete workshop servicing & Sky Net Rent A Car fleet under Md. Arif Billah (CEO & Director) and Md. Foysal Ahmed.
                        </p>
                        <div className="text-[11px] text-muted-foreground/80 space-y-0.5">
                            <div>Proprietors: Md. Arif Billah & Md. Foysal Ahmed</div>
                            <div>Location: Porabari Bazar, Gazipur, Bangladesh</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-foreground">
                            Workshop Pillars
                        </div>
                        <div className="space-y-1.5 text-muted-foreground">
                            <div>Dent & Chassis Alignment</div>
                            <div>Oven Bake Spray Paint</div>
                            <div>Engine Computer Diagnostics</div>
                            <div>Gearbox Rebuilding</div>
                            <div>Car Wash & Detailing</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-foreground">
                            Direct Contacts
                        </div>
                        <div className="space-y-1.5 text-foreground font-mono text-[11px]">
                            <div>+880 1723-955460 (Workshop)</div>
                            <div>+880 1946-949100 (Car Rental)</div>
                            <div className="font-sans text-muted-foreground pt-1">
                                Porabari Bazar, Gazipur
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-muted-foreground text-[11px]">
                    <div>
                        © {new Date().getFullYear()} Bismillah Automobile & Servicing Center & Sky Net Rent A Car. All rights reserved.
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={scrollToTop}
                        className="text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer h-8 text-xs gap-1"
                    >
                        <span>Back to top</span>
                        <ArrowUp className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>
        </footer>
    );
}
