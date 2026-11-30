import { Wrench, Phone, Car, CheckCircle2, Shield, Sparkles, MapPin, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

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
        <section id="hero" className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-slate-950 text-white font-sans">
            {/* Cinematic Background with Crimson & Amber Automotive Accents matching the Visiting Card */}
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=2400&q=95"
                    alt="Bismillah Automobile & Servicing Center"
                    className="w-full h-full object-cover object-center scale-100"
                />
                {/* Sleek crimson & carbon gradient overlays from the business card identity */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-950/70" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/40 to-slate-950/80" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-20 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            </div>

            <div className="relative z-10 pt-32 sm:pt-36" />

            {/* Central High-Impact Content */}
            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-center my-auto space-y-6">
                {/* Visiting Card Authentic Bengali Header Badge */}
                <div className="inline-flex items-center gap-2">
                    <div className="rounded-full bg-gradient-to-r from-red-600/30 via-slate-900/80 to-amber-500/30 p-[1px] shadow-2xl backdrop-blur-xl">
                        <div className="px-5 py-2 rounded-full bg-slate-950/80 flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
                            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-red-500 to-amber-400 animate-pulse" />
                            <span className="font-serif text-amber-400 font-bold">বিস্মিল্লাহ্ অটোমোবাইল</span>
                            <span className="text-white/40">•</span>
                            <span className="text-slate-300">পোড়াবাড়ী বাজার, গাজীপুর</span>
                        </div>
                    </div>
                </div>

                {/* Grand Bilingual Authority Headline */}
                <div className="space-y-3">
                    <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white leading-[0.96] drop-shadow-2xl">
                        Bismillah Automobile <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-400">
                            & Servicing Center
                        </span>
                    </h1>

                    <div className="text-xl sm:text-3xl font-bold font-serif text-amber-300/95 tracking-wide drop-shadow-md">
                        বিস্মিল্লাহ্ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার
                    </div>

                    <p className="text-sm sm:text-base md:text-lg text-slate-200 font-light max-w-3xl mx-auto leading-relaxed drop-shadow-md pt-1">
                        গাজীপুরের নির্ভরযোগ্য ভেহিক্যাল হসপিটাল ও স্কাই নেট রেন্ট এ কার সার্ভিস। সার্বিক তত্ত্বাবধানে <strong className="text-white font-semibold">মোঃ আরিফ বিল্লাহ</strong> ও <strong className="text-white font-semibold">মোঃ ফয়সাল আহম্মেদ</strong>।
                    </p>
                </div>

                {/* 5 Core Services Strip directly from the business card */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-bold">
                    {['Dent', 'Paint', 'Engine', 'Gearbox', 'Car Wash'].map((service, idx) => (
                        <div
                            key={service}
                            onClick={() => {
                                onSelectBookingMode('workshop', service);
                                scrollTo('workshop');
                            }}
                            className="px-4 py-2 rounded-full bg-white/10 hover:bg-gradient-to-r hover:from-red-600 hover:to-amber-600 border border-white/15 backdrop-blur-md text-white transition-all cursor-pointer shadow-lg hover:scale-105 flex items-center gap-1.5"
                        >
                            <span className="text-amber-400">●</span>
                            <span>{service}</span>
                        </div>
                    ))}
                </div>

                {/* Action CTA Buttons */}
                <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                    <Button
                        size="lg"
                        onClick={() => {
                            onSelectBookingMode('workshop');
                            scrollTo('booking');
                        }}
                        className="rounded-full px-8 h-13 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-black text-xs uppercase tracking-widest shadow-2xl shadow-red-600/40 cursor-pointer border border-red-500/30 transition-all hover:scale-105"
                    >
                        <Wrench className="w-4 h-4 mr-2" />
                        <span>Book Workshop Service</span>
                        <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>

                    <Button
                        size="lg"
                        variant="outline"
                        asChild
                        className="rounded-full px-8 h-13 bg-slate-900/80 hover:bg-slate-800 text-white border-white/25 backdrop-blur-xl font-bold text-xs uppercase tracking-widest cursor-pointer shadow-2xl transition-all hover:scale-105"
                    >
                        <a href="tel:+8801723955460" className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-amber-400" />
                            <span>Hotline: 01723-955460</span>
                        </a>
                    </Button>
                </div>
            </div>

            {/* Bottom Floating Feature Showcases from the Card */}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pb-10 w-full">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    {/* Left Showcase: The 3 Hexagons from the Visiting Card */}
                    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-2xl border border-white/20 p-4 flex items-center gap-4 text-left shadow-2xl">
                        <div className="flex -space-x-3 shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 p-0.5 shadow-md">
                                <img
                                    src="https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=150&q=80"
                                    alt="Engine Workshop"
                                    className="w-full h-full object-cover rounded-[10px]"
                                />
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 p-0.5 shadow-md">
                                <img
                                    src="https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=150&q=80"
                                    alt="Dent & Paint"
                                    className="w-full h-full object-cover rounded-[10px]"
                                />
                            </div>
                        </div>
                        <div>
                            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                                5-Pillar Specialist Bay
                            </span>
                            <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">
                                Computerized Engine & Oven Paint
                            </h3>
                            <p className="text-[11px] text-slate-300 font-light mt-0.5">
                                Genuine parts, hydraulic wash & transmission overhaul.
                            </p>
                        </div>
                    </div>

                    {/* Center: Proprietor & Leadership from the Visiting Card */}
                    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-2xl border border-white/20 p-4 text-left shadow-2xl flex items-center justify-between">
                        <div>
                            <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-wider block">
                                Management & Supervision
                            </span>
                            <div className="text-xs sm:text-sm font-black text-white">
                                মোঃ আরিফ বিল্লাহ <span className="text-amber-400 font-normal">|</span> মোঃ ফয়সাল আহম্মেদ
                            </div>
                            <span className="text-[11px] text-slate-300 font-light">
                                CEO & Director • Bismillah Automobile
                            </span>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 shrink-0">
                            <Shield className="w-4 h-4" />
                        </div>
                    </div>

                    {/* Right: Hotline & Sky Net Rent A Car */}
                    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-2xl border border-white/20 p-4 text-left shadow-2xl flex items-center justify-between">
                        <div>
                            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                                24/7 Road & Fleet Hotline
                            </span>
                            <div className="text-xs sm:text-sm font-black text-white font-mono">
                                01723-955460 <span className="text-white/40">/</span> 01946-949100
                            </div>
                            <span className="text-[11px] text-slate-300 font-light">
                                Porabari Bazar, Gazipur (ঢাকা-ময়মনসিংহ হাইওয়ে)
                            </span>
                        </div>
                        <div className="flex -space-x-2">
                            <img
                                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
                                alt="Client"
                                className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover"
                            />
                            <img
                                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                                alt="Client"
                                className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Trusted Brands Strip */}
            <div id="brands" className="relative z-10 w-full bg-white text-slate-900 border-t border-slate-100 py-8 shadow-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
                    <p className="text-xs uppercase tracking-widest font-extrabold text-slate-600 font-sans">
                        Trusted For 400+ Vehicles Monthly in Gazipur:{' '}
                        <span className="text-red-600 font-black">All Japanese & Commercial Makes</span>
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 opacity-85">
                        <span className="text-sm sm:text-base font-black tracking-tight text-slate-900">
                            TOYOTA
                        </span>
                        <span className="text-sm sm:text-base font-black tracking-widest text-slate-900">
                            HONDA
                        </span>
                        <span className="text-sm sm:text-base font-black tracking-wide text-slate-900">
                            NISSAN
                        </span>
                        <span className="text-sm sm:text-base font-black tracking-tight text-slate-900">
                            MITSUBISHI
                        </span>
                        <span className="text-sm sm:text-base font-black tracking-wide text-slate-900">
                            HYUNDAI
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}