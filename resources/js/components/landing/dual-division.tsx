import { Button } from '@/components/ui/button';
import { ArrowRight, Car, CheckCircle2, Wrench } from 'lucide-react';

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
        <section id="about" className="border-b border-slate-100 bg-white py-24 font-sans text-slate-900">
            <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
                <div className="relative overflow-hidden rounded-[2.5rem] bg-[#14232C] p-8 text-white shadow-2xl sm:p-12 lg:p-14">
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="relative lg:col-span-5">
                            <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 shadow-xl">
                                <img
                                    src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80"
                                    alt="Take The Lead In Management"
                                    className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
                                />
                            </div>
                        </div>

                        <div className="space-y-6 text-left lg:col-span-7">
                            <div className="space-y-3">
                                <span className="text-primary block font-mono text-xs font-bold tracking-widest uppercase">
                                    Flagship Dual Division
                                </span>
                                <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-white uppercase sm:text-4xl md:text-5xl">
                                    Take The Lead In Management
                                </h2>
                                <p className="text-sm leading-relaxed font-light text-slate-300 sm:text-base">
                                    Operating under the visionary leadership of <strong>Md. Arif Billah</strong> (CEO & Director) and{' '}
                                    <strong>Md. Foysal Ahmed</strong> (Proprietor / Director), Bismillah Automobile & Sky Net Rent A Car unites master
                                    mechanical vehicle hospital services with luxury chauffeur-driven fleet mobility across Gazipur and all 64
                                    districts.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 text-xs text-slate-300 sm:grid-cols-2">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="text-primary h-4 w-4 shrink-0" />
                                    <span>Direct Executive Supervision</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                                    <span>In-House Maintained Rental Fleet</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                                    <span>5 Specialized Workshop Divisions</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" />
                                    <span>Porabari Bazar Prime Highway Access</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Button
                                    onClick={() => {
                                        onSelectBookingMode('workshop');
                                        scrollTo('workshop');
                                    }}
                                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/30 h-12 cursor-pointer rounded-full px-8 text-xs font-bold tracking-wider uppercase shadow-lg"
                                >
                                    About Us
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        onSelectBookingMode('rental');
                                        scrollTo('fleet');
                                    }}
                                    className="h-12 cursor-pointer rounded-full border-white/20 bg-white/10 px-8 text-xs font-bold tracking-wider text-white uppercase hover:bg-white/20"
                                >
                                    Learn More
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-2">
                    <div className="flex flex-col justify-between space-y-6 rounded-3xl border border-slate-200/80 bg-slate-50 p-8 shadow-xs transition-all hover:shadow-md sm:p-10">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="bg-primary/10 border-primary/20 text-primary flex h-12 w-12 items-center justify-center rounded-2xl border font-bold">
                                    <Wrench className="h-6 w-6" />
                                </div>
                                <span className="text-primary bg-primary/10 border-primary/20 rounded-full border px-3.5 py-1 font-mono text-xs font-bold">
                                    Hospital Division
                                </span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black tracking-tight text-slate-950">Bismillah Automobile</h3>
                                <span className="text-primary mt-0.5 block font-serif text-xs font-bold">
                                    বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার
                                </span>
                            </div>
                            <p className="text-sm leading-relaxed font-normal text-slate-600">
                                Full-cycle body, paint, engine, and gearbox rehabilitation. Featuring computerized shade spectrometry, a dust-free
                                heated bake booth, and OEM electronic diagnostic tools.
                            </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                            <div className="text-xs text-slate-500">
                                Directed by: <strong className="font-semibold text-slate-900">Md. Arif Billah</strong>
                            </div>
                            <button
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="text-primary hover:text-primary/80 flex cursor-pointer items-center gap-1 text-xs font-bold"
                            >
                                <span>Book Service</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-6 rounded-3xl border border-slate-200/80 bg-slate-50 p-8 shadow-xs transition-all hover:shadow-md sm:p-10">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="bg-secondary/10 border-secondary/20 text-secondary flex h-12 w-12 items-center justify-center rounded-2xl border font-bold">
                                    <Car className="h-6 w-6" />
                                </div>
                                <span className="text-secondary bg-secondary/10 border-secondary/20 rounded-full border px-3.5 py-1 font-mono text-xs font-bold">
                                    Fleet Division
                                </span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black tracking-tight text-slate-950">Sky Net Rent A Car</h3>
                                <span className="text-secondary mt-0.5 block font-serif text-xs font-bold">
                                    স্কাই নেট রেন্ট এ কার (গাজীপুর ও দেশব্যাপী)
                                </span>
                            </div>
                            <p className="text-sm leading-relaxed font-normal text-slate-600">
                                Air-conditioned, chauffeur-driven Private Cars, Noah microbuses, and HiAce vans. Prepared specifically for corporate
                                shuttles, airport transfers, and outstation tours.
                            </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                            <div className="text-xs text-slate-500">
                                Fleet Operations: <strong className="font-semibold text-slate-900">Md. Foysal Ahmed</strong>
                            </div>
                            <button
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('booking');
                                }}
                                className="text-secondary hover:text-secondary/80 flex cursor-pointer items-center gap-1 text-xs font-bold"
                            >
                                <span>Rent Fleet</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
