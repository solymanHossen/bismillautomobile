import { Wrench, Phone, MapPin, Mail, ArrowUp } from 'lucide-react';

interface FooterProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Footer({ onSelectBookingMode }: FooterProps) {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="bg-[#090B0E] text-slate-400 text-xs border-t border-white/10">
            <div className="max-w-7xl mx-auto px-6 pt-16 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/5 text-left">
                    <div className="space-y-4 md:col-span-2">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white">
                                <Wrench className="w-4 h-4" />
                            </div>
                            <span className="text-base font-bold text-white tracking-tight">
                                Bismillah Automobile
                            </span>
                        </div>
                        <p className="text-slate-400 text-xs leading-relaxed max-w-md font-light">
                            Flagship dual-division automotive care in Porabari Bazar, Gazipur. Complete workshop servicing & Sky Net Rent A Car fleet under Md. Arif Billah and Md. Foysal Ahmed.
                        </p>
                        <div className="text-[11px] text-slate-500 space-y-0.5">
                            <div>CEO & Director: Md. Arif Billah</div>
                            <div>Proprietor: Md. Foysal Ahmed</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-white">
                            Workshop
                        </div>
                        <div className="space-y-1 text-slate-400">
                            <div>Dent & Chassis Alignment</div>
                            <div>Oven Bake Spray Paint</div>
                            <div>Engine Computer Diagnostics</div>
                            <div>Gearbox Rebuilding</div>
                            <div>Car Wash & Detailing</div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-white">
                            Contact
                        </div>
                        <div className="space-y-1 text-slate-400 font-mono text-[11px]">
                            <div>+880 1723-955460 (Workshop)</div>
                            <div>+880 1946-949100 (Car Rental)</div>
                            <div className="font-sans pt-1">Porabari Bazar, Gazipur</div>
                        </div>
                    </div>
                </div>

                <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-600 text-[11px]">
                    <div>
                        © {new Date().getFullYear()} Bismillah Automobile & Servicing Center & Sky Net Rent A Car. All rights reserved.
                    </div>
                    <button
                        onClick={scrollToTop}
                        className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    >
                        <span>Back to top</span>
                        <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </footer>
    );
}
