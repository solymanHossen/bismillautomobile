import { Wrench, ShieldCheck, Clock, MapPin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function WhyUsBento() {
    const pillars = [
        {
            icon: Wrench,
            title: 'Master Technical Artisans',
            desc: 'Experienced mechanical and paint technicians equipped with computerized scanners, heated bake booth, and hydraulic chassis pullers.',
            metric: 'Decades of Combined Craft'
        },
        {
            icon: ShieldCheck,
            title: 'In-House Fleet Maintenance',
            desc: 'Every single Sky Net car is inspected, brake-tested, and air-conditioning sanitized inside our own Bismillah workshop.',
            metric: '100% Road-Tested Fleet'
        },
        {
            icon: Clock,
            title: 'Punctual & Transparent',
            desc: 'Itemized pricing estimates provided before touching any component, and rental chauffeurs arriving 15 minutes before departure.',
            metric: 'Zero Hidden Surcharges'
        },
        {
            icon: MapPin,
            title: 'Porabari Bazar Flagship',
            desc: 'Strategically located on the Gazipur Dhaka-Mymensingh corridor with secure overnight parking and executive customer lounge.',
            metric: 'Open 7 Days a Week'
        }
    ];

    return (
        <section id="why-us" className="py-24 bg-slate-50/60 text-slate-900 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <Badge variant="outline" className="bg-white border-slate-200 text-slate-700 font-semibold px-3 py-1">
                        Reputation & Trust
                    </Badge>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 tracking-tight">
                        Why Choose Our Enterprise
                    </h2>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Honest automotive care and dependable passenger transport under the supervision of Md. Arif Billah and Md. Foysal Ahmed.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                    {pillars.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={idx}
                                className="border-slate-200 bg-white shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
                            >
                                <CardHeader className="space-y-4 pb-3">
                                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-800">
                                        <Icon className="w-6 h-6 text-rose-600" />
                                    </div>
                                    <CardTitle className="text-lg font-bold text-slate-950">
                                        {item.title}
                                    </CardTitle>
                                    <CardDescription className="text-xs text-slate-600 leading-relaxed font-normal">
                                        {item.desc}
                                    </CardDescription>
                                </CardHeader>

                                <CardContent className="pt-0">
                                    <div className="text-[11px] font-mono font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md inline-block">
                                        {item.metric}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
