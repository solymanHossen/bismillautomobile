import { Users, Luggage, Snowflake, ArrowRight, Phone } from 'lucide-react';

interface FleetRentalProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function FleetRental({ onSelectBookingMode }: FleetRentalProps) {
    const fleet = [
        {
            id: 'private',
            category: 'Private Car',
            models: 'Toyota Allion, Premio, Corolla Axio',
            passengers: '4 Passengers + Chauffeur',
            luggage: '2-3 Luggage Bags',
            desc: 'Comfortable air-conditioned executive sedans for daily commutes, business visits, and Dhaka city appointments.',
            ideal: 'City travel, doctor visits & airport drops'
        },
        {
            id: 'noah',
            category: 'Noah Microbus',
            models: 'Toyota Noah, Voxy Deluxe 7-8 Seater',
            passengers: '7 to 8 Passengers + Chauffeur',
            luggage: '4-5 Luggage Bags',
            desc: 'Spacious multi-purpose vehicle with dual central cooling and captain reclining seats. Perfect for families.',
            ideal: 'Family vacations, airport pickups & tours'
        },
        {
            id: 'hiace',
            category: 'HiAce Van',
            models: 'Toyota HiAce Super GL / Commuter',
            passengers: '11 to 14 Passengers + Chauffeur',
            luggage: 'Large Boot Cargo Capacity',
            desc: 'High-capacity, heavy-duty van built for corporate groups, factory delegations, and wedding travel.',
            ideal: 'Corporate shuttles, factory guests & group travel'
        }
    ];

    const handleSelect = (category: string) => {
        onSelectBookingMode('rental', category);
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="fleet" className="py-24 bg-[#090B0E] text-white border-b border-white/10">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-amber-400 font-semibold">
                        Sky Net Rent A Car
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        3 Rental Fleet Categories
                    </h2>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Chauffeur-driven vehicles maintained in-house at Bismillah Automobile for zero breakdown risk.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                    {fleet.map((item) => (
                        <div
                            key={item.id}
                            className="rounded-2xl bg-white/[0.02] border border-white/10 p-8 flex flex-col justify-between hover:border-amber-400/30 transition-all space-y-6"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-mono text-amber-400 uppercase tracking-wider font-semibold">
                                        {item.category}
                                    </span>
                                    <span className="text-[11px] text-slate-500 font-light">Gazipur Dispatch</span>
                                </div>
                                <h3 className="text-xl font-bold text-white tracking-tight">
                                    {item.models}
                                </h3>
                                <p className="text-xs text-slate-300 leading-relaxed font-light">
                                    {item.desc}
                                </p>

                                <div className="pt-2 space-y-2 text-xs text-slate-400 border-t border-white/5">
                                    <div className="flex items-center gap-2">
                                        <Users className="w-3.5 h-3.5 text-amber-400" />
                                        <span>{item.passengers}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Luggage className="w-3.5 h-3.5 text-amber-400" />
                                        <span>{item.luggage}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Snowflake className="w-3.5 h-3.5 text-amber-400" />
                                        <span>Full Dual Air Conditioning</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-white/10 space-y-3">
                                <button
                                    onClick={() => handleSelect(item.category)}
                                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <span>Rent {item.category}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                                <div className="text-center text-[11px] text-slate-500">
                                    Call 24/7:{' '}
                                    <a href="tel:+8801946949100" className="text-amber-400 font-mono hover:underline">
                                        01946-949100
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
