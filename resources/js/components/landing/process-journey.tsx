import { Phone, Car, Wrench, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ProcessJourney() {
    return (
        <section id="journey" className="py-20 bg-white text-slate-900 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="rounded-[2.5rem] bg-[#14232C] text-white p-8 sm:p-14 shadow-2xl relative overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-7 space-y-6 text-left">
                            <div className="space-y-3">
                                <span className="text-xs font-mono uppercase tracking-widest text-rose-400 font-bold block">
                                    Instant Mobility & Workshop Dispatch
                                </span>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-tight leading-tight">
                                    Journey Of Your Dreams Begins Here!
                                </h2>
                                <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light">
                                    Whether restoring your private car to showroom perfection or reserving an executive Noah / HiAce for highway tours, our Porabari Bazar hub ensures immediate response.
                                </p>
                            </div>

                            <div className="flex items-center gap-4 text-xs font-mono text-slate-300">
                                <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full border border-white/15">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    <span>2,500+ Local Bookings Served</span>
                                </div>
                                <span className="text-slate-500">•</span>
                                <span>Porabari Bazar, Gazipur</span>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center gap-3">
                                <Button
                                    asChild
                                    className="rounded-full px-7 h-12 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 cursor-pointer"
                                >
                                    <a href="tel:+8801723955460" className="flex items-center gap-2">
                                        <Wrench className="w-4 h-4" />
                                        <span>Workshop: 01723-955460</span>
                                    </a>
                                </Button>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="rounded-full px-7 h-12 bg-white/10 hover:bg-white/20 text-white border-white/20 font-bold text-xs uppercase tracking-wider cursor-pointer"
                                >
                                    <a href="tel:+8801946949100" className="flex items-center gap-2">
                                        <Car className="w-4 h-4 text-amber-400" />
                                        <span>Rental: 01946-949100</span>
                                    </a>
                                </Button>
                            </div>
                        </div>

                        <div className="lg:col-span-5 relative flex justify-center">
                            <div className="relative w-64 sm:w-72 aspect-[9/16] rounded-[2.5rem] p-3 bg-slate-900 border-4 border-slate-700 shadow-2xl overflow-hidden">
                                <div className="w-full h-full rounded-[2rem] bg-slate-950 p-4 flex flex-col justify-between text-left text-white border border-white/10 overflow-hidden relative">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                                            <span>Bismillah Dispatch</span>
                                            <span className="text-emerald-400">● LIVE</span>
                                        </div>
                                        <div className="aspect-video rounded-xl overflow-hidden border border-white/10">
                                            <img
                                                src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80"
                                                alt="Mobile Dispatch"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div>
                                            <div className="text-xs font-bold text-white">Toyota Noah / Axio</div>
                                            <div className="text-[10px] text-slate-400">Porabari Bazar ➔ Airport / Outstation</div>
                                        </div>
                                    </div>

                                    <div className="p-2.5 rounded-xl bg-white/10 border border-white/10 space-y-1.5 text-[10px]">
                                        <div className="flex justify-between text-slate-300">
                                            <span>Chauffeur:</span>
                                            <span className="font-bold text-white">Verified Highway Pilot</span>
                                        </div>
                                        <div className="flex justify-between text-slate-300">
                                            <span>AC Status:</span>
                                            <span className="text-emerald-400 font-bold">Dual Ice-Cold</span>
                                        </div>
                                        <div className="w-full py-1.5 rounded-lg bg-rose-600 text-white font-bold text-center block mt-1">
                                            Vehicle Confirmed
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
