import { Button } from '@/components/ui/button';
import { Car, Wrench } from 'lucide-react';

export function ProcessJourney() {
    return (
        <section id="journey" className="border-b border-slate-100 bg-white py-20 font-sans text-slate-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="relative overflow-hidden rounded-[2.5rem] bg-[#14232C] p-8 text-white shadow-2xl sm:p-14">
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                        <div className="space-y-6 text-left lg:col-span-7">
                            <div className="space-y-3">
                                <h2 className="text-3xl leading-tight font-black tracking-tight text-white uppercase sm:text-4xl md:text-5xl">
                                    Journey Of Your Dreams Begins Here!
                                </h2>

                                <div className="flex items-center gap-3 pt-1">
                                    <div className="flex -space-x-2">
                                        <img
                                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                                            alt="User"
                                            className="h-7 w-7 rounded-full border-2 border-[#14232C] object-cover"
                                        />
                                        <img
                                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                                            alt="User"
                                            className="h-7 w-7 rounded-full border-2 border-[#14232C] object-cover"
                                        />
                                    </div>
                                    <span className="text-xs font-medium text-slate-300">
                                        <strong className="font-bold text-white">1000+</strong> our user mobile download apps & active bookings
                                    </span>
                                </div>

                                <p className="max-w-xl text-xs leading-relaxed font-light text-slate-300 sm:text-sm">
                                    We're reimagining vehicle servicing and car rentals to prioritize you always and make it more dependable. Our
                                    mission is to consistently deliver pristine quality, OEM accuracy, and comfortable highway mobility.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Button
                                    asChild
                                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/30 h-12 cursor-pointer rounded-full px-6 text-xs font-bold tracking-wider uppercase shadow-lg"
                                >
                                    <a href="tel:+8801723955460" className="flex items-center gap-2">
                                        <Wrench className="h-4 w-4" />
                                        <span>Workshop Service</span>
                                    </a>
                                </Button>

                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-12 cursor-pointer rounded-full border-white/20 bg-white/10 px-6 text-xs font-bold tracking-wider text-white uppercase hover:bg-white/20"
                                >
                                    <a href="tel:+8801946949100" className="flex items-center gap-2">
                                        <Car className="text-primary h-4 w-4" />
                                        <span>Rent A Car Now</span>
                                    </a>
                                </Button>
                            </div>
                        </div>

                        <div className="relative flex justify-center lg:col-span-5">
                            <div className="relative aspect-[9/16] w-64 overflow-hidden rounded-[2.5rem] border-4 border-slate-700 bg-slate-900 p-3 shadow-2xl sm:w-72">
                                <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950 p-4 text-left text-white">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                                            <span>Bismillah Automobile</span>
                                            <span className="text-primary font-bold">● LIVE APP</span>
                                        </div>
                                        <div className="aspect-video overflow-hidden rounded-xl border border-white/10">
                                            <img
                                                src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80"
                                                alt="App Preview"
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <div>
                                            <div className="text-xs font-bold text-white">Toyota Noah / Axio</div>
                                            <div className="text-[10px] text-slate-400">Porabari Bazar ➔ Airport / Outstation</div>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/10 p-2.5 text-[10px]">
                                        <div className="flex justify-between text-slate-300">
                                            <span>Chauffeur:</span>
                                            <span className="font-bold text-white">Verified Highway Pilot</span>
                                        </div>
                                        <div className="flex justify-between text-slate-300">
                                            <span>AC Status:</span>
                                            <span className="text-primary font-bold">Dual Ice-Cold</span>
                                        </div>
                                        <div className="bg-primary text-primary-foreground mt-1 block w-full rounded-lg py-1.5 text-center font-bold">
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
