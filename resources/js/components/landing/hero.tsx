import { ArrowRight, Wrench, Car, ChevronDown } from 'lucide-react';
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
        <section id="hero" className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-slate-900 text-white font-sans">
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2400&q=90"
                    alt="New Fastest Automotive Car"
                    className="w-full h-full object-cover object-center scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/35 to-slate-900/40" />
                <div className="absolute inset-0 bg-radial-[at_center_top] from-transparent via-black/10 to-black/50" />
            </div>

            <div className="relative z-10 pt-32 sm:pt-36" />

            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 my-auto">
                <div className="inline-flex items-center gap-2">
                    <Badge className="bg-white/15 hover:bg-white/20 backdrop-blur-xl text-white border-white/25 text-xs sm:text-sm px-5 py-2 rounded-full font-semibold gap-2 shadow-2xl tracking-wide">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <span>Porabari Bazar, Gazipur</span>
                        <span className="text-white/40">•</span>
                        <span className="text-slate-200 font-normal">Bismillah Automobile & Sky Net Rent A Car</span>
                    </Badge>
                </div>

                <div className="space-y-4">
                    <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white leading-[0.98] drop-shadow-2xl">
                        New Fastest Automotive Car
                    </h1>
                    <div className="text-base sm:text-xl font-medium text-amber-200 font-serif drop-shadow-sm">
                        বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার ও স্কাই নেট রেন্ট এ কার
                    </div>
                    <p className="text-sm sm:text-base md:text-lg text-slate-100 font-light max-w-3xl mx-auto leading-relaxed drop-shadow-md">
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
                        className="rounded-full px-9 h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-extrabold text-xs uppercase tracking-widest shadow-2xl shadow-primary/40 cursor-pointer border border-primary/30 transition-all hover:scale-105"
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
                        className="rounded-full px-9 h-14 bg-white/15 hover:bg-white/25 text-white border-white/30 backdrop-blur-xl font-extrabold text-xs uppercase tracking-widest cursor-pointer shadow-2xl transition-all hover:scale-105"
                    >
                        <Car className="w-4 h-4 mr-2 text-primary" />
                        <span>Explore Rental Fleet</span>
                    </Button>
                </div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pb-10 w-full">
                <div className="flex flex-col sm:flex-row items-end sm:items-center justify-between gap-4">
                    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-2xl border border-white/20 p-4 max-w-sm flex items-center gap-4 text-left shadow-2xl">
                        <img
                            src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=300&q=80"
                            alt="Hybrid Electric Vehicles (HEVs)"
                            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/15"
                        />
                        <div>
                            <span className="text-[11px] font-bold text-primary uppercase tracking-wider block font-mono">
                                Hybrid Electric Vehicles (HEVs)
                            </span>
                            <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                                Computerized Engine Diagnostics
                            </h3>
                            <p className="text-[11px] text-slate-300 font-light mt-0.5">
                                Hybrids combine internal combustion engines with electric propulsion.
                            </p>
                        </div>
                    </div>

                    <div
                        onClick={() => scrollTo('brands')}
                        className="hidden md:flex flex-col items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white transition-colors"
                    >
                        <span className="text-[10px] font-mono uppercase tracking-widest">Explore Brands</span>
                        <ChevronDown className="w-4 h-4 animate-bounce text-primary" />
                    </div>

                    <div className="rounded-full bg-slate-900/80 backdrop-blur-2xl border border-white/20 py-3 px-6 flex items-center gap-4 shadow-2xl">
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
                                    15M+
                                </span>
                                <span className="text-primary text-xs">★★★★★</span>
                            </div>
                            <span className="text-[10px] text-slate-300 font-sans tracking-wide">
                                Auto Drive Gazipur Clients
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div id="brands" className="relative z-10 w-full bg-white text-slate-900 border-t border-slate-100 py-10 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6 text-center">
                    <p className="text-xs uppercase tracking-widest font-extrabold text-slate-600 font-sans">
                        Auto Drive Trusted By <span className="text-primary font-black">400+</span> Global Brands
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto">
                        <div className="rounded-2xl border border-slate-200/90 bg-white py-5 px-6 flex items-center justify-center gap-3 shadow-xs hover:shadow-md hover:border-slate-300 transition-all">
                            <svg className="w-7 h-7 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                                <ellipse cx="12" cy="12" rx="11" ry="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                <ellipse cx="12" cy="12" rx="7.5" ry="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                <ellipse cx="12" cy="8.5" rx="3.5" ry="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                            <span className="text-base font-black tracking-tight text-slate-900 font-sans">TOYOTA</span>
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white py-5 px-6 flex items-center justify-center gap-2 shadow-xs hover:shadow-md hover:border-slate-300 transition-all">
                            <span className="text-lg font-black tracking-tighter text-slate-900 font-sans">CARiD</span>
                            <span className="text-[10px] text-primary font-bold">®</span>
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white py-5 px-6 flex items-center justify-center gap-3 shadow-xs hover:shadow-md hover:border-slate-300 transition-all">
                            <svg className="w-7 h-7 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M4 4h2.5l2 8h7l2-8H20l-3 16h-3l-1.5-6h-5L6 20H3L4 4z" />
                            </svg>
                            <span className="text-base font-black tracking-widest text-slate-900 font-sans">HONDA</span>
                        </div>

                        <div className="rounded-2xl border border-slate-200/90 bg-white py-5 px-6 flex items-center justify-center gap-2 shadow-xs hover:shadow-md hover:border-slate-300 transition-all">
                            <div className="w-5 h-5 rounded-sm bg-emerald-600 flex items-center justify-center text-[10px] text-white font-bold">★</div>
                            <div className="text-left leading-none">
                                <div className="text-xs font-black tracking-tight text-slate-900 font-sans">CARDIF</div>
                                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-tight">BNP Paribas Group</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
