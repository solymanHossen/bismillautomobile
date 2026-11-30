import { ArrowRight, Wrench, Car, Sparkles, ChevronDown } from 'lucide-react';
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
        <section id="hero" className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-slate-950 text-white">
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=2400&q=90"
                    alt="Bismillah Automobile Flagship Care"
                    className="w-full h-full object-cover object-center scale-105 animate-in fade-in zoom-in-105 duration-1000"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/60" />
                <div className="absolute inset-0 bg-radial-[at_center_top] from-transparent via-slate-950/20 to-slate-950/80" />
            </div>

            <div className="relative z-10 pt-36 sm:pt-40" />

            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 my-auto">
                <div className="inline-flex items-center gap-2">
                    <Badge className="bg-white/10 hover:bg-white/15 backdrop-blur-xl text-white border-white/20 text-xs sm:text-sm px-5 py-2 rounded-full font-semibold gap-2 shadow-2xl tracking-wide">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        <span>Porabari Bazar, Gazipur</span>
                        <span className="text-white/40">•</span>
                        <span className="text-slate-300 font-normal">Flagship Automotive & Rental Center</span>
                    </Badge>
                </div>

                <div className="space-y-4">
                    <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white leading-[0.98] drop-shadow-2xl">
                        New Fastest Automotive Care
                    </h1>
                    <div className="text-base sm:text-xl font-medium text-amber-400 font-serif drop-shadow-sm">
                        বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার ও স্কাই নেট রেন্ট এ কার
                    </div>
                    <p className="text-sm sm:text-base md:text-lg text-slate-200 font-light max-w-3xl mx-auto leading-relaxed drop-shadow-sm">
                        Gazipur’s authoritative vehicle hospital and premier chauffeur-driven fleet. Computerized diagnostics, dust-free oven bake painting, and luxury Private Car, Noah & HiAce mobility across Bangladesh.
                    </p>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                    <Button
                        size="lg"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="rounded-full px-9 h-14 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-widest shadow-2xl shadow-rose-600/50 cursor-pointer border border-rose-400/30 transition-all hover:scale-105"
                    >
                        <Wrench className="w-4 h-4 mr-2" />
                        <span>Book Workshop Service</span>
                        <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>

                    <Button
                        size="lg"
                        variant="outline"
                        onClick={() => {
                            onSelectBookingMode('rental');
                            scrollTo('fleet');
                        }}
                        className="rounded-full px-9 h-14 bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-xl font-extrabold text-xs uppercase tracking-widest cursor-pointer shadow-2xl transition-all hover:scale-105"
                    >
                        <Car className="w-4 h-4 mr-2 text-amber-400" />
                        <span>Explore Rental Fleet</span>
                    </Button>
                </div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pb-10 w-full">
                <div className="flex flex-col sm:flex-row items-end sm:items-center justify-between gap-4">
                    <div className="rounded-2xl bg-slate-950/70 backdrop-blur-2xl border border-white/20 p-4 max-w-sm flex items-center gap-4 text-left shadow-2xl">
                        <img
                            src="https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=300&q=80"
                            alt="Diagnostic Lab"
                            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/15"
                        />
                        <div>
                            <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block font-mono">
                                5 Core Workshop Pillars
                            </span>
                            <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                                Dent, Paint, Engine, Gearbox, Wash
                            </h3>
                            <p className="text-[11px] text-slate-300 font-light mt-0.5">
                                Live ECU diagnostics & dust-free bake oven chamber.
                            </p>
                        </div>
                    </div>

                    <div
                        onClick={() => scrollTo('workshop')}
                        className="hidden md:flex flex-col items-center gap-1.5 cursor-pointer text-slate-400 hover:text-white transition-colors"
                    >
                        <span className="text-[10px] font-mono uppercase tracking-widest">Explore Pillars</span>
                        <ChevronDown className="w-4 h-4 animate-bounce text-rose-500" />
                    </div>

                    <div className="rounded-full bg-slate-950/70 backdrop-blur-2xl border border-white/20 py-3 px-6 flex items-center gap-4 shadow-2xl">
                        <div className="flex -space-x-2.5">
                            <img
                                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                                alt="Client"
                                className="w-9 h-9 rounded-full border-2 border-slate-900 object-cover"
                            />
                            <img
                                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                                alt="Client"
                                className="w-9 h-9 rounded-full border-2 border-slate-900 object-cover"
                            />
                            <img
                                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                                alt="Client"
                                className="w-9 h-9 rounded-full border-2 border-slate-900 object-cover"
                            />
                        </div>
                        <div className="text-left font-mono">
                            <div className="flex items-center gap-1.5">
                                <span className="text-base font-black text-white leading-none">
                                    2,500+
                                </span>
                                <span className="text-amber-400 text-xs">★★★★★</span>
                            </div>
                            <span className="text-[10px] text-slate-300 font-sans tracking-wide">
                                Verified Gazipur Clients
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative z-10 w-full bg-slate-950/95 border-t border-white/10 py-5">
                <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
                    <span className="text-[11px] uppercase tracking-widest font-bold text-slate-400 font-mono">
                        Auto Drive Trusted For 400+ Vehicles Monthly
                    </span>

                    <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-80">
                        <span className="text-base sm:text-lg font-black tracking-tighter text-slate-200 hover:text-white transition-colors">
                            TOYOTA
                        </span>
                        <span className="text-base sm:text-lg font-black tracking-widest text-slate-200 hover:text-white transition-colors">
                            HONDA
                        </span>
                        <span className="text-base sm:text-lg font-black tracking-wide text-slate-200 hover:text-white transition-colors">
                            NISSAN
                        </span>
                        <span className="text-base sm:text-lg font-black tracking-tight text-slate-200 hover:text-white transition-colors">
                            MITSUBISHI
                        </span>
                        <span className="text-base sm:text-lg font-black tracking-wide text-slate-200 hover:text-white transition-colors">
                            HYUNDAI
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
