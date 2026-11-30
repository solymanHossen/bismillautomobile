import { useState } from 'react';
import { Hammer, Paintbrush, Cpu, Cog, Droplets, Check, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ServicesWorkshopProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function ServicesWorkshop({ onSelectBookingMode }: ServicesWorkshopProps) {
    const services = [
        {
            id: 'dent',
            name: 'Precision Dent & Chassis Realignment',
            bengali: 'ডেনটিং ও বডি ফ্রেম মেরামত',
            icon: Hammer,
            color: 'bg-rose-500 text-white',
            image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80',
            desc: 'Hydraulic chassis bench alignment, laser pulling, sheet metal panel beating, and paintless dent repair (PDR).',
            spec: 'Laser True Alignment & Factory Tolerances',
            points: ['Chassis laser alignment after collision', 'Anti-corrosion zinc primer treatment', 'Door and panel gap symmetry verification']
        },
        {
            id: 'paint',
            name: 'Dust-Free Oven Bake Painting',
            bengali: 'পেইন্টিং ও বেক ওভেন স্প্রে',
            icon: Paintbrush,
            color: 'bg-amber-500 text-white',
            image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
            desc: 'Temperature-controlled sealed bake oven with computerized spectrometry OEM color matching and 2K polyurethane clear coat.',
            spec: '3-Year Hydrophobic Gloss Integrity',
            points: ['Computerized OEM formula color matching', 'Bake-oven cured polyurethane shine', 'Multi-stage wet-sanding & ceramic glaze']
        },
        {
            id: 'engine',
            name: 'Computerized Engine Diagnostics & Rebuild',
            bengali: 'ইঞ্জিন ডায়াগনস্টিকস ও মেরামত',
            icon: Cpu,
            color: 'bg-blue-600 text-white',
            image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=800&q=80',
            desc: 'OBD-II live ECU scanning, sensor calibration, head gasket resurfacing, fuel injector cleaning, and complete block rebuilding.',
            spec: 'Live ECU Telemetry & Compression Testing',
            points: ['OBD-II live sensor error scanning', 'Timing belt/chain synchronization', 'Cooling system pressure and radiator flush']
        },
        {
            id: 'gearbox',
            name: 'CVT & Automatic Gearbox Overhaul',
            bengali: 'গিয়ারবক্স মেরামত ও এটিএফ ফ্ল্যাশ',
            icon: Cog,
            color: 'bg-emerald-600 text-white',
            image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=800&q=80',
            desc: 'Toyota Super CVT-i and automatic transmission fluid dialysis flush, pulley inspection, and clutch pack replacement.',
            spec: 'Pressurized ATF Dialysis & TCM Calibration',
            points: ['CVT pulley and steel belt inspection', 'Automatic transmission fluid dialysis', 'Clutch disc and pressure plate renewal']
        },
        {
            id: 'wash',
            name: 'Hydraulic Wash & Deep Interior Detailing',
            bengali: 'কার ওয়াশ ও ফোম ক্লিনিং',
            icon: Droplets,
            color: 'bg-indigo-600 text-white',
            image: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=800&q=80',
            desc: 'Hydraulic ramp undercarriage mud blast, pH-neutral snow foam bath, engine bay safe wash, and interior steam extraction.',
            spec: 'Ramp Undercarriage Blast & Steam Extraction',
            points: ['High-pressure chassis mud removal', 'Two-bucket scratch-safe foam hand wash', 'Interior seat extraction & AC vent ozone']
        }
    ];

    const [activeId, setActiveId] = useState<string>('paint');
    const active = services.find((s) => s.id === activeId) || services[1];

    const handleSelect = (name: string) => {
        onSelectBookingMode('workshop', name);
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="workshop" className="py-24 bg-slate-50/60 text-slate-900 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-600 font-bold">
                        5 Core Workshop Pillars
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-tight text-slate-950">
                        Best Technical Solution For Modern Vehicles
                    </h2>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                        Precision mechanical execution at our Porabari Bazar facility. Select any core pillar to inspect our equipment and quality checklist.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-6 space-y-3.5 text-left">
                        {services.map((item) => {
                            const Icon = item.icon;
                            const isSelected = item.id === activeId;
                            return (
                                <div
                                    key={item.id}
                                    onClick={() => setActiveId(item.id)}
                                    className={`p-5 rounded-2xl cursor-pointer transition-all border ${
                                        isSelected
                                            ? 'bg-white border-rose-500/40 shadow-xl shadow-slate-200/80 scale-[1.02]'
                                            : 'bg-white/70 border-slate-200/80 hover:bg-white hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${item.color}`}>
                                            <Icon className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm sm:text-base font-bold text-slate-950">
                                                    {item.name}
                                                </h3>
                                                <span className="text-[11px] font-mono text-slate-400 font-medium hidden sm:inline">
                                                    {item.bengali}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 leading-relaxed font-light mt-1">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>

                                    {isSelected && (
                                        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200">
                                            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                                                <Check className="w-4 h-4 text-emerald-600" />
                                                <span>{item.spec}</span>
                                            </div>
                                            <Button
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSelect(item.name);
                                                }}
                                                className="rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs h-8 px-4"
                                            >
                                                <span>Request Service</span>
                                                <ArrowRight className="w-3.5 h-3.5 ml-1" />
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="lg:col-span-6 relative flex justify-center">
                        <div className="relative w-full max-w-md sm:max-w-lg aspect-square rounded-[3rem] overflow-hidden bg-slate-900 border border-slate-200 shadow-2xl">
                            <img
                                src={active.image}
                                alt={active.name}
                                className="w-full h-full object-cover object-center scale-105 hover:scale-100 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

                            <div className="absolute top-6 left-6 right-6 flex items-center justify-between text-white">
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/20 text-xs font-semibold">
                                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                    Porabari Workshop Bay
                                </span>
                                <span className="font-mono text-xs font-bold px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md">
                                    OEM Protocol
                                </span>
                            </div>

                            <div className="absolute bottom-6 left-6 right-6 text-white text-left space-y-2">
                                <span className="text-xs uppercase font-mono tracking-wider text-rose-400 font-bold block">
                                    Active Pillar
                                </span>
                                <h4 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                                    {active.name}
                                </h4>
                                <div className="space-y-1 pt-1 text-xs text-slate-300 font-light">
                                    {active.points.map((pt, pIdx) => (
                                        <div key={pIdx} className="flex items-center gap-2">
                                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            <span>{pt}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
