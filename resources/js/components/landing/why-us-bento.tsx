import { Wrench, ShieldCheck, Clock, MapPin } from 'lucide-react';

export function WhyUsBento() {
    const pillars = [
        {
            icon: Wrench,
            title: 'Master Technical Artisans',
            desc: 'Experienced mechanical and paint technicians equipped with computerized scanners and hydraulic chassis racks.'
        },
        {
            icon: ShieldCheck,
            title: 'In-House Fleet Maintenance',
            desc: 'Every Sky Net rental car is serviced, brake-tested, and air-conditioning inspected inside our own workshop.'
        },
        {
            icon: Clock,
            title: 'Punctual & Transparent',
            desc: 'Itemized estimates before any mechanical repair, and chauffeurs arriving 15 minutes before your scheduled departure.'
        },
        {
            icon: MapPin,
            title: 'Porabari Bazar Flagship',
            desc: 'Strategically located on the Dhaka-Mymensingh corridor with secure compound and direct executive supervision.'
        }
    ];

    return (
        <section id="why-us" className="py-24 bg-[#FAFAFA] text-slate-900 border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-600 font-semibold">
                        Reputation & Trust
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                        Why Choose Our Enterprise
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        Honest automotive care and reliable rental mobility under Md. Arif Billah and Md. Foysal Ahmed.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                    {pillars.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-slate-300 transition-all space-y-4 flex flex-col justify-between"
                            >
                                <div className="space-y-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-800">
                                        <Icon className="w-5 h-5 text-rose-600" />
                                    </div>
                                    <h3 className="text-base font-bold text-slate-950 tracking-tight">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-slate-600 leading-relaxed font-light">
                                        {item.desc}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
