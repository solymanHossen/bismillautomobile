import { ShieldCheck, ArrowRight, Droplet, Filter, Layers, Zap } from 'lucide-react';

interface SparePartsProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function SpareParts({ onSelectBookingMode }: SparePartsProps) {
    const parts = [
        {
            title: 'Synthetic Lubricants & Coolant',
            desc: 'Toyota OEM, Mobil 1, Castrol, and Liqui Moly motor oils and ATF fluids.',
            icon: Droplet
        },
        {
            title: 'Filtration Systems',
            desc: 'Authentic Denso and Vic oil, air, and activated carbon cabin AC filters.',
            icon: Filter
        },
        {
            title: 'Braking & Suspension',
            desc: 'Akebono ceramic brake pads, ventilated rotors, and 555 Japan suspension arms.',
            icon: Layers
        },
        {
            title: 'Batteries & Ignition',
            desc: 'Hamko, Lucas, and Volta batteries paired with long-life NGK Iridium spark plugs.',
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
        <section id="parts" className="py-24 bg-[#FAFAFA] text-slate-900 border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-600 font-semibold">
                        Genuine Inventory
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                        Authentic Spare Parts & Fluids
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        100% factory-sealed components. Zero counterfeit parts installed at our Porabari Bazar workshop.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left mb-12">
                    {parts.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all space-y-4"
                            >
                                <div className="space-y-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-700">
                                        <Icon className="w-5 h-5 text-rose-600" />
                                    </div>
                                    <h3 className="text-base font-bold text-slate-950 tracking-tight">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-slate-600 leading-relaxed font-light">
                                        {item.desc}
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleInquiry(item.title)}
                                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 transition-colors cursor-pointer pt-2"
                                >
                                    <span>Check Stock</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        );
                    })}
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200 max-w-2xl mx-auto flex items-center justify-between gap-4 text-left">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span className="text-xs text-slate-700">
                            Looking for a specific part number? Call our parts desk directly:
                        </span>
                    </div>
                    <a
                        href="tel:+8801723955460"
                        className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-lg shrink-0 hover:bg-slate-200 transition-colors"
                    >
                        01723-955460
                    </a>
                </div>
            </div>
        </section>
    );
}
