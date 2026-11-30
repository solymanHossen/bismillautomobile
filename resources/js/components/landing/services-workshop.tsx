import { useState } from 'react';
import { Hammer, Paintbrush, Cpu, Cog, Droplets, Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ServicesWorkshopProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function ServicesWorkshop({ onSelectBookingMode }: ServicesWorkshopProps) {
    const services = [
        {
            id: 'dent',
            name: 'Dent Removal & Chassis',
            bengali: 'ডেনটিং ও বডি ফ্রেম মেরামত',
            icon: Hammer,
            summary: 'Hydraulic frame alignment, laser chassis pulling, panel beating, and paintless dent removal restoring original vehicle symmetry.',
            scope: ['Hydraulic chassis and subframe realignment', 'Paintless Dent Repair (PDR) for minor dings', 'Anti-corrosion zinc primer treatment'],
            turnaround: 'Same day to 3 days'
        },
        {
            id: 'paint',
            name: 'Oven Bake Spray Painting',
            bengali: 'পেইন্টিং ও বেক ওভেন স্প্রে',
            icon: Paintbrush,
            summary: 'Dust-free temperature-controlled heated bake spray booth with computerized shade matching and 2K polyurethane clear coat.',
            scope: ['Computerized color spectrometry OEM matching', 'High-gloss bake oven cured finishing', 'Multi-stage wet sanding and scratch removal'],
            turnaround: '24 hours to 4 days'
        },
        {
            id: 'engine',
            name: 'Engine Diagnostics & Rebuild',
            bengali: 'ইঞ্জিন ডায়াগনস্টিকস ও মেরামত',
            icon: Cpu,
            summary: 'Live ECU sensor scanning, head gasket replacement, fuel injector ultrasonic cleaning, and complete block rebuilding.',
            scope: ['OBD-II live ECU telemetry analysis', 'Cylinder head resurfacing and gasket renewal', 'Cooling system pressure and radiator test'],
            turnaround: '2 hours to 3 days'
        },
        {
            id: 'gearbox',
            name: 'Gearbox & Transmission',
            bengali: 'গিয়ারবক্স মেরামত ও এটিএফ ফ্ল্যাশ',
            icon: Cog,
            summary: 'Automatic, CVT, and manual transmission overhauls, pressurized ATF dialysis flush, and electronic solenoid recalibration.',
            scope: ['Toyota CVT pulley inspection and adaptation', 'Dial-in ATF pressurized fluid exchange', 'Clutch disc, plate, and bearing replacement'],
            turnaround: '3 hours to 2 days'
        },
        {
            id: 'wash',
            name: 'Car Wash & Detailing',
            bengali: 'কার ওয়াশ ও ফোম ক্লিনিং',
            icon: Droplets,
            summary: 'Hydraulic ramp undercarriage high-pressure wash, pH-neutral snow foam bath, and deep interior steam extraction.',
            scope: ['Hydraulic undercarriage mud and grease blast', 'Two-bucket scratch-safe snow foam hand wash', 'Interior seat extraction and AC vent sanitization'],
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
        <section id="workshop" className="py-24 bg-white text-slate-900 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <Badge variant="outline" className="bg-rose-50 border-rose-200 text-rose-700 font-semibold px-3 py-1">
                        5 Workshop Pillars
                    </Badge>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 tracking-tight">
                        Complete Automotive Care
                    </h2>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Every vehicle entering our Porabari Bazar facility receives dedicated diagnostic attention and OEM-grade mechanical repair.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
                    {services.map((item) => {
                        const Icon = item.icon;
                        const active = activeId === item.id;
                        return (
                            <Button
                                key={item.id}
                                variant={active ? 'default' : 'outline'}
                                onClick={() => setActiveId(item.id)}
                                className={`h-11 px-5 rounded-xl font-semibold transition-all cursor-pointer ${
                                    active
                                        ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20'
                                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                            >
                                <Icon className={`w-4 h-4 mr-2 ${active ? 'text-white' : 'text-slate-500'}`} />
                                <span>{item.name}</span>
                            </Button>
                        );
                    })}
                </div>

                <Card className="border-slate-200 bg-slate-50/50 shadow-md max-w-4xl mx-auto text-left overflow-hidden">
                    <CardHeader className="bg-white border-b border-slate-100 p-8 sm:p-10 space-y-2">
                        <div className="flex items-center justify-between">
                            <Badge variant="secondary" className="bg-rose-50 text-rose-700 border border-rose-100 font-semibold">
                                {selected.bengali}
                            </Badge>
                            <span className="text-xs font-mono text-slate-500">
                                Typical Turnaround: <strong className="text-slate-900">{selected.turnaround}</strong>
                            </span>
                        </div>
                        <CardTitle className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight pt-1">
                            {selected.name}
                        </CardTitle>
                        <CardDescription className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                            {selected.summary}
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="p-8 sm:p-10 space-y-6">
                        <div className="space-y-2.5">
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                Exact Work Protocols
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {selected.scope.map((point, idx) => (
                                    <div key={idx} className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-start gap-2.5 text-xs text-slate-700 font-medium">
                                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                        <span>{point}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-xs text-slate-500 flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                <span>Quality assurance checklist signed before vehicle handover.</span>
                            </div>
                            <Button
                                onClick={() => handleSelect(selected.name)}
                                className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-6 shadow-sm shadow-rose-600/20"
                            >
                                <span>Book {selected.name}</span>
                                <ArrowRight className="w-4 h-4 ml-1.5" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}
