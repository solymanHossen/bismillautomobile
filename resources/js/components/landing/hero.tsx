import { ArrowRight, Wrench, Car, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';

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
        <section
            id="hero"
            className="relative pt-36 pb-24 md:pt-44 md:pb-32 bg-[#090B0E] text-white overflow-hidden border-b border-white/10"
        >
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-rose-600/10 rounded-full blur-[140px]" />
                <div className="absolute -top-20 right-10 w-96 h-96 bg-amber-500/5 rounded-full blur-[120px]" />
            </div>

            <div className="relative max-w-5xl mx-auto px-6 text-center space-y-8">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <span>Porabari Bazar, Gazipur</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400">Flagship Automotive & Rental Center</span>
                </div>

                <div className="space-y-4">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] max-w-4xl mx-auto">
                        Precision Workshop Care & Trusted Car Rentals.
                    </h1>
                    <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
                        বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার ও স্কাই নেট রেন্ট এ কার। Dedicated multi-brand body and mechanical repair alongside executive chauffeur-driven fleet hire in Gazipur.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                    <button
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="px-7 py-3.5 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-all flex items-center gap-2 shadow-lg shadow-rose-950/40 cursor-pointer"
                    >
                        <Wrench className="w-4 h-4" />
                        <span>Book Workshop Service</span>
                        <ArrowRight className="w-4 h-4 text-rose-200" />
                    </button>

                    <button
                        onClick={() => {
                            onSelectBookingMode('rental');
                            scrollTo('fleet');
                        }}
                        className="px-7 py-3.5 rounded-xl text-sm font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center gap-2 cursor-pointer"
                    >
                        <Car className="w-4 h-4 text-amber-400" />
                        <span>Explore Rental Fleet</span>
                    </button>
                </div>

                <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-6 text-left border-t border-white/5 max-w-4xl mx-auto">
                    <div className="space-y-1">
                        <div className="text-2xl font-bold text-white font-mono">5 Pillars</div>
                        <div className="text-xs text-slate-400">Dent, Paint, Engine, Gearbox, Wash</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-2xl font-bold text-amber-400 font-mono">3 Classes</div>
                        <div className="text-xs text-slate-400">Private Car, Noah, HiAce Fleet</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-2xl font-bold text-white font-mono">100% Genuine</div>
                        <div className="text-xs text-slate-400">Authentic Lubricants & OEM Parts</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-2xl font-bold text-rose-500 font-mono">Porabari</div>
                        <div className="text-xs text-slate-400">Prime Gazipur Highway Hub</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
