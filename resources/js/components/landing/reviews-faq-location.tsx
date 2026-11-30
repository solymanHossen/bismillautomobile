import { ArrowLeft, ArrowRight, ChevronDown, Clock, Mail, MapPin, Phone, Star } from 'lucide-react';
import { useState } from 'react';

export function ReviewsFaqLocation() {
    const reviews = [
        {
            name: 'Michal Anotian',
            role: 'Toyota Premio Owner, Gazipur',
            carImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment:
                'I knew what I wanted and that I wanted it right for daily business. In my experience, the automobiles at our bazaars are not in good shape in the world, but Bismillah restored my car into showroom condition.',
        },
        {
            name: 'Monakas Hall',
            role: 'Corporate Logistics Lead, Tongi',
            carImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment:
                'Purchasing and booking fleet from Sky Net was a delightful experience. Everything went without a hitch. I was always aware of the cars condition and the next course of events. Superior with correspondence.',
        },
        {
            name: 'David Morris',
            role: 'Managing Director, Horizon Textiles',
            carImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment:
                'On Auto Drive, I select a vehicle based on my own personal preferences. As I needed to adapt to the highway times, I decided to switch hybrid despite busy schedules. Punctual, safe, and impeccably maintained.',
        },
    ];

    const faqs = [
        {
            q: 'What vehicle makes do you repair at Bismillah Automobile?',
            a: 'All Japanese and international passenger cars, microbuses, and commercial vans including Toyota (Allion, Premio, Axio, Noah, HiAce, Prado), Honda, Nissan, Mitsubishi, Hyundai, and Kia.',
        },
        {
            q: 'How do you guarantee color accuracy in paint restoration?',
            a: 'We use computerized shade formula matching based on vehicle OEM paint codes and cure the finish inside our sealed, heated oven spray booth with multi-layer polyurethane clear-coats.',
        },
        {
            q: 'Can I rent a car for outstation tours across Bangladesh?',
            a: 'Yes, Sky Net Rent A Car provides Private Cars, Noah microbuses, and HiAce vans with experienced highway chauffeurs to any district across Bangladesh including Sylhet, Chittagong, and Cox’s Bazar.',
        },
        {
            q: 'Where is your facility located and what are your operating hours?',
            a: 'Located directly at Porabari Bazar, Gazipur, Bangladesh (Dhaka-Mymensingh Highway). Open Saturday through Friday from 8:00 AM to 9:00 PM with 24/7 hotline support.',
        },
    ];

    const [openIdx, setOpenIdx] = useState<number | null>(0);

    return (
        <section id="reviews" className="border-b border-slate-100 bg-white py-24 font-sans text-slate-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="mx-auto mb-16 max-w-3xl space-y-3 text-center">
                    <h2 className="text-3xl font-black tracking-tight text-slate-950 uppercase sm:text-4xl md:text-5xl">
                        What Are Opinions Auto Drive Clients?
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-500 sm:text-base">
                        Verified feedback from vehicle owners and corporate transport managers across Gazipur and Bangladesh.
                    </p>
                </div>

                <div className="mb-8 grid grid-cols-1 gap-8 text-left md:grid-cols-3">
                    {reviews.map((rev, i) => (
                        <div
                            key={i}
                            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs transition-all hover:shadow-xl"
                        >
                            <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                                <img
                                    src={rev.carImage}
                                    alt={rev.name}
                                    className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                                />
                            </div>

                            <div className="flex flex-1 flex-col justify-between space-y-3.5 p-6 sm:p-7">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-base font-black text-slate-950">{rev.name}</h3>
                                        <div className="text-primary flex items-center gap-0.5">
                                            {[...Array(rev.rating)].map((_, s) => (
                                                <Star key={s} className="fill-primary text-primary h-3.5 w-3.5" />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-xs font-medium text-slate-400">{rev.role}</div>
                                    <p className="pt-1 text-xs leading-relaxed font-light text-slate-600 italic sm:text-sm">"{rev.comment}"</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mb-24 flex items-center justify-center gap-3">
                    <button className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-xs transition-colors hover:bg-slate-100">
                        <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/30 flex h-10 w-14 cursor-pointer items-center justify-center rounded-full shadow-md transition-colors">
                        <ArrowRight className="h-4 w-4" />
                    </button>
                </div>

                <div id="faq" className="mx-auto mb-20 max-w-4xl space-y-6 text-left">
                    <div className="mb-8 space-y-2 text-center">
                        <h3 className="text-2xl font-black tracking-tight text-slate-950 uppercase sm:text-3xl">Frequently Asked Questions</h3>
                        <p className="text-xs text-slate-500 sm:text-sm">
                            Common questions about our mechanical standards, genuine spare parts, and rental terms.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {faqs.map((item, idx) => {
                            const isOpen = openIdx === idx;
                            return (
                                <div key={idx} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 shadow-xs">
                                    <button
                                        onClick={() => setOpenIdx(isOpen ? null : idx)}
                                        className="hover:text-primary flex w-full cursor-pointer items-center justify-between p-5 text-left text-xs font-bold text-slate-900 transition-colors sm:text-sm"
                                    >
                                        <span>{item.q}</span>
                                        <ChevronDown
                                            className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? 'text-primary rotate-180' : ''}`}
                                        />
                                    </button>

                                    {isOpen && (
                                        <div className="border-t border-slate-200/60 px-5 pt-1 pb-5 text-xs leading-relaxed font-light text-slate-600 sm:text-sm">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div id="contact" className="rounded-3xl border border-slate-200/90 bg-slate-50 p-8 text-left sm:p-12">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-2">
                            <div className="text-primary flex items-center gap-2 font-mono text-xs font-bold uppercase">
                                <MapPin className="h-4 w-4" />
                                <span>Facility Location</span>
                            </div>
                            <h4 className="text-base font-black text-slate-950">Porabari Bazar</h4>
                            <p className="text-xs leading-relaxed text-slate-600">
                                Gazipur, Dhaka Division, Bangladesh. Accessible directly from Dhaka-Mymensingh Highway.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <div className="text-primary flex items-center gap-2 font-mono text-xs font-bold uppercase">
                                <Phone className="h-4 w-4" />
                                <span>Direct Hotlines</span>
                            </div>
                            <div className="space-y-1">
                                <a href="tel:+8801723955460" className="hover:text-primary block font-mono text-xs font-bold text-slate-900">
                                    +880 1723-955460 (Workshop)
                                </a>
                                <a href="tel:+8801946949100" className="hover:text-primary block font-mono text-xs font-bold text-slate-900">
                                    +880 1946-949100 (Rental)
                                </a>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="text-primary flex items-center gap-2 font-mono text-xs font-bold uppercase">
                                <Mail className="h-4 w-4" />
                                <span>Official Inquiries</span>
                            </div>
                            <div className="space-y-1">
                                <a
                                    href="mailto:bismillahautomobileandservicing@gmail.com"
                                    className="hover:text-primary block font-mono text-xs break-all text-slate-600"
                                >
                                    bismillahautomobileandservicing@gmail.com
                                </a>
                                <a
                                    href="mailto:sky.net.rent.a.car1@gmail.com"
                                    className="hover:text-primary block font-mono text-xs break-all text-slate-600"
                                >
                                    sky.net.rent.a.car1@gmail.com
                                </a>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="text-primary flex items-center gap-2 font-mono text-xs font-bold uppercase">
                                <Clock className="h-4 w-4" />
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
