import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Luggage, Snowflake, Users } from 'lucide-react';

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
            suitable: 'Business appointments, airport transfer & city travel',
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
            suitable: 'Family tours, wedding parties & inter-district trips',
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
            suitable: 'Industrial factory shuttles & large tour groups',
        },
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
        <section id="fleet" className="border-b border-slate-100 bg-slate-50/70 py-24 font-sans text-slate-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
                    <span className="text-secondary font-mono text-xs font-bold tracking-widest uppercase">Sky Net Rent A Car</span>
                    <h2 className="text-3xl font-black tracking-tight text-slate-950 uppercase sm:text-4xl md:text-5xl">3 Rental Fleet Categories</h2>
                    <p className="text-sm leading-relaxed text-slate-500 sm:text-base">
                        Chauffeur-driven vehicles inspected in-house at Bismillah Automobile before departure for absolute highway peace of mind.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 text-left md:grid-cols-3">
                    {fleet.map((item) => (
                        <Card
                            key={item.id}
                            className="flex flex-col justify-between overflow-hidden rounded-3xl border-slate-200/90 bg-white shadow-xs transition-all hover:shadow-xl"
                        >
                            <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                                <img
                                    src={item.image}
                                    alt={item.category}
                                    className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                                />
                            </div>

                            <CardHeader className="space-y-2 pb-3">
                                <div className="flex items-center justify-between">
                                    <Badge className="bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20 text-[11px] font-bold">
                                        {item.category}
                                    </Badge>
                                    <span className="font-mono text-[11px] font-medium text-slate-400">Porabari Dispatch</span>
                                </div>
                                <div>
                                    <CardTitle className="text-xl font-black text-slate-950">{item.models}</CardTitle>
                                    <CardDescription className="text-secondary pt-0.5 font-serif text-xs">{item.bengali}</CardDescription>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                <p className="text-xs leading-relaxed font-light text-slate-600 sm:text-sm">{item.desc}</p>

                                <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-xs text-slate-700">
                                    <div className="flex items-center gap-2">
                                        <Users className="text-secondary h-4 w-4 shrink-0" />
                                        <span>{item.passengers}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Luggage className="text-secondary h-4 w-4 shrink-0" />
                                        <span>{item.luggage}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Snowflake className="text-secondary h-4 w-4 shrink-0" />
                                        <span>Climate-Controlled Ice-Cold Dual AC</span>
                                    </div>
                                </div>

                                <div className="text-xs text-slate-500">
                                    <strong className="text-slate-800">Ideal For:</strong> {item.suitable}
                                </div>
                            </CardContent>

                            <CardFooter className="flex flex-col space-y-2 border-t border-slate-100 pt-4">
                                <Button
                                    onClick={() => handleSelect(item.category)}
                                    className="bg-secondary hover:bg-secondary/90 text-secondary-foreground h-11 w-full cursor-pointer rounded-full font-bold shadow-sm"
                                >
                                    <span>Rent {item.category}</span>
                                    <ArrowRight className="ml-1.5 h-4 w-4" />
                                </Button>
                                <div className="pt-1 text-center text-xs text-slate-500">
                                    Direct Hotline:{' '}
                                    <a href="tel:+8801946949100" className="hover:text-secondary font-mono font-bold text-slate-900">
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
