import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Phone, Car, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/landing/header';
import { Hero } from '@/components/landing/hero';
import { DualDivision } from '@/components/landing/dual-division';
import { ServicesWorkshop } from '@/components/landing/services-workshop';
import { SpareParts } from '@/components/landing/spare-parts';
import { FleetRental } from '@/components/landing/fleet-rental';
import { BookingHub } from '@/components/landing/booking-hub';
import { WhyUsBento } from '@/components/landing/why-us-bento';
import { ProcessJourney } from '@/components/landing/process-journey';
import { ReviewsFaqLocation } from '@/components/landing/reviews-faq-location';
import { Footer } from '@/components/landing/footer';

export default function Welcome() {
    const [bookingMode, setBookingMode] = useState<'workshop' | 'rental'>('workshop');
    const [bookingPreset, setBookingPreset] = useState<string | undefined>(undefined);

    const handleSelectBookingMode = (mode: 'workshop' | 'rental', preset?: string) => {
        setBookingMode(mode);
        setBookingPreset(preset);
    };

    return (
        <>
            <Head>
                <title>Bismillah Automobile & Servicing Center | Sky Net Rent A Car — Porabari Bazar, Gazipur</title>
                <meta
                    name="description"
                    content="Gazipur's flagship dual-division automotive center in Porabari Bazar. Master workshop denting, painting, engine & gearbox rebuilding alongside Sky Net Rent A Car's Private Car, Noah & HiAce fleet."
                />
            </Head>

            <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-rose-600 selection:text-white">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    <Hero onSelectBookingMode={handleSelectBookingMode} />
                    <DualDivision onSelectBookingMode={handleSelectBookingMode} />
                    <ServicesWorkshop onSelectBookingMode={handleSelectBookingMode} />
                    <FleetRental onSelectBookingMode={handleSelectBookingMode} />
                    <SpareParts onSelectBookingMode={handleSelectBookingMode} />
                    <BookingHub
                        currentMode={bookingMode}
                        presetSelection={bookingPreset}
                        onModeChange={setBookingMode}
                    />
                    <WhyUsBento />
                    <ProcessJourney />
                    <ReviewsFaqLocation />
                </main>

                <Footer onSelectBookingMode={handleSelectBookingMode} />

                <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden">
                    <div className="p-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl flex items-center justify-between gap-2">
                        <Button
                            asChild
                            size="sm"
                            className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold h-10 text-xs shadow-xs"
                        >
                            <a href="tel:+8801723955460" className="flex items-center justify-center gap-1.5">
                                <Wrench className="w-3.5 h-3.5" />
                                <span>Workshop Call</span>
                            </a>
                        </Button>

                        <Button
                            asChild
                            size="sm"
                            className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold h-10 text-xs shadow-xs"
                        >
                            <a href="tel:+8801946949100" className="flex items-center justify-center gap-1.5">
                                <Car className="w-3.5 h-3.5" />
                                <span>Rent A Car</span>
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
