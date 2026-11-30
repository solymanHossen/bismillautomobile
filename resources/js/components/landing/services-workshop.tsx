import { Button } from '@/components/ui/button';
import { ArrowRight, Cog, Cpu, Droplets, Gauge, Hammer, Paintbrush, Zap } from 'lucide-react';
import { useState } from 'react';

interface ServicesWorkshopProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function ServicesWorkshop({ onSelectBookingMode }: ServicesWorkshopProps) {
    const featureSolutions = [
        {
            id: 'energy',
            title: 'Energy Efficiency',
            bengali: 'জ্বালানি দক্ষতা ও ইলেকট্রিক অপ্টিমাইজেশন',
            icon: Zap,
            iconBg: 'bg-primary text-primary-foreground',
            summary:
                'Electric motors and optimized combustion systems make vehicles substantially more efficient than standard internal combustion engines (ICEs). All powertrain components calibrated for maximum kilometer yield.',
            isExpanded: false,
        },
        {
            id: 'innovation',
            title: 'Innovative Technology',
            bengali: 'উন্নত ডায়াগনস্টিক ও আধুনিক প্রযুক্তি',
            icon: Cpu,
            iconBg: 'bg-slate-200 text-slate-800',
            summary:
                'A technological innovation is a new or improved product or process whose technological characteristics are significantly different from before. Bismillah Automobile uses cutting-edge computerized ECU scanners, dust-free heated paint booths, and laser chassis bench pullers to improve performance and bring safety, comfort, and efficiency.',
            isExpanded: true,
        },
        {
            id: 'dashboard',
            title: 'Digital Dashboard & ECU',
            bengali: 'ডিজিটাল ড্যাশবোর্ড ও ইসিইউ ট্র্যাকিং',
            icon: Gauge,
            iconBg: 'bg-amber-500 text-white',
            summary:
                'Precision CAN-bus error clearing, sensor calibration, ABS brake safety diagnostics, and live engine compression telemetry for seamless dashboard health monitoring.',
            isExpanded: false,
        },
    ];

    const [activeFeature, setActiveFeature] = useState('innovation');

    const workshopPillars = [
        {
            id: 'dent',
            name: 'Dent & Chassis',
            bengali: 'ডেনটিং ও বডি ফ্রেম',
            icon: Hammer,
            desc: 'Hydraulic chassis bench alignment, sheet metal panel beating, and laser-guided factory tolerance restoration.',
        },
        {
            id: 'paint',
            name: 'Oven Bake Paint',
            bengali: 'পেইন্টিং ও বেক ওভেন স্প্রে',
            icon: Paintbrush,
            desc: 'Temperature-controlled sealed oven chamber with computerized OEM spectrometry color matching and 2K polyurethane gloss.',
        },
        {
            id: 'engine',
            name: 'Engine Overhaul',
            bengali: 'ইঞ্জিন মেরামত ও ডায়াগনস্টিকস',
            icon: Cpu,
            desc: 'OBD-II live ECU scanning, timing chain replacement, head gasket machining, and complete block rebuilding.',
        },
        {
            id: 'gearbox',
            name: 'Gearbox & ATF',
            bengali: 'গিয়ারবক্স ও ট্রান্সমিশন ফ্ল্যাশ',
            icon: Cog,
            desc: 'CVT and automatic transmission fluid dialysis, torque converter servicing, and electronic valve body tuning.',
        },
        {
            id: 'wash',
            name: 'Hydraulic Wash',
            bengali: 'কার ওয়াশ ও ফোম ক্লিনিং',
            icon: Droplets,
            desc: 'Under-chassis ramp mud blast, pH-neutral high foam wash, and deep interior steam extraction.',
        },
    ];

