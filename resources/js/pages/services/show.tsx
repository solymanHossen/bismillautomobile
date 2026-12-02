import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getServiceBySlug, WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Car,
    CheckCircle2,
    ChevronDown,
    Clock,
    Cog,
    Cpu,
    Droplets,
    Gauge,
    Hammer,
    MapPin,
    Phone,
    ShieldCheck,
    Sparkles,
    SprayCan,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';

interface ServiceShowProps {
    slug: string;
    service?: ServiceDetail;
    services?: ServiceDetail[];
}

const iconMap: Record<string, React.ReactNode> = {
    hammer: <Hammer className="h-4 w-4" strokeWidth={2} />,
    'spray-can': <SprayCan className="h-4 w-4" strokeWidth={2} />,
    cpu: <Cpu className="h-4 w-4" strokeWidth={2} />,
    cog: <Cog className="h-4 w-4" strokeWidth={2} />,
    droplets: <Droplets className="h-4 w-4" strokeWidth={2} />,
    wrench: <Wrench className="h-4 w-4" strokeWidth={2} />,
    car: <Car className="h-4 w-4" strokeWidth={2} />,
    'shield-check': <ShieldCheck className="h-4 w-4" strokeWidth={2} />,
    sparkles: <Sparkles className="h-4 w-4" strokeWidth={2} />,
    gauge: <Gauge className="h-4 w-4" strokeWidth={2} />,
};

