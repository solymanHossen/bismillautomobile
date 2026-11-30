import { useState } from 'react';
import { ChevronDown, MapPin, Phone, Mail, Clock, Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ReviewsFaqLocation() {
    const reviews = [
        {
            name: 'Engr. Tariqul Islam',
            role: 'Managing Director, Gazipur Horizon Garments',
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
            carImage: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment: 'We rely on Bismillah Automobile and Sky Net for both our factory executive shuttles and personal vehicles. The workshop is remarkably clean, quotes are honest, and drivers are always punctual.'
        },
        {
            name: 'Dr. Sabrina Nasrin',
            role: 'Gazipur Sadar Hospital',
            image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
            carImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80',
            rating: 5,
            comment: 'Following a collision on the Dhaka-Mymensingh road, my car door and fender were badly crumpled. Md. Arif Billah and his technicians restored the body symmetry and matched the pearl white paint flawlessly.'
        },
        {
            name: 'Khandaker Rafiqul Alam',
            role: 'Gazipur Chowrasta Resident',
            image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
            carImage: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80',
            rating: 5,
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
        <section id="reviews" className="py-24 bg-white text-slate-900 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-600 font-bold">
                        Client Endorsements
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-tight text-slate-950">
                        What Are Opinions Of Our Clients?
                    </h2>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                        Verified feedback from vehicle owners and corporate transport managers in Gazipur.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 text-left">
                    {reviews.map((rev, i) => (
                        <div
                            key={i}
                            className="rounded-3xl bg-slate-50/70 border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                        >
                            <div className="aspect-[16/10] overflow-hidden bg-slate-200">
                                <img
                                    src={rev.carImage}
                                    alt={rev.name}
                                    className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                                />
                            </div>

                            <div className="p-6 sm:p-7 space-y-3.5 flex-1 flex flex-col justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-base font-bold text-slate-950">{rev.name}</h3>
                                        <div className="flex items-center gap-0.5 text-rose-600">
                                            {[...Array(rev.rating)].map((_, s) => (
                                                <Star key={s} className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-xs text-slate-500 font-medium">{rev.role}</div>
                                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-light italic pt-1">
                                        "{rev.comment}"
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex items-center justify-center gap-3 mb-24">
                    <button className="w-10 h-10 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors cursor-pointer">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button className="w-12 h-10 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center text-white transition-colors cursor-pointer shadow-sm shadow-rose-600/30">
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>

                <div id="faq" className="max-w-4xl mx-auto space-y-6 text-left mb-20">
                    <div className="text-center space-y-2 mb-8">
                        <h3 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-950">
                            Frequently Asked Questions
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500">
                            Common questions about our mechanical standards and car hire terms.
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
                                        className="w-full p-5 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 hover:text-rose-600 transition-colors cursor-pointer"
                                    >
                                        <span>{item.q}</span>
                                        <ChevronDown
                                            className={`w-4 h-4 text-slate-400 transition-transform ${
                                                isOpen ? 'rotate-180 text-rose-600' : ''
                                            }`}
                                        />
                                    </button>
                                    {isOpen && (
                                        <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed font-light border-t border-slate-200/80 pt-3">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div id="contact" className="rounded-[2.5rem] bg-[#14232C] text-white p-8 sm:p-12 text-left shadow-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div className="space-y-4">
                            <span className="text-xs uppercase font-mono tracking-widest text-rose-400 font-bold block">
                                Central Facility Information
                            </span>
                            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                                Porabari Bazar Flagship Facility
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light">
                                Located on the primary Dhaka-Mymensingh highway corridor in Gazipur with secure parking and multi-bay workshop capacity.
                            </p>
                            <div className="space-y-2 text-xs text-slate-300 pt-1">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                                    <span>Porabari Bazar, Gazipur, Bangladesh</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                                    <span>Saturday – Friday: 8:00 AM – 9:00 PM (Helpline 24/7)</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 font-mono text-xs">
                            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 space-y-1">
                                <span className="text-slate-400 text-[11px] block font-sans">Workshop Helpline (Porabari)</span>
                                <a href="tel:+8801723955460" className="text-rose-400 text-sm font-bold hover:underline block">
                                    +880 1723-955460
                                </a>
                            </div>

                            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 space-y-1">
                                <span className="text-slate-400 text-[11px] block font-sans">Sky Net Rental Dispatch</span>
                                <a href="tel:+8801946949100" className="text-amber-400 text-sm font-bold hover:underline block">
                                    +880 1946-949100
                                </a>
                            </div>

                            <div className="text-[11px] text-slate-400 pt-1 font-sans space-y-1">
                                <div>Email: <a href="mailto:bismillahautomobileandservicing@gmail.com" className="text-slate-300 hover:underline">bismillahautomobileandservicing@gmail.com</a></div>
                                <div>Rental: <a href="mailto:sky.net.rent.a.car1@gmail.com" className="text-slate-300 hover:underline">sky.net.rent.a.car1@gmail.com</a></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
