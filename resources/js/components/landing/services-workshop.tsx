import { useState } from 'react';
import { Hammer, Paintbrush, Cpu, Cog, Droplets, Check, ArrowRight } from 'lucide-react';

interface ServicesWorkshopProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function ServicesWorkshop({ onSelectBookingMode }: ServicesWorkshopProps) {
    const services = [
        {
            id: 'dent',
            name: 'Dent Removal & Chassis',
            bengali: 'ডেনটিং ও বডি ফ্রেম',
            icon: Hammer,
            summary: 'Hydraulic frame alignment, panel beating, and paintless dent removal restoring original vehicle symmetry.',
            points: ['Chassis laser alignment after collisions', 'Door, fender, and bumper reshaping', 'Anti-rust zinc primer coating'],
            turnaround: 'Same day to 3 days'
        },
        {
            id: 'paint',
            name: 'Oven Bake Painting',
            bengali: 'পেইন্টিং ও বেক ওভেন স্প্রে',
            icon: Paintbrush,
            summary: 'Dust-free temperature-controlled spray booth with computerized shade matching and durable ceramic clear-coat.',
            points: ['Computerized OEM formula color matching', 'Bake-oven cured polyurethane gloss', 'Spot scratch and full body re-sprays'],
            turnaround: '24 hours to 4 days'
        },
        {
            id: 'engine',
            name: 'Engine Diagnostics & Rebuild',
            bengali: 'ইঞ্জিন ডায়াগনস্টিকস ও মেরামত',
            icon: Cpu,
            summary: 'Live ECU scanning, sensor calibration, head gasket replacement, and complete mechanical overhauls.',
            points: ['OBD-II error diagnosis & live data stream', 'Timing belt/chain & valve adjustments', 'Cooling system and radiator flush'],
            turnaround: '2 hours to 3 days'
        },
        {
            id: 'gearbox',
            name: 'Gearbox & Transmission',
            bengali: 'গিয়ারবক্স ও ট্রান্সমিশন',
            icon: Cog,
            summary: 'Automatic, CVT, and manual transmission overhauls, pressurized ATF flushes, and torque converter servicing.',
            points: ['CVT pulley inspection & electronic reset', 'Automatic transmission fluid dialysis', 'Clutch disc and pressure plate renewal'],
            turnaround: '3 hours to 2 days'
        },
        {
            id: 'wash',
            name: 'Car Wash & Detailing',
            bengali: 'কার ওয়াশ ও ফোম ক্লিনিং',
            icon: Droplets,
            summary: 'Hydraulic ramp undercarriage wash, pH-neutral foam bath, and interior hot-water steam extraction.',
            points: ['High-pressure chassis mud removal', 'Scratch-safe snow foam hand wash', 'Interior upholstery and AC vent sanitization'],
            turnaround: '45 to 90 minutes'
        }
    ];

    const [activeId, setActiveId] = useState<string>('dent');
    const selected = services.find((s) => s.id === activeId) || services[0];

    const handleSelect = (name: string) => {
        onSelectBookingMode('workshop', name);
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="workshop" className="py-24 bg-[#FAFAFA] text-slate-900 border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-600 font-semibold">
                        Technical Workshop
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                        5 Core Workshop Pillars
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        Precision mechanical craftsmanship and high-grade body repairs performed at Porabari Bazar, Gazipur.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
                    {services.map((item) => {
                        const Icon = item.icon;
                        const active = activeId === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveId(item.id)}
                                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-center gap-2 cursor-pointer ${
                                    active
                                        ? 'bg-slate-900 text-white shadow-md'
                                        : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${active ? 'text-rose-400' : 'text-slate-400'}`} />
                                <span>{item.name}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm max-w-4xl mx-auto text-left space-y-6">
                    <div className="space-y-1">
                        <div className="text-xs font-mono text-rose-600 font-semibold">
                            {selected.bengali}
                        </div>
                        <h3 className="text-2xl font-bold text-slate-950 tracking-tight">
                            {selected.name}
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed pt-1 font-light">
                            {selected.summary}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                        {selected.points.map((pt, i) => (
                            <div key={i} className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 flex items-start gap-2.5">
                                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{pt}</span>
                            </div>
                        ))}
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="text-xs text-slate-500">
                            Typical Service Duration: <strong className="text-slate-900 font-semibold">{selected.turnaround}</strong>
                        </div>
                        <button
                            onClick={() => handleSelect(selected.name)}
                            className="px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 transition-colors flex items-center gap-2 cursor-pointer shadow-sm shadow-rose-950/20"
                        >
                            <span>Book {selected.name}</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