export default function ServiceShow({ slug, service: propService, services: propServices }: ServiceShowProps) {
    const servicesList = propServices && propServices.length > 0 ? propServices : WORKSHOP_SERVICES;
    const service = propService ?? getServiceBySlug(slug);
    const allPhotos = [{ url: service.heroImage, caption: `${service.title} — Primary Workshop Bay` }, ...(service.gallery ?? [])];

    const [activePhotoIdx, setActivePhotoIdx] = useState(0);
    const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

    const handleSelectBookingMode = (mode: 'workshop' | 'rental' = 'workshop', preset?: string) => {
        openQuickBooking(mode, preset ?? service.title);
    };

    const scrollToBooking = () => {
        openQuickBooking('workshop', service.title);
    };

    const processSteps = [
        {
            step: '01',
            title: 'Diagnostic Intake',
            desc: 'Visual & computerized inspection at our Porabari Bazar bay with transparent cost estimation.',
        },
        {
            step: '02',
            title: 'Specialist Execution',
            desc: `Hands-on restoration using ${service.baySpec.toLowerCase()} and genuine OEM-grade materials.`,
        },
        {
            step: '03',
            title: 'Quality Verification',
            desc: 'Multi-point supervisor sign-off and road/functional testing before handover.',
        },
    ];

    return (
        <>
            <Head>
                <title>{`${service.title} — Bismillah Automobile & Servicing Center`}</title>
                <meta name="description" content={service.description} />
            </Head>

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    {/* Top Breadcrumb & Compact Service Switcher */}
                    <div className="border-border bg-muted/30 border-b">
                        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-6 lg:px-8">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <Link
                                    href="/"
                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 font-medium transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>Home</span>
                                </Link>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-muted-foreground">Services</span>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-foreground font-semibold">{service.title}</span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {servicesList.map((item) => {
                                    const active = item.slug === service.slug;
                                    return (
                                        <Link
                                            key={item.slug}
                                            href={`/services/${item.slug}`}
                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                                                active
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/40 border'
                                            }`}
                                        >
                                            {iconMap[item.iconName] ?? <Wrench className="h-4 w-4" strokeWidth={2} />}
                                            <span>{item.title}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Dedicated Service Details Showcase (2-Column Editorial Product/Service View) */}
                    <section className="bg-background border-border border-b py-10 sm:py-14">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                                {/* Left: Interactive Photo Gallery */}
                                <div className="space-y-4 lg:col-span-7">
                                    <div className="border-border bg-muted relative aspect-[16/10] w-full overflow-hidden rounded-2xl border shadow-sm">
                                        <img
                                            src={allPhotos[activePhotoIdx].url}
                                            alt={allPhotos[activePhotoIdx].caption}
                                            className="h-full w-full object-cover object-center transition-all duration-300"
                                        />
                                        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
                                            <Badge className="bg-background/90 text-foreground border-border hover:bg-background border px-3 py-1 text-xs font-semibold shadow-xs backdrop-blur-md">
                                                {allPhotos[activePhotoIdx].caption}
                                            </Badge>
                                            <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold shadow-xs">
                                                {service.warranty}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* 4 Thumbnail Selectors */}
                                    <div className="grid grid-cols-4 gap-3">
                                        {allPhotos.map((photo, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => setActivePhotoIdx(idx)}
                                                className={`relative aspect-[16/10] cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                                                    activePhotoIdx === idx
                                                        ? 'border-primary ring-primary/20 ring-2'
                                                        : 'border-border opacity-75 hover:opacity-100'
                                                }`}
                                            >
                                                <img src={photo.url} alt={photo.caption} className="h-full w-full object-cover object-center" />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Right: Service Summary & Booking Card */}
                                <div className="lg:col-span-5">
                                    <Card className="border-border bg-card shadow-sm">
                                        <CardContent className="space-y-6 p-6 sm:p-8">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-primary h-4 w-1 rounded-full" />
                                                    <span className="text-primary text-xs font-semibold tracking-widest uppercase">
                                                        {service.subtitle}
                                                    </span>
                                                </div>

                                                <h1 className="text-foreground text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
                                                    {service.title}
                                                </h1>

                                                <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">{service.description}</p>
                                            </div>

                                            <Separator />

                                            {/* Key Specs Grid */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="bg-muted/50 border-border/70 space-y-1 rounded-xl border p-3.5">
                                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                                                        <Clock className="text-primary h-3.5 w-3.5" />
                                                        <span>Turnaround</span>
                                                    </div>
                                                    <div className="text-foreground text-sm font-bold">{service.turnaround}</div>
                                                </div>

                                                <div className="bg-muted/50 border-border/70 space-y-1 rounded-xl border p-3.5">
                                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                                                        <ShieldCheck className="text-primary h-3.5 w-3.5" />
                                                        <span>Assurance</span>
                                                    </div>
                                                    <div className="text-foreground text-sm font-bold">{service.warranty}</div>
                                                </div>

                                                <div className="bg-muted/50 border-border/70 space-y-1 rounded-xl border p-3.5">
                                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                                                        <Wrench className="text-primary h-3.5 w-3.5" />
                                                        <span>Bay Standard</span>
                                                    </div>
                                                    <div className="text-foreground text-sm font-bold">{service.baySpec}</div>
                                                </div>

                                                <div className="bg-muted/50 border-border/70 space-y-1 rounded-xl border p-3.5">
                                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
                                                        <Car className="text-primary h-3.5 w-3.5" />
                                                        <span>Vehicles</span>
                                                    </div>
                                                    <div className="text-foreground text-sm font-bold">{service.vehicleScope}</div>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="space-y-3 pt-1">
                                                <Button
                                                    size="lg"
                                                    onClick={scrollToBooking}
                                                    className="bg-primary hover:bg-primary/90 text-primary-foreground flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold shadow-sm"
                                                >
                                                    <Wrench className="h-4 w-4" />
                                                    <span>Book {service.title} Appointment</span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Button>

                                                <Button
                                                    size="lg"
                                                    variant="outline"
                                                    asChild
                                                    className="bg-background hover:bg-muted text-foreground border-border flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold"
                                                >
                                                    <a href="tel:+8801723955460">
                                                        <Phone className="text-primary h-4 w-4" />
                                                        <span>Call Workshop: 01723-955460</span>
                                                    </a>
                                                </Button>
                                            </div>

                                            <div className="text-muted-foreground border-border flex items-center justify-between border-t pt-2 text-xs">
                                                <span className="text-foreground flex items-center gap-1.5 font-medium">
                                                    <MapPin className="text-primary h-3.5 w-3.5" />
                                                    Porabari Bazar, Gazipur
                                                </span>
                                                <span>Direct Supervisor Inspection</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Technical Scope, Workflow & FAQs */}
                    <section className="bg-muted/20 border-border border-b py-14 sm:py-16">
                        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
                            {/* 3-Step Workflow */}
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                {processSteps.map((item) => (
                                    <Card key={item.step} className="border-border bg-card shadow-xs">
                                        <CardContent className="space-y-2 p-6">
                                            <span className="text-primary font-mono text-xs font-bold">STEP {item.step}</span>
                                            <h3 className="text-foreground text-base font-bold">{item.title}</h3>
                                            <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            {/* Checklist & Equipment + FAQs */}
                            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                                <Card className="border-border bg-card shadow-xs lg:col-span-7">
                                    <CardHeader className="border-border border-b pb-4">
                                        <CardTitle className="text-foreground text-lg font-extrabold sm:text-xl">
                                            What Is Included In {service.title}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4 pt-6">
                                        {service.includedChecks.map((check, idx) => (
                                            <div key={idx} className="flex items-start gap-3">
                                                <div className="bg-primary/10 text-primary mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                </div>
                                                <p className="text-foreground text-sm leading-relaxed">{check}</p>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>

                                <div className="space-y-6 lg:col-span-5">
                                    <Card className="border-border bg-card shadow-xs">
                                        <CardHeader className="border-border border-b pb-3">
                                            <CardTitle className="text-foreground text-base font-extrabold">Equipment & Tools</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-2.5 pt-4">
                                            {service.equipment.map((eq, idx) => (
                                                <div
                                                    key={idx}
                                                    className="bg-muted/40 border-border/70 text-foreground flex items-center gap-2.5 rounded-xl border p-3 text-sm font-medium"
                                                >
                                                    <Wrench className="text-primary h-4 w-4 shrink-0" />
                                                    <span>{eq}</span>
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>

                                    <Card className="border-border bg-card shadow-xs">
                                        <CardHeader className="border-border border-b pb-3">
                                            <CardTitle className="text-foreground text-base font-extrabold">Frequently Asked Questions</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-3 pt-4">
                                            {service.faqs.map((faq, idx) => {
                                                const isOpen = openFaqIdx === idx;
                                                return (
                                                    <div key={idx} className="border-border bg-muted/30 overflow-hidden rounded-xl border">
                                                        <button
                                                            type="button"
                                                            onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                                                            className="text-foreground hover:text-primary flex w-full cursor-pointer items-center justify-between gap-2 p-3.5 text-left text-sm font-semibold transition-colors"
                                                        >
                                                            <span>{faq.q}</span>
                                                            <ChevronDown
                                                                className={`text-muted-foreground h-4 w-4 shrink-0 transition-transform ${
                                                                    isOpen ? 'text-primary rotate-180' : ''
                                                                }`}
                                                            />
                                                        </button>
                                                        {isOpen && (
                                                            <div className="text-muted-foreground border-border/60 border-t px-3.5 pt-2.5 pb-3.5 text-xs leading-relaxed sm:text-sm">
                                                                {faq.a}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        </>
    );
}