    const handleSelectService = (serviceName: string) => {
        onSelectBookingMode('workshop', serviceName);
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="workshop" className="border-b border-slate-100 bg-white py-24 font-sans text-slate-900">
            <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6">
                <div className="space-y-12">
                    <div className="mx-auto max-w-4xl space-y-3 text-center">
                        <h2 className="text-3xl leading-tight font-black tracking-tight text-slate-950 uppercase sm:text-4xl md:text-5xl">
                            Auto Drive Car Has Best Solution For Modern World
                        </h2>
                        <p className="mx-auto max-w-2xl text-sm font-normal text-slate-500 sm:text-base">
                            Engineered automotive solutions at Porabari Bazar, Gazipur. From computerized powertrain recalibration to master body
                            restoration.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                        <div className="space-y-5 text-left lg:col-span-7">
                            {featureSolutions.map((item) => {
                                const Icon = item.icon;
                                const isCurrent = activeFeature === item.id;

                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => setActiveFeature(item.id)}
                                        className={`cursor-pointer rounded-3xl transition-all duration-300 ${
                                            isCurrent
                                                ? 'border border-slate-200/90 bg-slate-50 p-7 shadow-lg'
                                                : 'rounded-2xl border border-transparent p-4 hover:bg-slate-50/80'
                                        }`}
                                    >
                                        <div className="flex items-start gap-4">
                                            <div
                                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-xs ${item.iconBg}`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </div>

                                            <div className="flex-1 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="text-lg font-black tracking-tight text-slate-950 sm:text-xl">{item.title}</h3>
                                                    <span className="font-serif text-[11px] font-bold text-slate-400">{item.bengali}</span>
                                                </div>

                                                <p className="text-xs leading-relaxed font-light text-slate-600 sm:text-sm">{item.summary}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="relative flex items-center justify-center lg:col-span-5">
                            <div className="relative flex aspect-square w-80 items-center justify-center sm:w-96">
                                <div className="absolute inset-0 rounded-full border border-slate-200/60" />
                                <div className="absolute inset-6 rounded-full border border-slate-200/40" />
                                <div className="absolute inset-12 rounded-full bg-slate-50/80 shadow-inner" />

                                <div className="relative z-10 flex h-80 w-64 flex-col items-center justify-between overflow-hidden rounded-[3rem] border border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100 p-6 shadow-2xl">
                                    <div className="flex w-full items-center justify-between font-mono text-[11px] text-slate-400">
                                        <span className="flex items-center gap-1.5 font-bold text-slate-700">
                                            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                                            Live Diagnostic
                                        </span>
                                        <span className="text-primary font-bold">100% OBD-II</span>
                                    </div>

                                    <div className="relative my-auto flex flex-col items-center">
                                        <div className="relative flex h-44 w-28 flex-col items-center justify-between overflow-hidden rounded-2xl border-2 border-slate-700 bg-slate-900 p-3 shadow-xl">
                                            <div className="h-1 w-12 rounded-full bg-slate-700" />
                                            <div className="w-full space-y-1 text-center">
                                                <div className="font-mono text-[9px] font-bold text-cyan-400">ECU CALIBRATE</div>
                                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                                                    <div className="h-full w-4/5 animate-pulse rounded-full bg-cyan-400" />
                                                </div>
                                            </div>
                                            <div className="bg-primary/20 border-primary/40 text-primary flex h-8 w-8 items-center justify-center rounded-full border">
                                                <Zap className="fill-primary h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="w-full text-center">
                                        <div className="text-xs font-black tracking-tight text-slate-900 uppercase">Bismillah Workshop Center</div>
                                        <div className="text-[10px] text-slate-500">Porabari Bazar, Gazipur</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-100 pt-12">
                    <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <span className="text-primary block font-mono text-xs font-bold tracking-widest uppercase">Complete 5-Pillar Care</span>
                            <h3 className="text-2xl font-black tracking-tight text-slate-950 uppercase sm:text-3xl">Dedicated Workshop Divisions</h3>
                        </div>
                        <Button
                            onClick={() => handleSelectService('General Inspection')}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20 h-10 cursor-pointer rounded-full px-6 text-xs font-bold tracking-wider uppercase shadow-md"
                        >
                            <span>Book Any Division</span>
                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {workshopPillars.map((pillar) => {
                            const Icon = pillar.icon;
                            return (
                                <div
                                    key={pillar.id}
                                    onClick={() => handleSelectService(pillar.name)}
                                    className="hover:border-primary/50 group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-xs transition-all hover:shadow-md"
                                >
                                    <div className="space-y-3">
                                        <div className="group-hover:bg-primary/10 group-hover:text-primary flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800 transition-colors">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h4 className="group-hover:text-primary text-sm font-extrabold text-slate-950 transition-colors">
                                                {pillar.name}
                                            </h4>
                                            <span className="block font-serif text-[10px] text-slate-400">{pillar.bengali}</span>
                                        </div>
                                        <p className="text-[11px] leading-relaxed font-light text-slate-500">{pillar.desc}</p>
                                    </div>

                                    <div className="text-primary flex items-center justify-between pt-4 text-[11px] font-bold">
                                        <span>Request Service</span>
                                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
