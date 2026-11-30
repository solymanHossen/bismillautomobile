import { Button } from '@/components/ui/button';
import { ArrowUp } from 'lucide-react';
import { BrandLogo } from './brand-logo';

export function Footer() {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="bg-muted/40 text-muted-foreground border-border border-t font-sans text-xs">
            <div className="mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6">
                <div className="border-border grid grid-cols-1 gap-10 border-b pb-12 text-left md:grid-cols-4">
                    <div className="space-y-4 md:col-span-2">
                        <BrandLogo />
                        <p className="text-muted-foreground max-w-md text-xs leading-relaxed font-normal">
                            Flagship dual-division automotive care in Porabari Bazar, Gazipur. Complete workshop servicing & Sky Net Rent A Car fleet
                            under Md. Arif Billah (CEO & Director) and Md. Foysal Ahmed.
                        </p>
                        <div className="text-muted-foreground/80 space-y-0.5 text-[11px]">
                            <div>Proprietors: Md. Arif Billah & Md. Foysal Ahmed</div>
                            <div>Location: Porabari Bazar, Gazipur, Bangladesh</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-foreground text-xs font-bold tracking-wider uppercase">Workshop Pillars</div>
                        <div className="text-muted-foreground space-y-1.5">
                            <div>Dent & Chassis Alignment</div>
                            <div>Oven Bake Spray Paint</div>
                            <div>Engine Computer Diagnostics</div>
                            <div>Gearbox Rebuilding</div>
                            <div>Car Wash & Detailing</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-foreground text-xs font-bold tracking-wider uppercase">Direct Contacts</div>
                        <div className="text-foreground space-y-1.5 font-mono text-[11px]">
                            <div>+880 1723-955460 (Workshop)</div>
                            <div>+880 1946-949100 (Car Rental)</div>
                            <div className="text-muted-foreground pt-1 font-sans">Porabari Bazar, Gazipur</div>
                        </div>
                    </div>
                </div>

                <div className="text-muted-foreground flex flex-col items-center justify-between gap-4 pt-8 text-[11px] sm:flex-row">
                    <div>© {new Date().getFullYear()} Bismillah Automobile & Servicing Center & Sky Net Rent A Car. All rights reserved.</div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={scrollToTop}
                        className="text-muted-foreground hover:text-foreground hover:bg-muted h-8 cursor-pointer gap-1 text-xs"
                    >
                        <span>Back to top</span>
                        <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                </div>
            </div>
        </footer>
    );
}
