import { BookingHub } from '@/components/landing/booking-hub';
import { DualDivision } from '@/components/landing/dual-division';
import { FleetRental } from '@/components/landing/fleet-rental';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Hero } from '@/components/landing/hero';
import { ProcessJourney } from '@/components/landing/process-journey';
import { ProductsCarousel } from '@/components/landing/products-carousel';
import { ReviewsFaqLocation } from '@/components/landing/reviews-faq-location';
import { SpareParts } from '@/components/landing/spare-parts';
import { Button } from '@/components/ui/button';
import { Head } from '@inertiajs/react';
import { Car, Wrench } from 'lucide-react';
import { useState } from 'react';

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

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    <Hero onSelectBookingMode={handleSelectBookingMode} />
                    <ProductsCarousel />
                    <DualDivision onSelectBookingMode={handleSelectBookingMode} />
                    <FleetRental onSelectBookingMode={handleSelectBookingMode} />
                    <SpareParts onSelectBookingMode={handleSelectBookingMode} />
                    <ProcessJourney />
                    <BookingHub currentMode={bookingMode} presetSelection={bookingPreset} onModeChange={setBookingMode} />
                    <ReviewsFaqLocation />
                </main>

                <Footer />

                <div className="fixed right-4 bottom-4 left-4 z-40 sm:hidden">
                    <div className="bg-background/95 border-border flex items-center justify-between gap-2 rounded-full border p-2 shadow-xl backdrop-blur-md">
                        <Button
                            asChild
                            size="sm"
                            className="bg-primary hover:bg-primary/90 text-primary-foreground h-10 flex-1 rounded-full text-xs font-bold shadow-xs"
                        >
                            <a href="tel:+8801723955460" className="flex items-center justify-center gap-1.5">
                                <Wrench className="h-3.5 w-3.5" />
                                <span>Workshop Call</span>
                            </a>
                        </Button>

                        <Button asChild size="sm" variant="secondary" className="h-10 flex-1 rounded-full text-xs font-bold shadow-xs">
                            <a href="tel:+8801946949100" className="flex items-center justify-center gap-1.5">
                                <Car className="h-3.5 w-3.5" />
                                <span>Rent A Car</span>
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
