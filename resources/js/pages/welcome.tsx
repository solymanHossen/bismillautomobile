import { FleetRental } from '@/components/landing/fleet-rental';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Hero } from '@/components/landing/hero';
import { ProcessJourney } from '@/components/landing/process-journey';
import { ProductsCarousel } from '@/components/landing/products-carousel';
import { SpareParts } from '@/components/landing/spare-parts';
import { type AutoProduct } from '@/data/products';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { Head } from '@inertiajs/react';

interface WelcomeProps {
    services?: ServiceDetail[];
    products?: AutoProduct[];
}

export default function Welcome({ services = WORKSHOP_SERVICES, products }: WelcomeProps) {
    const handleSelectBookingMode = (_mode: 'workshop' | 'rental', _preset?: string) => {};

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
                    <Hero onSelectBookingMode={handleSelectBookingMode} services={services} />
                    <ProductsCarousel products={products} />
                    <FleetRental onSelectBookingMode={handleSelectBookingMode} />
                    <SpareParts onSelectBookingMode={handleSelectBookingMode} />
                    <ProcessJourney />
                </main>

                <div id="contact">
                    <Footer />
                </div>
            </div>
        </>
    );
}
