import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone, Wrench, Car, ShoppingBag } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface SiteSettingsProps {
    [key: string]: unknown;
    siteSettings?: {
        location?: string;
        workshopPhone?: string;
        rentalPhone?: string;
        whatsappNumber?: string;
    };
}

function toTelHref(phone: string): string {
    const digits = phone.replace(/[^0-9]/g, '');
    if (digits.startsWith('880')) return `tel:+${digits}`;
    if (digits.startsWith('0')) return `tel:+88${digits}`;
    return `tel:${digits}`;
}

export default function ContactPage() {
    const { siteSettings } = usePage<SiteSettingsProps>().props;
    const workshopPhone = siteSettings?.workshopPhone || '01723-955460';
    const rentalPhone = siteSettings?.rentalPhone || '01946-949100';
    const whatsappDigits = (siteSettings?.whatsappNumber || '8801723955460').replace(/[^0-9]/g, '');
    const location = siteSettings?.location || 'Porabari Bazar, Gazipur';

    const handleSelectBookingMode = () => {
        router.visit('/services');
    };

    const contactCards = [
        {
            icon: Wrench,
            label: 'Workshop & Spare Parts',
            value: workshopPhone,
            sub: 'Servicing, denting, painting, diagnostics & genuine parts',
            href: toTelHref(workshopPhone),
            cta: 'Call Workshop Desk',
        },
        {
            icon: Car,
            label: 'Sky Net Rent A Car',
            value: rentalPhone,
            sub: 'Private Car, Noah Microbus & HiAce highway bookings',
            href: toTelHref(rentalPhone),
            cta: 'Call Rental Desk',
        },
        {
            icon: MessageCircle,
            label: 'WhatsApp Support',
            value: `+${whatsappDigits}`,
            sub: 'Fast replies for quotes, part stock & trip schedules',
            href: `https://wa.me/${whatsappDigits}`,
            cta: 'Chat on WhatsApp',
            external: true,
        },
        {
            icon: Mail,
            label: 'Official Email',
            value: 'noreply@bismillahautomobile.com',
            sub: 'Corporate fleet inquiries & support correspondence',
            href: 'mailto:noreply@bismillahautomobile.com',
            cta: 'Send Email',
        },
    ];

    return (
        <>
            <Head>
                <title>Contact Us — Bismillah Automobile &amp; Servicing Center | Sky Net Rent A Car</title>
                <meta
                    name="description"
                    content="Contact Bismillah Automobile & Servicing Center and Sky Net Rent A Car at Porabari Bazar, Gazipur for workshop servicing, genuine spare parts, and car rentals."
                />
            </Head>

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    <section className="relative overflow-hidden py-16 sm:py-24">
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(135deg, color-mix(in oklch, var(--primary) 5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4%, var(--background)) 100%)',
                            }}
                        />
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'radial-gradient(circle at 15% 20%, color-mix(in oklch, var(--primary) 6.5%, transparent) 0%, transparent 45%)',
                            }}
                        />

                        <div className="relative z-10 mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
                            <div className="max-w-2xl space-y-3 text-left">
                                <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                                    Direct Support &amp; Location
                                </span>
                                <h1 className="text-foreground text-3xl font-black tracking-tight sm:text-5xl">
                                    Get in Touch with <span className="text-primary">Our Desk.</span>
                                </h1>
                                <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                                    Reach our workshop technicians, spare parts counter, or Sky Net Rent A Car dispatch team directly.
                                </p>
                            </div>

                            {/* 4 Contact Cards */}
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {contactCards.map((item, idx) => {
                                    const Icon = item.icon;
                                    return (
                                        <Card
                                            key={idx}
                                            className="bg-card/95 group flex h-full flex-col justify-between rounded-3xl border-0 p-6 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08),0_2px_10px_-3px_rgba(0,0,0,0.04)] backdrop-blur-xl transition-all duration-500 hover:shadow-[0_26px_56px_-14px_rgba(0,0,0,0.14)]"
                                        >
                                            <CardContent className="space-y-3 p-0">
                                                <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex h-11 w-11 items-center justify-center rounded-2xl transition-colors duration-300">
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                                <p className="text-muted-foreground text-[11px] font-bold tracking-wider uppercase">
                                                    {item.label}
                                                </p>
                                                <p className="text-foreground truncate font-mono text-base font-extrabold">{item.value}</p>
                                                <p className="text-muted-foreground text-xs leading-relaxed">{item.sub}</p>
                                            </CardContent>

                                            <div className="pt-5">
                                                <a
                                                    href={item.href}
                                                    target={item.external ? '_blank' : undefined}
                                                    rel={item.external ? 'noopener noreferrer' : undefined}
                                                    className="text-primary inline-flex items-center gap-1.5 text-xs font-bold hover:underline"
                                                >
                                                    <span>{item.cta}</span>
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </a>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>

                            {/* Location & Hours + Quick Actions */}
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                                <Card className="bg-card/95 rounded-3xl border-0 p-7 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)] lg:col-span-7">
                                    <CardContent className="space-y-5 p-0">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-primary/10 text-primary flex h-11 w-11 items-center justify-center rounded-2xl">
                                                <MapPin className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                                                    Facility Address
                                                </span>
                                                <h2 className="text-foreground text-xl font-extrabold">{location}</h2>
                                            </div>
                                        </div>

                                        <p className="text-muted-foreground text-sm leading-relaxed">
                                            Conveniently situated on the Dhaka–Mymensingh Highway at Porabari Bazar, Gazipur—equipped with
                                            enclosed paint booths, diagnostic bays, parts counter, and dispatch parking.
                                        </p>

                                        <div className="bg-muted/40 grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2">
                                            <div className="flex items-center gap-2.5 text-xs">
                                                <Clock className="text-primary h-4 w-4 shrink-0" />
                                                <div>
                                                    <p className="font-bold text-foreground">Workshop Hours</p>
                                                    <p className="text-muted-foreground">Daily: 8:00 AM – 9:00 PM</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2.5 text-xs">
                                                <Phone className="text-primary h-4 w-4 shrink-0" />
                                                <div>
                                                    <p className="font-bold text-foreground">24/7 Emergency &amp; Rental</p>
                                                    <p className="font-mono text-muted-foreground">{rentalPhone}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-card/95 rounded-3xl border-0 p-7 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)] lg:col-span-5">
                                    <CardContent className="flex h-full flex-col justify-between space-y-5 p-0">
                                        <div className="space-y-1.5">
                                            <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                                                Online Booking
                                            </span>
                                            <h2 className="text-foreground text-xl font-extrabold">Ready to Book Online?</h2>
                                            <p className="text-muted-foreground text-xs leading-relaxed">
                                                Skip the wait—schedule a workshop service, reserve a rental vehicle, or order genuine parts online.
                                            </p>
                                        </div>

                                        <div className="space-y-2.5">
                                            <Button asChild className="h-10 w-full justify-between rounded-full px-5 text-xs font-semibold">
                                                <Link href="/services">
                                                    <span className="inline-flex items-center gap-2">
                                                        <Wrench className="h-4 w-4" />
                                                        Book Workshop Service
                                                    </span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="h-10 w-full justify-between rounded-full px-5 text-xs font-semibold"
                                            >
                                                <Link href="/rent-car">
                                                    <span className="inline-flex items-center gap-2">
                                                        <Car className="text-primary h-4 w-4" />
                                                        Reserve a Rental Car
                                                    </span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="h-10 w-full justify-between rounded-full px-5 text-xs font-semibold"
                                            >
                                                <Link href="/products">
                                                    <span className="inline-flex items-center gap-2">
                                                        <ShoppingBag className="text-primary h-4 w-4" />
                                                        Order Genuine Auto Parts
                                                    </span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        </>
    );
}
