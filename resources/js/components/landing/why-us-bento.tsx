import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, MapPin, ShieldCheck, Wrench } from 'lucide-react';

export function WhyUsBento() {
    const pillars = [
        {
            icon: Wrench,
            title: 'Master Technical Artisans',
            desc: 'Experienced mechanical and paint technicians equipped with computerized scanners, heated bake booth, and hydraulic chassis pullers.',
            metric: 'Decades of Combined Craft',
        },
        {
            icon: ShieldCheck,
            title: 'In-House Fleet Maintenance',
            desc: 'Every single Sky Net car is inspected, brake-tested, and air-conditioning sanitized inside our own Bismillah workshop.',
            metric: '100% Road-Tested Fleet',
        },
        {
            icon: Clock,
            title: 'Punctual & Transparent',
            desc: 'Itemized pricing estimates provided before touching any component, and rental chauffeurs arriving 15 minutes before departure.',
            metric: 'Zero Hidden Surcharges',
        },
        {
            icon: MapPin,
            title: 'Porabari Bazar Flagship',
            desc: 'Strategically located on the Gazipur Dhaka-Mymensingh corridor with secure overnight parking and executive customer lounge.',
            metric: 'Open 7 Days a Week',
        },
    ];

    return (
        <section id="why-us" className="border-b border-slate-200/80 bg-slate-50/60 py-24 text-slate-900">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
                    <Badge variant="outline" className="border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700">
                        Reputation & Trust
                    </Badge>
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl md:text-5xl">Why Choose Our Enterprise</h2>
                    <p className="text-base leading-relaxed text-slate-600">
                        Honest automotive care and dependable passenger transport under the supervision of Md. Arif Billah and Md. Foysal Ahmed.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 text-left md:grid-cols-2 lg:grid-cols-4">
                    {pillars.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={idx}
                                className="flex flex-col justify-between border-slate-200 bg-white shadow-sm transition-all hover:shadow-lg"
                            >
                                <CardHeader className="space-y-4 pb-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-slate-800">
                                        <Icon className="h-6 w-6 text-rose-600" />
                                    </div>
                                    <CardTitle className="text-lg font-bold text-slate-950">{item.title}</CardTitle>
                                    <CardDescription className="text-xs leading-relaxed font-normal text-slate-600">{item.desc}</CardDescription>
                                </CardHeader>

                                <CardContent className="pt-0">
                                    <div className="inline-block rounded-md bg-rose-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-600">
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
