import { ArrowRight, Wrench, Car, MapPin, Sparkles, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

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
            className="relative pt-36 pb-24 md:pt-44 md:pb-32 bg-white text-slate-900 overflow-hidden border-b border-slate-100"
        >
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-rose-50/80 via-slate-50 to-transparent rounded-full blur-3xl opacity-70" />
                <div className="absolute -top-10 right-10 w-80 h-80 bg-amber-50 rounded-full blur-3xl opacity-60" />
            </div>

            <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-8">
                <div className="inline-flex items-center gap-2">
                    <Badge variant="outline" className="px-4 py-1.5 rounded-full border-rose-200 bg-rose-50/60 text-rose-700 text-xs font-semibold gap-2 shadow-xs">
                        <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                        <span>Porabari Bazar, Gazipur</span>
                        <span className="text-rose-300">•</span>
                        <span className="text-slate-600 font-normal">Flagship Automotive & Rental Center</span>
                    </Badge>
                </div>

                <div className="space-y-4">
                    <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-950 leading-[1.08] max-w-4xl mx-auto">
                        Precision Workshop Care & Premium Car Rentals.
                    </h1>
                    <div className="text-base sm:text-lg font-medium text-rose-600 font-serif">
                        বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার ও স্কাই নেট রেন্ট এ কার
                    </div>
                    <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
                        Gazipur’s leading multi-brand automotive hospital and executive vehicle rental fleet. Complete dent, paint, engine, and transmission care under one roof.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                    <Button
                        size="lg"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-8 h-12 rounded-xl shadow-lg shadow-rose-600/25 transition-all text-sm gap-2 cursor-pointer"
                    >
                        <Wrench className="w-4 h-4" />
                        <span>Book Workshop Service</span>
                        <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>

                    <Button
                        size="lg"
                        variant="outline"
                        onClick={() => {
                            onSelectBookingMode('rental');
                            scrollTo('fleet');
                        }}
                        className="border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold px-8 h-12 rounded-xl shadow-xs transition-all text-sm gap-2 cursor-pointer"
                    >
                        <Car className="w-4 h-4 text-amber-500" />
                        <span>Explore Rental Fleet</span>
                    </Button>
                </div>

                <div className="pt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
                    <Card className="border-slate-200/80 bg-slate-50/60 shadow-xs">
                        <CardContent className="p-5 space-y-1">
                            <div className="text-3xl font-extrabold text-slate-950 font-mono">5 Pillars</div>
                            <div className="text-xs font-semibold text-rose-600">Mechanical & Body</div>
                            <div className="text-[11px] text-slate-500">Dent, Paint, Engine, Gearbox, Wash</div>
                        </CardContent>
                    </Card>

                    <Card className="border-slate-200/80 bg-slate-50/60 shadow-xs">
                        <CardContent className="p-5 space-y-1">
                            <div className="text-3xl font-extrabold text-amber-600 font-mono">3 Classes</div>
                            <div className="text-xs font-semibold text-slate-900">Sky Net Fleet</div>
                            <div className="text-[11px] text-slate-500">Private Car, Noah, HiAce Van</div>
                        </CardContent>
                    </Card>

                    <Card className="border-slate-200/80 bg-slate-50/60 shadow-xs">
                        <CardContent className="p-5 space-y-1">
                            <div className="text-3xl font-extrabold text-slate-950 font-mono">100%</div>
                            <div className="text-xs font-semibold text-emerald-600">Genuine Parts</div>
                            <div className="text-[11px] text-slate-500">Sealed OEM Oils & Components</div>
                        </CardContent>
                    </Card>

                    <Card className="border-slate-200/80 bg-slate-50/60 shadow-xs">
                        <CardContent className="p-5 space-y-1">
                            <div className="text-3xl font-extrabold text-rose-600 font-mono">Porabari</div>
                            <div className="text-xs font-semibold text-slate-900">Prime Location</div>
                            <div className="text-[11px] text-slate-500">Dhaka-Mymensingh Highway</div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
}
