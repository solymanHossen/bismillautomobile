import { useState } from 'react';
import { ChevronDown, MapPin, Phone, Mail, Clock, Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ReviewsFaqLocation() {
    const reviews = [
        {
            name: 'Michal Anotian',
            role: 'Toyota Premio Owner, Gazipur',
            carImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment: 'I knew what I wanted and that I wanted it right for daily business. In my experience, the automobiles at our bazaars are not in good shape in the world, but Bismillah restored my car into showroom condition.'
        },
        {
            name: 'Monakas Hall',
            role: 'Corporate Logistics Lead, Tongi',
            carImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment: 'Purchasing and booking fleet from Sky Net was a delightful experience. Everything went without a hitch. I was always aware of the cars condition and the next course of events. Superior with correspondence.'
        },
        {
            name: 'David Morris',
            role: 'Managing Director, Horizon Textiles',
            carImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment: 'On Auto Drive, I select a vehicle based on my own personal preferences. As I needed to adapt to the highway times, I decided to switch hybrid despite busy schedules. Punctual, safe, and impeccably maintained.'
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
        <section id="reviews" className="py-24 bg-white text-slate-900 border-b border-slate-100 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-slate-950">
                        What Are Opinions Auto Drive Clients?
                    </h2>
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                        Verified feedback from vehicle owners and corporate transport managers across Gazipur and Bangladesh.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-left">
                    {reviews.map((rev, i) => (
                        <div
                            key={i}
                            className="rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col justify-between"
                        >
                            <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                                <img
                                    src={rev.carImage}
                                    alt={rev.name}
                                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                                />
                            </div>

                            <div className="p-6 sm:p-7 space-y-3.5 flex-1 flex flex-col justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-base font-black text-slate-950">{rev.name}</h3>
                                        <div className="flex items-center gap-0.5 text-primary">
                                            {[...Array(rev.rating)].map((_, s) => (
                                                <Star key={s} className="w-3.5 h-3.5 fill-primary text-primary" />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-xs text-slate-400 font-medium">{rev.role}</div>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light italic pt-1">
                                        "{rev.comment}"
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-center gap-3 mb-24">
                    <button className="w-10 h-10 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors cursor-pointer shadow-xs">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button className="w-14 h-10 rounded-full bg-primary hover:bg-primary/90 flex items-center justify-center text-primary-foreground transition-colors cursor-pointer shadow-md shadow-primary/30">
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>

                <div id="faq" className="max-w-4xl mx-auto space-y-6 text-left mb-20">
                    <div className="text-center space-y-2 mb-8">
                        <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-950">
                            Frequently Asked Questions
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500">
                            Common questions about our mechanical standards, genuine spare parts, and rental terms.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {faqs.map((item, idx) => {
                            const isOpen = openIdx === idx;
                            return (
                                <div
                                    key={idx}
                                    className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden shadow-xs"
                                >
                                    <button
                                        onClick={() => setOpenIdx(isOpen ? null : idx)}
                                        className="w-full p-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 hover:text-primary transition-colors cursor-pointer"
                                    >
                                        <span>{item.q}</span>
                                        <ChevronDown
                                            className={`w-4 h-4 text-slate-400 transition-transform ${
                                                isOpen ? 'rotate-180 text-primary' : ''
                                            }`}
                                        />
                                    </button>

                                    {isOpen && (
                                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 border-t border-slate-200/60 leading-relaxed font-light">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div id="contact" className="rounded-3xl bg-slate-50 border border-slate-200/90 p-8 sm:p-12 text-left">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase font-mono">
                                <MapPin className="w-4 h-4" />
                                <span>Facility Location</span>
                            </div>
                            <h4 className="text-base font-black text-slate-950">Porabari Bazar</h4>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Gazipur, Dhaka Division, Bangladesh. Accessible directly from Dhaka-Mymensingh Highway.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase font-mono">
                                <Phone className="w-4 h-4" />
                                <span>Direct Hotlines</span>
                            </div>
                            <div className="space-y-1">
                                <a
                                    href="tel:+8801723955460"
                                    className="text-xs font-mono font-bold text-slate-900 hover:text-primary block"
                                >
                                    +880 1723-955460 (Workshop)
                                </a>
                                <a
                                    href="tel:+8801946949100"
                                    className="text-xs font-mono font-bold text-slate-900 hover:text-primary block"
                                >
                                    +880 1946-949100 (Rental)
                                </a>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase font-mono">
                                <Mail className="w-4 h-4" />
                                <span>Official Inquiries</span>
                            </div>
                            <div className="space-y-1">
                                <a
                                    href="mailto:bismillahautomobileandservicing@gmail.com"
                                    className="text-xs text-slate-600 hover:text-primary block break-all font-mono"
                                >
                                    bismillahautomobileandservicing@gmail.com
                                </a>
                                <a
                                    href="mailto:sky.net.rent.a.car1@gmail.com"
                                    className="text-xs text-slate-600 hover:text-primary block break-all font-mono"
                                >
                                    sky.net.rent.a.car1@gmail.com
                                </a>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase font-mono">
                                <Clock className="w-4 h-4" />
                                <span>Operation Hours</span>
                            </div>
                            <h4 className="text-xs font-bold text-slate-900">Saturday – Friday</h4>
                            <p className="text-xs text-slate-600">
                                8:00 AM – 9:00 PM Daily. Emergency road breakdown & highway rental hotline available 24/7.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}