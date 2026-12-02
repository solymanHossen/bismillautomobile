import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { CustomerReviews, type ReviewItem } from '@/components/landing/customer-reviews';
import { FaqSection, type FaqItem } from '@/components/landing/faq-section';
import { FleetRental } from '@/components/landing/fleet-rental';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Hero } from '@/components/landing/hero';
import { ProductsCarousel } from '@/components/landing/products-carousel';
import { QuickBookingModal } from '@/components/landing/quick-booking-modal';
import { SpareParts } from '@/components/landing/spare-parts';
import { YoutubeShowcase, type YoutubeVideoItem } from '@/components/landing/youtube-showcase';
import { type AutoProduct } from '@/data/products';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';

interface WelcomeProps {
    services?: ServiceDetail[];
    products?: AutoProduct[];
    landingContent?: {
        faqs: FaqItem[];
        reviews: ReviewItem[];
        youtubeChannelUrl: string;
        youtubeVideos: YoutubeVideoItem[];
    };
}

export default function Welcome({ services = WORKSHOP_SERVICES, products, landingContent }: WelcomeProps) {
    const [bookingOpen, setBookingOpen] = useState(false);
    const [bookingMode, setBookingMode] = useState<'workshop' | 'rental'>('workshop');
    const [bookingPreset, setBookingPreset] = useState<string | undefined>(undefined);

    const handleSelectBookingMode = (mode: 'workshop' | 'rental', preset?: string) => {
        setBookingMode(mode);
        setBookingPreset(preset);
        setBookingOpen(true);
    };

    useEffect(() => {
        if (typeof window !== 'undefined' && window.location.hash === '#booking') {
            setBookingOpen(true);
        }
    }, []);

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

                <QuickBookingModal
                    open={bookingOpen}
                    onOpenChange={setBookingOpen}
                    initialMode={bookingMode}
                    initialPreset={bookingPreset}
                    services={services}
                />
            </div>
        </>
    );
}
