import { Car, Wrench, Apple, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ProcessJourney() {
    return (
        <section id="journey" className="py-20 bg-white text-slate-900 border-b border-slate-100 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="rounded-[2.5rem] bg-[#14232C] text-white p-8 sm:p-14 shadow-2xl relative overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-7 space-y-6 text-left">
                            <div className="space-y-3">
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight text-white">
                                    Journey Of Your Dreams Begins Here!
                                </h2>

                                <div className="flex items-center gap-3 pt-1">
                                    <div className="flex -space-x-2">
                                        <img
                                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                                            alt="User"
                                            className="w-7 h-7 rounded-full border-2 border-[#14232C] object-cover"
                                        />
                                        <img
                                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                                            alt="User"
                                            className="w-7 h-7 rounded-full border-2 border-[#14232C] object-cover"
                                        />
                                    </div>
                                    <span className="text-xs text-slate-300 font-medium">
                                        <strong className="text-white font-bold">1000+</strong> our user mobile download apps & active bookings
                                    </span>
                                </div>

                                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-light max-w-xl">
                                    We're reimagining vehicle servicing and car rentals to prioritize you always and make it more dependable. Our mission is to consistently deliver pristine quality, OEM accuracy, and comfortable highway mobility.
                                </p>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center gap-3">
                                <Button
                                    asChild
                                    className="rounded-full px-6 h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs uppercase tracking-wider shadow-lg shadow-primary/30 cursor-pointer"
                                >
                                    <a href="tel:+8801723955460" className="flex items-center gap-2">
                                        <Wrench className="w-4 h-4" />
                                        <span>Workshop Service</span>
                                    </a>
                                </Button>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="rounded-full px-6 h-12 bg-white/10 hover:bg-white/20 text-white border-white/20 font-bold text-xs uppercase tracking-wider cursor-pointer"
                                >
                                    <a href="tel:+8801946949100" className="flex items-center gap-2">
                                        <Car className="w-4 h-4 text-primary" />
                                        <span>Rent A Car Now</span>
                                    </a>
                                </Button>
                            </div>
                        </div>

                        <div className="lg:col-span-5 relative flex justify-center">
                            <div className="relative w-64 sm:w-72 aspect-[9/16] rounded-[2.5rem] p-3 bg-slate-900 border-4 border-slate-700 shadow-2xl overflow-hidden">
                                <div className="w-full h-full rounded-[2rem] bg-slate-950 p-4 flex flex-col justify-between text-left text-white border border-white/10 overflow-hidden relative">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                                            <span>Bismillah Automobile</span>
                                            <span className="text-primary font-bold">● LIVE APP</span>
                                        </div>
                                        <div className="aspect-video rounded-xl overflow-hidden border border-white/10">
                                            <img
                                                src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80"
                                                alt="App Preview"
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
                                            <span className="text-primary font-bold">Dual Ice-Cold</span>
                                        </div>
                                        <div className="w-full py-1.5 rounded-lg bg-primary text-primary-foreground font-bold text-center block mt-1">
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