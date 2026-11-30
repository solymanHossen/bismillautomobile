import { ShieldCheck, ArrowRight, Droplet, Filter, Layers, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface SparePartsProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function SpareParts({ onSelectBookingMode }: SparePartsProps) {
    const parts = [
        {
            title: 'Synthetic Lubricants & Coolant',
            desc: 'Toyota OEM, Mobil 1, Castrol, and Liqui Moly synthetic motor oils, CVT/ATF fluids, and long-life coolants.',
            brands: 'Toyota Genuine, Mobil 1, Castrol',
            icon: Droplet
        },
        {
            title: 'Filtration Systems',
            desc: 'Authentic Denso and Vic micron oil filters, high-flow engine air filters, and activated charcoal cabin AC filters.',
            brands: 'Denso, Vic, JS Asakashi',
            icon: Filter
        },
        {
            title: 'Braking & Suspension',
            desc: 'Akebono ceramic brake pads, slotted disc rotors, KYB gas struts, and heavy-duty 555 Japan suspension ball joints.',
            brands: 'Akebono, KYB, 555 Japan',
            icon: Layers
        },
        {
            title: 'Batteries & Ignition',
            desc: 'Hamko, Lucas, and Volta sealed maintenance-free batteries paired with high-performance NGK Iridium spark plugs.',
            brands: 'Hamko, Lucas, NGK Iridium',
            icon: Zap
        }
    ];

    const handleInquiry = (partName: string) => {
        onSelectBookingMode('workshop', `Spare Part: ${partName}`);
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="parts" className="py-24 bg-white text-slate-900 border-b border-slate-100 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-primary font-bold">
                        100% Genuine Inventory
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 uppercase tracking-tight">
                        Authentic Spare Parts & Fluids
                    </h2>
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                        Never gamble on imitation parts. We stock factory-sealed lubricants, filters, and suspension components with transparent warranties.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left mb-12">
                    {parts.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={idx}
                                className="border-slate-200/90 bg-white rounded-3xl shadow-xs hover:shadow-xl transition-all flex flex-col justify-between"
                            >
                                <CardHeader className="space-y-3 pb-3">
                                    <div className="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <CardTitle className="text-lg font-black text-slate-950">
                                        {item.title}
                                    </CardTitle>
                                    <CardDescription className="text-xs text-slate-600 leading-relaxed font-light">
                                        {item.desc}
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="pt-0">
                                    <div className="text-[11px] font-medium text-slate-500">
                                        Brands: <span className="text-slate-800 font-semibold">{item.brands}</span>
                                    </div>
                                </CardContent>

                                <CardFooter className="pt-3 border-t border-slate-100">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleInquiry(item.title)}
                                        className="w-full text-primary hover:text-primary hover:bg-primary/10 font-bold text-xs uppercase cursor-pointer p-0 h-auto justify-between"
                                    >
                                        <span>Check Part Stock</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>

                <div className="rounded-3xl border border-slate-200/90 bg-slate-50 max-w-2xl mx-auto p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                        <span className="text-xs sm:text-sm text-slate-700 font-medium">
                            Need an exact part number or fluid specification? Call our parts desk directly:
                        </span>
                    </div>
                    <a
                        href="tel:+8801723955460"
                        className="text-xs font-mono font-bold text-slate-900 bg-white border border-slate-200 px-5 py-2.5 rounded-full shrink-0 hover:border-primary transition-colors shadow-xs"
                    >
                        01723-955460
                    </a>
                </div>
            </div>
        </section>
    );
}