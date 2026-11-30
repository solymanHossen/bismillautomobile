import { Wrench, Car, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
        <section id="about" className="py-24 bg-white text-slate-900 border-b border-slate-100 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
                <div className="rounded-[2.5rem] bg-[#14232C] text-white p-8 sm:p-12 lg:p-14 shadow-2xl relative overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                        <div className="lg:col-span-5 relative">
                            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-white/10">
                                <img
                                    src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80"
                                    alt="Take The Lead In Management"
                                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
                                />
                            </div>
                        </div>

                        <div className="lg:col-span-7 space-y-6 text-left">
                            <div className="space-y-3">
                                <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold block">
                                    Flagship Dual Division
                                </span>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-tight text-white leading-tight">
                                    Take The Lead In Management
                                </h2>
                                <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light">
                                    Operating under the visionary leadership of <strong>Md. Arif Billah</strong> (CEO & Director) and <strong>Md. Foysal Ahmed</strong> (Proprietor / Director), Bismillah Automobile & Sky Net Rent A Car unites master mechanical vehicle hospital services with luxury chauffeur-driven fleet mobility across Gazipur and all 64 districts.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                                    <span>Direct Executive Supervision</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                                    <span>In-House Maintained Rental Fleet</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                    <span>5 Specialized Workshop Divisions</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                                    <span>Porabari Bazar Prime Highway Access</span>
                                </div>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center gap-3">
                                <Button
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('workshop');
                                    }}
                                    className="rounded-full px-8 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs uppercase tracking-wider cursor-pointer shadow-lg shadow-primary/30"
                                >
                                    About Us
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        onSelectBookingMode('rental');
                                        scrollTo('fleet');
                                    }}
                                    className="rounded-full px-8 h-12 bg-white/10 hover:bg-white/20 text-white border-white/20 font-bold text-xs uppercase tracking-wider cursor-pointer"
                                >
                                    Learn More
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                    <div className="p-8 sm:p-10 rounded-3xl bg-slate-50 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-6">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                                    <Wrench className="w-6 h-6" />
                                </div>
                                <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-3.5 py-1 rounded-full border border-primary/20">
                                    Hospital Division
                                </span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-950 tracking-tight">
                                    Bismillah Automobile
                                </h3>
                                <span className="text-xs text-primary font-serif block mt-0.5 font-bold">
                                    বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                Full-cycle body, paint, engine, and gearbox rehabilitation. Featuring computerized shade spectrometry, a dust-free heated bake booth, and OEM electronic diagnostic tools.
                            </p>
                        </div>

                        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                            <div className="text-xs text-slate-500">
                                Directed by: <strong className="text-slate-900 font-semibold">Md. Arif Billah</strong>
                            </div>
                            <button
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 cursor-pointer"
                            >
                                <span>Book Service</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    <div className="p-8 sm:p-10 rounded-3xl bg-slate-50 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-6">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="w-12 h-12 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary font-bold">
                                    <Car className="w-6 h-6" />
                                </div>
                                <span className="text-xs font-mono font-bold text-secondary bg-secondary/10 px-3.5 py-1 rounded-full border border-secondary/20">
                                    Fleet Division
                                </span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-950 tracking-tight">
                                    Sky Net Rent A Car
                                </h3>
                                <span className="text-xs text-secondary font-serif block mt-0.5 font-bold">
                                    স্কাই নেট রেন্ট এ কার (গাজীপুর ও দেশব্যাপী)
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                Air-conditioned, chauffeur-driven Private Cars, Noah microbuses, and HiAce vans. Prepared specifically for corporate shuttles, airport transfers, and outstation tours.
                            </p>
                        </div>

                        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                            <div className="text-xs text-slate-500">
                                Fleet Operations: <strong className="text-slate-900 font-semibold">Md. Foysal Ahmed</strong>
                            </div>
                            <button
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('booking');
                                }}
                                className="text-xs font-bold text-secondary hover:text-secondary/80 flex items-center gap-1 cursor-pointer"
                            >
                                <span>Rent Fleet</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}