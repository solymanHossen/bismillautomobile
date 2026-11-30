import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Droplet, Filter, Layers, ShieldCheck, Zap } from 'lucide-react';

interface SparePartsProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function SpareParts({ onSelectBookingMode }: SparePartsProps) {
    const parts = [
        {
            title: 'Synthetic Lubricants & Coolant',
            desc: 'Toyota OEM, Mobil 1, Castrol, and Liqui Moly synthetic motor oils, CVT/ATF fluids, and long-life coolants.',
            brands: 'Toyota Genuine, Mobil 1, Castrol',
            icon: Droplet,
        },
        {
            title: 'Filtration Systems',
            desc: 'Authentic Denso and Vic micron oil filters, high-flow engine air filters, and activated charcoal cabin AC filters.',
            brands: 'Denso, Vic, JS Asakashi',
            icon: Filter,
        },
        {
            title: 'Braking & Suspension',
            desc: 'Akebono ceramic brake pads, slotted disc rotors, KYB gas struts, and heavy-duty 555 Japan suspension ball joints.',
            brands: 'Akebono, KYB, 555 Japan',
            icon: Layers,
        },
        {
            title: 'Batteries & Ignition',
            desc: 'Hamko, Lucas, and Volta sealed maintenance-free batteries paired with high-performance NGK Iridium spark plugs.',
            brands: 'Hamko, Lucas, NGK Iridium',
            icon: Zap,
        },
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
        <section id="parts" className="border-b border-slate-100 bg-white py-24 font-sans text-slate-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
                    <span className="text-primary font-mono text-xs font-bold tracking-widest uppercase">100% Genuine Inventory</span>
                    <h2 className="text-3xl font-black tracking-tight text-slate-950 uppercase sm:text-4xl md:text-5xl">
                        Authentic Spare Parts & Fluids
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-500 sm:text-base">
                        Never gamble on imitation parts. We stock factory-sealed lubricants, filters, and suspension components with transparent
                        warranties.
                    </p>
                </div>

                <div className="mb-12 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
                    {parts.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={idx}
                                className="flex flex-col justify-between rounded-3xl border-slate-200/90 bg-white shadow-xs transition-all hover:shadow-xl"
                            >
                                <CardHeader className="space-y-3 pb-3">
                                    <div className="bg-primary/10 border-primary/20 text-primary flex h-11 w-11 items-center justify-center rounded-2xl border shadow-xs">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <CardTitle className="text-lg font-black text-slate-950">{item.title}</CardTitle>
                                    <CardDescription className="text-xs leading-relaxed font-light text-slate-600">{item.desc}</CardDescription>
                                </CardHeader>

                                <CardContent className="pt-0">
                                    <div className="text-[11px] font-medium text-slate-500">
                                        Brands: <span className="font-semibold text-slate-800">{item.brands}</span>
                                    </div>
                                </CardContent>

                                <CardFooter className="border-t border-slate-100 pt-3">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleInquiry(item.title)}
                                        className="text-primary hover:text-primary hover:bg-primary/10 h-auto w-full cursor-pointer justify-between p-0 text-xs font-bold uppercase"
                                    >
                                        <span>Check Part Stock</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>

                <div className="mx-auto flex max-w-2xl flex-col items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-slate-50 p-6 text-left shadow-xs sm:flex-row">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-600" />
                        <span className="text-xs font-medium text-slate-700 sm:text-sm">
                            Need an exact part number or fluid specification? Call our parts desk directly:
                        </span>
                    </div>
                    <a
                        href="tel:+8801723955460"
                        className="hover:border-primary shrink-0 rounded-full border border-slate-200 bg-white px-5 py-2.5 font-mono text-xs font-bold text-slate-900 shadow-xs transition-colors"
                    >
                        01723-955460
                    </a>
                </div>
            </div>
        </section>
    );
}
