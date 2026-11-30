import { Users, Luggage, Snowflake, ArrowRight, Car } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface FleetRentalProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function FleetRental({ onSelectBookingMode }: FleetRentalProps) {
    const fleet = [
        {
            id: 'private',
            category: 'Private Car',
            bengali: 'প্রাইভেট কার (এক্সিও, প্রিমিও, এলিয়ন)',
            models: 'Toyota Allion, Premio, Corolla Axio',
            passengers: '4 Passengers + Chauffeur',
            luggage: '2-3 Luggage Suitcases',
            image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80',
            desc: 'Executive air-conditioned sedans with plush interiors for city commuting, corporate delegations, and airport drops.',
            suitable: 'Business appointments, airport transfer & city travel'
        },
        {
            id: 'noah',
            category: 'Noah Microbus',
            bengali: 'নোহা মাইক্রোবাস (৭-৮ সিটার ফ্যামিলি কার)',
            models: 'Toyota Noah, Voxy Deluxe 7-8 Seater',
            passengers: '7 to 8 Passengers + Chauffeur',
            luggage: '4-5 Large Suitcases',
            image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80',
            desc: 'Spacious multi-purpose microbus with dual central AC and captain reclining seats. The gold standard for family vacations.',
            suitable: 'Family tours, wedding parties & inter-district trips'
        },
        {
            id: 'hiace',
            category: 'HiAce Van',
            bengali: 'হাইস মাইক্রোবাস (১১-১৪ সিটার কর্পোরেট ভ্যান)',
            models: 'Toyota HiAce Super GL / Commuter',
            passengers: '11 to 14 Passengers + Chauffeur',
            luggage: 'High-Capacity Cargo Volume',
            image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80',
            desc: 'Heavy-duty commercial commuter van built for factory groups, corporate employee shuttles, and long-distance tours.',
            suitable: 'Industrial factory shuttles & large tour groups'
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
        <section id="fleet" className="py-24 bg-slate-50/70 text-slate-900 border-b border-slate-100 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-secondary font-bold">
                        Sky Net Rent A Car
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-950 uppercase tracking-tight">
                        3 Rental Fleet Categories
                    </h2>
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                        Chauffeur-driven vehicles inspected in-house at Bismillah Automobile before departure for absolute highway peace of mind.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                    {fleet.map((item) => (
                        <Card key={item.id} className="border-slate-200/90 bg-white rounded-3xl shadow-xs hover:shadow-xl transition-all flex flex-col justify-between overflow-hidden">
                            <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                                <img
                                    src={item.image}
                                    alt={item.category}
                                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                                />
                            </div>

                            <CardHeader className="space-y-2 pb-3">
                                <div className="flex items-center justify-between">
                                    <Badge className="bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20 font-bold text-[11px]">
                                        {item.category}
                                    </Badge>
                                    <span className="text-[11px] font-mono text-slate-400 font-medium">Porabari Dispatch</span>
                                </div>
                                <div>
                                    <CardTitle className="text-xl font-black text-slate-950">
                                        {item.models}
                                    </CardTitle>
                                    <CardDescription className="text-xs text-secondary font-serif pt-0.5">
                                        {item.bengali}
                                    </CardDescription>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light">
                                    {item.desc}
                                </p>

                                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs text-slate-700">
                                    <div className="flex items-center gap-2">
                                        <Users className="w-4 h-4 text-secondary shrink-0" />
                                        <span>{item.passengers}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Luggage className="w-4 h-4 text-secondary shrink-0" />
                                        <span>{item.luggage}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Snowflake className="w-4 h-4 text-secondary shrink-0" />
                                        <span>Climate-Controlled Ice-Cold Dual AC</span>
                                    </div>
                                </div>

                                <div className="text-xs text-slate-500">
                                    <strong className="text-slate-800">Ideal For:</strong> {item.suitable}
                                </div>
                            </CardContent>

                            <CardFooter className="pt-4 border-t border-slate-100 flex flex-col space-y-2">
                                <Button
                                    onClick={() => handleSelect(item.category)}
                                    className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold h-11 rounded-full shadow-sm cursor-pointer"
                                >
                                    <span>Rent {item.category}</span>
                                    <ArrowRight className="w-4 h-4 ml-1.5" />
                                </Button>
                                <div className="text-center text-xs text-slate-500 pt-1">
                                    Direct Hotline:{' '}
                                    <a href="tel:+8801946949100" className="font-mono font-bold text-slate-900 hover:text-secondary">
                                        01946-949100
                                    </a>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}