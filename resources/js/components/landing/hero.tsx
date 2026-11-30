import { ArrowRight, Wrench, Car, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface HeroProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function Hero({ onSelectBookingMode }: HeroProps) {
    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="hero" className="pt-24 pb-16 bg-white overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="relative rounded-3xl sm:rounded-[2.5rem] overflow-hidden bg-slate-900 min-h-[580px] sm:min-h-[660px] flex flex-col justify-between p-6 sm:p-12 lg:p-16 text-white shadow-2xl">
                    <img
                        src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1800&q=85"
                        alt="Bismillah Automobile Flagship Care"
                        className="absolute inset-0 w-full h-full object-cover object-center opacity-65 mix-blend-luminosity scale-105 hover:scale-100 transition-transform duration-1000"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/30" />

                    <div className="relative z-10 text-center max-w-4xl mx-auto pt-6 sm:pt-10 space-y-4">
                        <div className="inline-flex items-center gap-2">
                            <Badge className="bg-white/15 backdrop-blur-md text-white border-white/20 text-xs px-4 py-1.5 rounded-full font-medium">
                                <Sparkles className="w-3.5 h-3.5 text-rose-400 mr-1.5" />
                                Porabari Bazar, Gazipur • Official Flagship Center
                            </Badge>
                        </div>

                        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-[1.05] drop-shadow-md">
                            New Generation Automotive Care
                        </h1>
                        <p className="text-sm sm:text-base md:text-lg text-slate-200 font-light max-w-2xl mx-auto leading-relaxed">
                            Bismillah Automobile & Servicing Center and Sky Net Rent A Car. Master mechanical craftsmanship, oven-bake painting & premier chauffeur-driven vehicle fleet.
                        </p>

                        <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                            <Button
                                size="lg"
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="rounded-full px-8 h-12 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-600/30 cursor-pointer"
                            >
                                <Wrench className="w-4 h-4 mr-2" />
                                Book Service
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('fleet');
                                }}
                                className="rounded-full px-8 h-12 bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-md font-bold text-xs uppercase tracking-wider cursor-pointer"
                            >
                                <Car className="w-4 h-4 mr-2 text-amber-400" />
                                Rent a Car
                            </Button>
                        </div>
                    </div>

                    <div className="relative z-10 pt-10 flex flex-col sm:flex-row items-end sm:items-center justify-between gap-4">
                        <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/15 p-3.5 sm:p-4 max-w-sm flex items-center gap-3.5 text-left shadow-xl">
                            <img
                                src="https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=300&q=80"
                                alt="Diagnostic Lab"
                                className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/10"
                            />
                            <div>
                                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block">
                                    5 Core Divisions
                                </span>
                                <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                                    Dent, Paint, Engine, Gearbox, Wash
                                </h3>
                                <p className="text-[11px] text-slate-300 font-light mt-0.5">
                                    Live ECU diagnostics & dust-free bake oven booth.
                                </p>
                            </div>
                        </div>

                        <div className="rounded-full bg-slate-900/80 backdrop-blur-xl border border-white/15 py-2.5 px-5 flex items-center gap-3 shadow-xl">
                            <div className="flex -space-x-2">
                                <img
                                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                                    alt="Client"
                                    className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover"
                                />
                                <img
                                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                                    alt="Client"
                                    className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover"
                                />
                                <img
                                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                                    alt="Client"
                                    className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover"
                                />
                            </div>
                            <div className="text-left font-mono">
                                <span className="text-sm font-black text-white block leading-none">
                                    2,500+
                                </span>
                                <span className="text-[10px] text-slate-300 font-sans tracking-wide">
                                    Gazipur Clients Served
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-14 pb-8 text-center space-y-6">
                    <span className="text-xs uppercase tracking-widest font-bold text-slate-400 font-mono">
                        Specialized & Certified For 400+ Vehicles Monthly
                    </span>

                    <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-16 opacity-75 grayscale hover:grayscale-0 transition-all">
                        <div className="text-xl sm:text-2xl font-black tracking-tighter text-slate-800">
                            TOYOTA
                        </div>
                        <div className="text-xl sm:text-2xl font-black tracking-widest text-slate-800">
                            HONDA
                        </div>
                        <div className="text-xl sm:text-2xl font-black tracking-wide text-slate-800">
                            NISSAN
                        </div>
                        <div className="text-xl sm:text-2xl font-black tracking-tight text-slate-800">
                            MITSUBISHI
                        </div>
                        <div className="text-xl sm:text-2xl font-black tracking-wide text-slate-800">
                            HYUNDAI
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
