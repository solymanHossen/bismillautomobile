import { Wrench, Car, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface DualDivisionProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function DualDivision({ onSelectBookingMode }: DualDivisionProps) {
    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="divisions" className="py-24 bg-slate-50/60 text-slate-900 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <Badge variant="outline" className="bg-white border-slate-200 text-slate-700 font-semibold px-3 py-1">
                        Flagship Divisions
                    </Badge>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 tracking-tight">
                        Two Divisions. Unified Standard.
                    </h2>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Operating under the hands-on executive leadership of <strong>Md. Arif Billah</strong> (CEO & Director) and <strong>Md. Foysal Ahmed</strong> at Porabari Bazar, Gazipur.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                    <Card className="border-slate-200 bg-white shadow-md hover:shadow-xl transition-all flex flex-col justify-between">
                        <CardHeader className="space-y-4 pb-4">
                            <div className="flex items-center justify-between">
                                <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                                    <Wrench className="w-6 h-6" />
                                </div>
                                <Badge className="bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100">
                                    5 Core Workshop Pillars
                                </Badge>
                            </div>
                            <div className="space-y-1">
                                <div className="text-xs uppercase font-mono tracking-wider text-rose-600 font-semibold">
                                    Mechanical & Body Hospital
                                </div>
                                <CardTitle className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                                    Bismillah Automobile
                                </CardTitle>
                                <CardDescription className="text-xs text-rose-600/90 font-serif font-medium">
                                    বিস্মিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার
                                </CardDescription>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                Full-cycle diagnostic, mechanical, and cosmetic rehabilitation for Japanese and international cars. Equipped with hydraulic chassis racks, multi-brand OBD-II scanners, and a heated dust-free bake paint booth.
                            </p>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs text-slate-700">
                                <div className="font-semibold text-slate-900 mb-1">Workshop Capabilities:</div>
                                <div>• Hydraulic Chassis Alignment & Paintless Dent Repair</div>
                                <div>• Computerized OEM Shade Matching & Dust-Free Bake Painting</div>
                                <div>• Engine Computer Diagnostics, Head Gasket & Block Rebuilding</div>
                                <div>• CVT & Automatic Transmission Fluid Dialysis Overhauls</div>
                                <div>• Hydraulic Undercarriage Pressure Wash & Interior Steam Foam</div>
                            </div>
                        </CardContent>

                        <CardFooter className="pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="text-xs text-slate-500">
                                Lead Director: <strong className="text-slate-900 font-medium">Md. Arif Billah</strong>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    onSelectBookingMode('workshop');
                                    scrollTo('booking');
                                }}
                                className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800 font-semibold cursor-pointer"
                            >
                                <span>Book Service</span>
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                        </CardFooter>
                    </Card>

                    <Card className="border-slate-200 bg-white shadow-md hover:shadow-xl transition-all flex flex-col justify-between">
                        <CardHeader className="space-y-4 pb-4">
                            <div className="flex items-center justify-between">
                                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                                    <Car className="w-6 h-6" />
                                </div>
                                <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100">
                                    3 Rental Fleet Classes
                                </Badge>
                            </div>
                            <div className="space-y-1">
                                <div className="text-xs uppercase font-mono tracking-wider text-amber-700 font-semibold">
                                    Chauffeur-Driven Mobility
                                </div>
                                <CardTitle className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                                    Sky Net Rent A Car
                                </CardTitle>
                                <CardDescription className="text-xs text-amber-700/90 font-serif font-medium">
                                    স্কাই নেট রেন্ট এ কার (গাজীপুর ও দেশব্যাপী)
                                </CardDescription>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <p className="text-sm text-slate-600 leading-relaxed font-normal">
                                Gazipur’s trusted passenger mobility subsidiary. Providing punctual, air-conditioned sedans, executive microbuses, and high-capacity vans for corporate shuttles, airport transfers, and outstation family expeditions.
                            </p>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs text-slate-700">
                                <div className="font-semibold text-slate-900 mb-1">Fleet Categories:</div>
                                <div>• Private Cars: Toyota Allion, Premio, Axio (4 Passengers)</div>
                                <div>• Noah Microbuses: Deluxe 7-8 Seater with Captain Recliners</div>
                                <div>• HiAce Vans: High-Capacity 11-14 Passenger Group Commuter</div>
                                <div>• Verified Highway Chauffeurs with Polite Demeanor</div>
                                <div>• 100% In-House Serviced at Bismillah Automobile Workshop</div>
                            </div>
                        </CardContent>

                        <CardFooter className="pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="text-xs text-slate-500">
                                Fleet Operations: <strong className="text-slate-900 font-medium">Md. Foysal Ahmed</strong>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    onSelectBookingMode('rental');
                                    scrollTo('booking');
                                }}
                                className="border-amber-300 text-amber-800 hover:bg-amber-50 font-semibold cursor-pointer"
                            >
                                <span>Reserve Fleet</span>
                                <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </section>
    );
}
