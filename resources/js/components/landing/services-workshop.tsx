import { useState } from 'react';
import { Zap, Cpu, Gauge, Hammer, Paintbrush, Cog, Droplets, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
            summary: 'Electric motors and optimized combustion systems make vehicles substantially more efficient than standard internal combustion engines (ICEs). All powertrain components calibrated for maximum kilometer yield.',
            isExpanded: false
        },
        {
            id: 'innovation',
            title: 'Innovative Technology',
            bengali: 'উন্নত ডায়াগনস্টিক ও আধুনিক প্রযুক্তি',
            icon: Cpu,
            iconBg: 'bg-slate-200 text-slate-800',
            summary: 'A technological innovation is a new or improved product or process whose technological characteristics are significantly different from before. Bismillah Automobile uses cutting-edge computerized ECU scanners, dust-free heated paint booths, and laser chassis bench pullers to improve performance and bring safety, comfort, and efficiency.',
            isExpanded: true
        },
        {
            id: 'dashboard',
            title: 'Digital Dashboard & ECU',
            bengali: 'ডিজিটাল ড্যাশবোর্ড ও ইসিইউ ট্র্যাকিং',
            icon: Gauge,
            iconBg: 'bg-amber-500 text-white',
            summary: 'Precision CAN-bus error clearing, sensor calibration, ABS brake safety diagnostics, and live engine compression telemetry for seamless dashboard health monitoring.',
            isExpanded: false
        }
    ];

    const [activeFeature, setActiveFeature] = useState('innovation');

    const workshopPillars = [
        {
            id: 'dent',
            name: 'Dent & Chassis',
            bengali: 'ডেনটিং ও বডি ফ্রেম',
            icon: Hammer,
            desc: 'Hydraulic chassis bench alignment, sheet metal panel beating, and laser-guided factory tolerance restoration.'
        },
        {
            id: 'paint',
            name: 'Oven Bake Paint',
            bengali: 'পেইন্টিং ও বেক ওভেন স্প্রে',
            icon: Paintbrush,
            desc: 'Temperature-controlled sealed oven chamber with computerized OEM spectrometry color matching and 2K polyurethane gloss.'
        },
        {
            id: 'engine',
            name: 'Engine Overhaul',
            bengali: 'ইঞ্জিন মেরামত ও ডায়াগনস্টিকস',
            icon: Cpu,
            desc: 'OBD-II live ECU scanning, timing chain replacement, head gasket machining, and complete block rebuilding.'
        },
        {
            id: 'gearbox',
            name: 'Gearbox & ATF',
            bengali: 'গিয়ারবক্স ও ট্রান্সমিশন ফ্ল্যাশ',
            icon: Cog,
            desc: 'CVT and automatic transmission fluid dialysis, torque converter servicing, and electronic valve body tuning.'
        },
        {
            id: 'wash',
            name: 'Hydraulic Wash',
            bengali: 'কার ওয়াশ ও ফোম ক্লিনিং',
            icon: Droplets,
            desc: 'Under-chassis ramp mud blast, pH-neutral high foam wash, and deep interior steam extraction.'
        }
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
        <section id="workshop" className="py-24 bg-white text-slate-900 border-b border-slate-100 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
                <div className="space-y-12">
                    <div className="text-center max-w-4xl mx-auto space-y-3">
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-slate-950 leading-tight">
                            Auto Drive Car Has Best Solution For Modern World
                        </h2>
                        <p className="text-slate-500 text-sm sm:text-base font-normal max-w-2xl mx-auto">
                            Engineered automotive solutions at Porabari Bazar, Gazipur. From computerized powertrain recalibration to master body restoration.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-7 space-y-5 text-left">
                            {featureSolutions.map((item) => {
                                const Icon = item.icon;
                                const isCurrent = activeFeature === item.id;

                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => setActiveFeature(item.id)}
                                        className={`transition-all duration-300 rounded-3xl cursor-pointer ${
                                            isCurrent
                                                ? 'bg-slate-50 border border-slate-200/90 p-7 shadow-lg'
                                                : 'p-4 hover:bg-slate-50/80 rounded-2xl border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center shadow-xs ${item.iconBg}`}>
                                                <Icon className="w-5 h-5" />
                                            </div>

                                            <div className="space-y-2 flex-1">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
                                                        {item.title}
                                                    </h3>
                                                    <span className="text-[11px] font-bold text-slate-400 font-serif">
                                                        {item.bengali}
                                                    </span>
                                                </div>

                                                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-light">
                                                    {item.summary}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="lg:col-span-5 flex justify-center items-center relative">
                            <div className="relative w-80 sm:w-96 aspect-square flex items-center justify-center">
                                <div className="absolute inset-0 rounded-full border border-slate-200/60" />
                                <div className="absolute inset-6 rounded-full border border-slate-200/40" />
                                <div className="absolute inset-12 rounded-full bg-slate-50/80 shadow-inner" />

                                <div className="relative z-10 w-64 h-80 rounded-[3rem] bg-gradient-to-b from-white via-slate-50 to-slate-100 border border-slate-200 shadow-2xl overflow-hidden flex flex-col items-center justify-between p-6">
                                    <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400">
                                        <span className="flex items-center gap-1.5 font-bold text-slate-700">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            Live Diagnostic
                                        </span>
                                        <span className="text-primary font-bold">100% OBD-II</span>
                                    </div>

                                    <div className="my-auto relative flex flex-col items-center">
                                        <div className="w-28 h-44 rounded-2xl bg-slate-900 border-2 border-slate-700 shadow-xl flex flex-col items-center justify-between p-3 relative overflow-hidden">
                                            <div className="w-12 h-1 bg-slate-700 rounded-full" />
                                            <div className="space-y-1 text-center w-full">
                                                <div className="text-[9px] font-mono text-cyan-400 font-bold">ECU CALIBRATE</div>
                                                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                    <div className="w-4/5 h-full bg-cyan-400 rounded-full animate-pulse" />
                                                </div>
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary">
                                                <Zap className="w-4 h-4 fill-primary" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="w-full text-center">
                                        <div className="text-xs font-black text-slate-900 uppercase tracking-tight">
                                            Bismillah Workshop Center
                                        </div>
                                        <div className="text-[10px] text-slate-500">Porabari Bazar, Gazipur</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-12 border-t border-slate-100">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                        <div>
                            <span className="text-xs uppercase font-mono tracking-widest text-primary font-bold block">
                                Complete 5-Pillar Care
                            </span>
                            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-950">
                                Dedicated Workshop Divisions
                            </h3>
                        </div>
                        <Button
                            onClick={() => handleSelectService('General Inspection')}
                            className="rounded-full px-6 h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md shadow-primary/20"
                        >
                            <span>Book Any Division</span>
                            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {workshopPillars.map((pillar) => {
                            const Icon = pillar.icon;
                            return (
                                <div
                                    key={pillar.id}
                                    onClick={() => handleSelectService(pillar.name)}
                                    className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-primary/50 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between text-left group"
                                >
                                    <div className="space-y-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-primary/10 text-slate-800 group-hover:text-primary transition-colors flex items-center justify-center">
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-extrabold text-slate-950 group-hover:text-primary transition-colors">
                                                {pillar.name}
                                            </h4>
                                            <span className="text-[10px] text-slate-400 font-serif block">
                                                {pillar.bengali}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 font-light leading-relaxed">
                                            {pillar.desc}
                                        </p>
                                    </div>

                                    <div className="pt-4 flex items-center justify-between text-[11px] font-bold text-primary">
                                        <span>Request Service</span>
                                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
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