import { useState } from 'react';
import { ChevronDown, MapPin, Phone, Mail, Clock, Star, ExternalLink } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function ReviewsFaqLocation() {
    const reviews = [
        {
            name: 'Engr. Tariqul Islam',
            role: 'Managing Director, Gazipur Horizon Garments',
            service: 'Corporate HiAce Fleet & Vehicle Servicing',
            comment: 'We rely on Bismillah Automobile and Sky Net for both our factory executive shuttles and personal vehicles. The workshop is remarkably clean, quotes are honest, and drivers are always punctual.'
        },
        {
            name: 'Dr. Sabrina Nasrin',
            role: 'Gazipur Sadar Hospital',
            service: 'Toyota Premio Oven Bake Paint & Denting',
            comment: 'Following a collision on the Dhaka-Mymensingh road, my car door and fender were badly crumpled. Md. Arif Billah and his technicians restored the body symmetry and matched the pearl white paint flawlessly.'
        },
        {
            name: 'Khandaker Rafiqul Alam',
            role: 'Gazipur Chowrasta Resident',
            service: 'Noah 7-Seater Family Tour to Sylhet',
            comment: 'Rented a Toyota Noah from Sky Net for a 4-day tour with my elderly parents. The vehicle was freshly sanitized, AC was ice-cold, and the driver navigated highway curves with utmost caution.'
        }
    ];

    const faqs = [
        {
            q: 'What vehicle makes do you repair at Bismillah Automobile?',
            a: 'All Japanese and international passenger cars, microbuses, and commercial vans including Toyota (Allion, Premio, Axio, Noah, HiAce, Prado), Honda, Nissan, Mitsubishi, Hyundai, and Kia.'
        },
        {
            q: 'How do you guarantee color accuracy in paint restoration?',
            a: 'We use computerized shade formula matching based on vehicle OEM paint codes and cure the finish inside our sealed, heated oven spray booth with multi-layer polyurethane clear-coats.'
        },
        {
            q: 'Can I rent a car for outstation tours across Bangladesh?',
            a: 'Yes, Sky Net Rent A Car provides Private Cars, Noah microbuses, and HiAce vans with experienced highway chauffeurs to any district across Bangladesh including Sylhet, Chittagong, and Cox’s Bazar.'
        },
        {
            q: 'Where is your facility located and what are your operating hours?',
            a: 'Located directly at Porabari Bazar, Gazipur, Bangladesh (Dhaka-Mymensingh Highway). Open Saturday through Friday from 8:00 AM to 9:00 PM with 24/7 hotline support.'
        }
    ];

    const [openIdx, setOpenIdx] = useState<number | null>(0);

    return (
        <section id="faq" className="py-24 bg-white text-slate-900 border-b border-slate-200/80">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
                    <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-700 font-semibold px-3 py-1">
                        Verified Feedback
                    </Badge>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 tracking-tight">
                        Client Stories & FAQs
                    </h2>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Read real experiences from local executives and learn more about our facility.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20 text-left">
                    {reviews.map((rev, i) => (
                        <Card key={i} className="border-slate-200 bg-slate-50/60 shadow-xs flex flex-col justify-between p-6 space-y-4">
                            <div className="space-y-3">
                                <div className="flex items-center gap-1 text-amber-500">
                                    {[...Array(5)].map((_, s) => (
                                        <Star key={s} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                    ))}
                                </div>
                                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal italic">
                                    "{rev.comment}"
                                </p>
                            </div>

                            <div className="pt-3 border-t border-slate-200">
                                <div className="text-sm font-bold text-slate-950">{rev.name}</div>
                                <div className="text-xs text-slate-500">{rev.role}</div>
                                <div className="text-[11px] font-semibold text-rose-600 mt-1">{rev.service}</div>
                            </div>
                        </Card>
                    ))}
                </div>

                <div className="space-y-3 text-left mb-20 max-w-3xl mx-auto">
                    <h3 className="text-xl font-bold text-slate-950 mb-4 text-center">
                        Frequently Asked Questions
                    </h3>
                    {faqs.map((item, idx) => {
                        const isOpen = openIdx === idx;
                        return (
                            <Card
                                key={idx}
                                className="border-slate-200 bg-white overflow-hidden shadow-xs"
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
                                    <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                                        {item.a}
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>

                <Card id="contact" className="border-slate-200 bg-slate-50/80 shadow-md text-left overflow-hidden">
                    <div className="p-8 sm:p-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div className="space-y-4">
                            <Badge className="bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 font-semibold">
                                Gazipur Hub Location
                            </Badge>
                            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                                Porabari Bazar Facility
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                Centrally situated along the primary Dhaka-Mymensingh highway corridor with extensive parking and multi-bay workshop capacity.
                            </p>
                            <div className="space-y-2 text-xs text-slate-700 font-medium pt-1">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                                    <span>Porabari Bazar, Gazipur, Bangladesh</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                                    <span>Saturday – Friday: 8:00 AM – 9:00 PM</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 font-mono text-xs">
                            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
                                <span className="text-slate-500 text-[11px] block font-sans">Workshop Helpline (Porabari)</span>
                                <a href="tel:+8801723955460" className="text-rose-600 text-sm font-bold hover:underline block">
                                    +880 1723-955460
                                </a>
                            </div>

                            <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-1">
                                <span className="text-slate-500 text-[11px] block font-sans">Sky Net Rental Dispatch</span>
                                <a href="tel:+8801946949100" className="text-amber-700 text-sm font-bold hover:underline block">
                                    +880 1946-949100
                                </a>
                            </div>

                            <div className="text-[11px] text-slate-500 pt-1 font-sans space-y-1">
                                <div>Email: <a href="mailto:bismillahautomobileandservicing@gmail.com" className="text-slate-700 hover:underline">bismillahautomobileandservicing@gmail.com</a></div>
                                <div>Rental: <a href="mailto:sky.net.rent.a.car1@gmail.com" className="text-slate-700 hover:underline">sky.net.rent.a.car1@gmail.com</a></div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </section>
    );
}
