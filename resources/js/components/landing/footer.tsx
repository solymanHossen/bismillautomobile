import { Wrench, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FooterProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Footer({ onSelectBookingMode }: FooterProps) {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="bg-slate-50 text-slate-600 text-xs border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-200 text-left">
                    <div className="space-y-4 md:col-span-2">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white">
                                <Wrench className="w-4 h-4" />
                            </div>
                            <span className="text-base font-bold text-slate-900 tracking-tight">
                                Bismillah Automobile
                            </span>
                        </div>
                        <p className="text-slate-600 text-xs leading-relaxed max-w-md font-normal">
                            Flagship dual-division automotive care in Porabari Bazar, Gazipur. Complete workshop servicing & Sky Net Rent A Car fleet under Md. Arif Billah (CEO & Director) and Md. Foysal Ahmed.
                        </p>
                        <div className="text-[11px] text-slate-500 space-y-0.5">
                            <div>Proprietors: Md. Arif Billah & Md. Foysal Ahmed</div>
                            <div>Location: Porabari Bazar, Gazipur, Bangladesh</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-900">
                            Workshop Pillars
                        </div>
                        <div className="space-y-1.5 text-slate-600">
                            <div>Dent & Chassis Alignment</div>
                            <div>Oven Bake Spray Paint</div>
                            <div>Engine Computer Diagnostics</div>
                            <div>Gearbox Rebuilding</div>
                            <div>Car Wash & Detailing</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-900">
                            Direct Contacts
                        </div>
                        <div className="space-y-1.5 text-slate-700 font-mono text-[11px]">
                            <div>+880 1723-955460 (Workshop)</div>
                            <div>+880 1946-949100 (Car Rental)</div>
                            <div className="font-sans text-slate-500 pt-1">
                                Porabari Bazar, Gazipur
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
                    <div>
                        © {new Date().getFullYear()} Bismillah Automobile & Servicing Center & Sky Net Rent A Car. All rights reserved.
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={scrollToTop}
                        className="text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer h-8 text-xs gap-1"
                    >
                        <span>Back to top</span>
                        <ArrowUp className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>
        </footer>
    );
}
