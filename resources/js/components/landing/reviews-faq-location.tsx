import { useState } from 'react';
import { ChevronDown, MapPin, Phone, Mail, Clock } from 'lucide-react';

export function ReviewsFaqLocation() {
    const faqs = [
        {
            q: 'What vehicle makes do you repair at Bismillah Automobile?',
            a: 'All Japanese and international makes including Toyota (Allion, Premio, Axio, Noah, HiAce, Prado), Honda, Nissan, Mitsubishi, Hyundai, and Kia.'
        },
        {
            q: 'How do you guarantee color accuracy in paint jobs?',
            a: 'We use computerized shade formula matching based on vehicle OEM paint codes and bake the finish inside a sealed, heated oven spray booth.'
        },
        {
            q: 'Can I rent a car for outstation tours across Bangladesh?',
            a: 'Yes, Sky Net Rent A Car provides Private Cars, Noah microbuses, and HiAce vans with experienced highway chauffeurs to any district in Bangladesh.'
        },
        {
            q: 'Where is your workshop located and what are your operating hours?',
            a: 'Located directly at Porabari Bazar, Gazipur, Bangladesh. Open Saturday through Friday from 8:00 AM to 9:00 PM.'
        }
    ];

    const [openIdx, setOpenIdx] = useState<number | null>(0);

    return (
        <section id="faq" className="py-24 bg-[#FAFAFA] text-slate-900 border-b border-slate-200">
            <div className="max-w-5xl mx-auto px-6">
                <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-600 font-semibold">
                        Questions & Facility
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                        Frequently Asked Questions
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        Clear details about our technical capabilities and rental terms.
                    </p>
                </div>

                <div className="space-y-3 text-left mb-20 max-w-3xl mx-auto">
                    {faqs.map((item, idx) => {
                        const isOpen = openIdx === idx;
                        return (
                            <div
                                key={idx}
                                className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                            >
                                <button
                                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                                    className="w-full p-5 text-left flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-900 hover:text-rose-600 transition-colors cursor-pointer"
                                >
                                    <span>{item.q}</span>
                                    <ChevronDown
                                        className={`w-4 h-4 text-slate-400 transition-transform ${
                                            isOpen ? 'rotate-180 text-rose-600' : ''
                                        }`}
                                    />
                                </button>
                                {isOpen && (
                                    <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed font-light border-t border-slate-100 pt-3">
                                        {item.a}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div id="contact" className="rounded-3xl bg-[#090B0E] text-white p-8 sm:p-12 text-left">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div className="space-y-4">
                            <span className="text-xs font-mono uppercase tracking-wider text-rose-500 font-semibold block">
                                Direct Hub Information
                            </span>
                            <h3 className="text-2xl font-bold text-white tracking-tight">
                                Porabari Bazar Facility
                            </h3>
                            <p className="text-xs text-slate-300 leading-relaxed font-light">
                                Located on the primary Dhaka-Mymensingh corridor in Gazipur with secure parking and multi-bay servicing facilities.
                            </p>
                            <div className="space-y-2 text-xs text-slate-300 pt-2">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                    <span>Porabari Bazar, Gazipur, Bangladesh</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                                    <span>Saturday – Friday: 8:00 AM – 9:00 PM</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 font-mono text-xs">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                                <span className="text-slate-400 text-[11px] block">Workshop Helpline</span>
                                <a href="tel:+8801723955460" className="text-rose-400 text-sm font-bold hover:underline block">
                                    +880 1723-955460
                                </a>
                            </div>

                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
                                <span className="text-slate-400 text-[11px] block">Sky Net Rental Dispatch</span>
                                <a href="tel:+8801946949100" className="text-amber-400 text-sm font-bold hover:underline block">
                                    +880 1946-949100
                                </a>
                            </div>

                            <div className="text-[11px] text-slate-400 pt-1 font-sans">
                                Emails: <a href="mailto:bismillahautomobileandservicing@gmail.com" className="text-slate-300 hover:underline">bismillahautomobileandservicing@gmail.com</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
