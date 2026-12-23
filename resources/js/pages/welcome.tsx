import { Head } from '@inertiajs/react';
import { CustomerReviews, type ReviewItem } from '@/components/landing/customer-reviews';
import { FaqSection, type FaqItem } from '@/components/landing/faq-section';
import { FleetRental } from '@/components/landing/fleet-rental';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Hero, type HeroContent } from '@/components/landing/hero';
import { ProductsCarousel } from '@/components/landing/products-carousel';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
import { SpareParts } from '@/components/landing/spare-parts';
import { YoutubeShowcase, type YoutubeVideoItem } from '@/components/landing/youtube-showcase';
import { type AutoProduct } from '@/data/products';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { type RentalVehicle } from '@/pages/rent-car/index';

interface WelcomeProps {
    services?: ServiceDetail[];
    products?: AutoProduct[];
    rentCars?: RentalVehicle[];
    extraRentCars?: RentalVehicle[];
    landingContent?: {
        hero?: HeroContent;
        faqs: FaqItem[];
        reviews: ReviewItem[];
        youtubeChannelUrl: string;
        youtubeVideos: YoutubeVideoItem[];
    };
}

export default function Welcome({ services = WORKSHOP_SERVICES, products, rentCars, extraRentCars, landingContent }: WelcomeProps) {
    const handleSelectBookingMode = (mode: 'workshop' | 'rental', preset?: string) => {
        openQuickBooking(mode, preset);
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
                    <Hero
                        onSelectBookingMode={handleSelectBookingMode}
                        services={services}
                        products={products}
                        rentCars={rentCars}
                        hero={landingContent?.hero}
                    />
                    <ProductsCarousel products={products} />
                    <FleetRental onSelectBookingMode={handleSelectBookingMode} cars={rentCars} extraCars={extraRentCars} />
                    <SpareParts products={products} />
                    <CustomerReviews reviews={landingContent?.reviews} />
                    <YoutubeShowcase
                        channelUrl={landingContent?.youtubeChannelUrl}
                        videos={landingContent?.youtubeVideos}
                    />
                    <FaqSection faqs={landingContent?.faqs} />
                </main>

                <div id="contact">
                    <Footer />
                </div>
            </div>
        </>
    );
}
