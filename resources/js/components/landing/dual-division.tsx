import { Wrench, Car, ArrowRight, ShieldCheck } from 'lucide-react';

interface DualDivisionProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function DualDivision({ onSelectBookingMode }: DualDivisionProps) {
    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="divisions" className="py-24 bg-[#0D1016] text-white border-b border-white/10">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-500 font-semibold">
                        Dual Enterprise Architecture
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        Two Divisions. Unified Excellence.
                    </h2>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Led directly by <strong>Md. Arif Billah</strong> (CEO & Director) and <strong>Md. Foysal Ahmed</strong> at Porabari Bazar, Gazipur.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                    <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-8 sm:p-10 flex flex-col justify-between hover:border-rose-500/30 transition-all space-y-8">
                        <div className="space-y-5">
                            <div className="w-12 h-12 rounded-xl bg-rose-600/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
                                <Wrench className="w-6 h-6" />
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                                    Flagship Mechanical Workshop
                                </span>
                                <h3 className="text-2xl font-bold text-white tracking-tight">
                                    Bismillah Automobile & Servicing Center
                                </h3>
                                <div className="text-xs text-rose-400/90 font-serif">
                                    বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার
                                </div>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed font-light">
                                Specialized in collision restoration, dust-free oven bake painting, computerized engine troubleshooting, and automatic gearbox rebuilding for all Japanese and international cars.
                            </p>
                            <div className="text-xs text-slate-400 space-y-1.5 pt-2">
                                <div className="text-white font-medium">Core Capabilities:</div>
                                <div>• Hydraulic Chassis Alignment & Paintless Dent Repair</div>
                                <div>• Computerized Color Matching & Heated Bake Chamber</div>
                                <div>• OBD-II Live Diagnostic Scanning & Cylinder Rebuilds</div>
                                <div>• CVT & Automatic Transmission Fluid Dialysis</div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                            <div className="text-xs text-slate-400">
                                Directed by: <strong className="text-white font-normal">Md. Arif Billah</strong>
                            </div>
                            <button
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <span>Schedule Workshop</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-8 sm:p-10 flex flex-col justify-between hover:border-amber-400/30 transition-all space-y-8">
                        <div className="space-y-5">
                            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                                <Car className="w-6 h-6" />
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                                    Passenger Fleet Subsidiary
                                </span>
                                <h3 className="text-2xl font-bold text-white tracking-tight">
                                    Sky Net Rent A Car
                                </h3>
                                <div className="text-xs text-amber-400/90 font-serif">
                                    স্কাই নেট রেন্ট এ কার (গাজীপুর ও দেশব্যাপী)
                                </div>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed font-light">
                                Premium chauffeur-driven car rentals across Gazipur and all 64 districts in Bangladesh. Meticulously inspected at our own workshop before every trip.
                            </p>
                            <div className="text-xs text-slate-400 space-y-1.5 pt-2">
                                <div className="text-white font-medium">Fleet Categories:</div>
                                <div>• Private Cars (Toyota Allion, Premio, Axio)</div>
                                <div>• Noah Microbuses (7-8 Passenger Deluxe Cabin)</div>
                                <div>• HiAce Commuters (11-14 Passenger Capacity)</div>
                                <div>• Dhaka Airport Transfers & Inter-District Tours</div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                            <div className="text-xs text-slate-400">
                                Operations: <strong className="text-white font-normal">Md. Foysal Ahmed</strong>
                            </div>
                            <button
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('booking');
                                }}
                                className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <span>Reserve Fleet Car</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
