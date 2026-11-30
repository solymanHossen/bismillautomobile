import { useState } from 'react';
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
    Hammer,
    MapPin,
    Phone,
    ShieldCheck,
    SprayCan,
    Wrench
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Header } from '@/components/landing/header';
import { Footer } from '@/components/landing/footer';
import { getServiceBySlug, WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';

interface ServiceShowProps {
    slug: string;
}

const iconMap: Record<ServiceDetail['iconName'], React.ReactNode> = {
    hammer: <Hammer className="w-4 h-4" strokeWidth={2} />,
    'spray-can': <SprayCan className="w-4 h-4" strokeWidth={2} />,
    cpu: <Cpu className="w-4 h-4" strokeWidth={2} />,
    cog: <Cog className="w-4 h-4" strokeWidth={2} />,
    droplets: <Droplets className="w-4 h-4" strokeWidth={2} />
};

export default function ServiceShow({ slug }: ServiceShowProps) {
    const service = getServiceBySlug(slug);
    const allPhotos = [
        { url: service.heroImage, caption: `${service.title} — Primary Workshop Bay` },
        ...service.gallery
    ];

    const [activePhotoIdx, setActivePhotoIdx] = useState(0);
    const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

    const handleSelectBookingMode = () => {
        router.visit('/#booking');
    };

    const scrollToBooking = () => {
        router.visit('/#booking');
    };

    const processSteps = [
        {
            step: '01',
            title: 'Diagnostic Intake',
            desc: 'Visual & computerized inspection at our Porabari Bazar bay with transparent cost estimation.'
        },
        {
            step: '02',
            title: 'Specialist Execution',
            desc: `Hands-on restoration using ${service.baySpec.toLowerCase()} and genuine OEM-grade materials.`
        },
        {
            step: '03',
            title: 'Quality Verification',
            desc: 'Multi-point supervisor sign-off and road/functional testing before handover.'
        }
    ];

    return (
        <>
            <Head>
                <title>{`${service.title} — Bismillah Automobile & Servicing Center`}</title>
                <meta name="description" content={service.description} />
            </Head>

            <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    {/* Top Breadcrumb & Compact Service Switcher */}
                    <div className="border-b border-border bg-muted/30">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-primary transition-colors"
                                >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    <span>Home</span>
                                </Link>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-muted-foreground">Services</span>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="font-semibold text-foreground">{service.title}</span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {WORKSHOP_SERVICES.map((item) => {
                                    const active = item.slug === service.slug;
                                    return (
                                        <Link
                                            key={item.slug}
                                            href={`/services/${item.slug}`}
                                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                                                active
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'bg-card text-muted-foreground border border-border hover:text-foreground hover:border-primary/40'
                                            }`}
                                        >
                                            {iconMap[item.iconName]}
                                            <span>{item.title}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Dedicated Service Details Showcase (2-Column Editorial Product/Service View) */}
                    <section className="py-10 sm:py-14 bg-background border-b border-border">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                                {/* Left: Interactive Photo Gallery */}
                                <div className="lg:col-span-7 space-y-4">
                                    <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-border bg-muted shadow-sm">
                                        <img
                                            src={allPhotos[activePhotoIdx].url}
                                            alt={allPhotos[activePhotoIdx].caption}
                                            className="w-full h-full object-cover object-center transition-all duration-300"
                                        />
                                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                                            <Badge className="bg-background/90 backdrop-blur-md text-foreground border border-border hover:bg-background font-semibold text-xs px-3 py-1 shadow-xs">
                                                {allPhotos[activePhotoIdx].caption}
                                            </Badge>
                                            <Badge className="bg-primary text-primary-foreground font-semibold text-xs px-3 py-1 shadow-xs">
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
                                                className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                                                    activePhotoIdx === idx
                                                        ? 'border-primary ring-2 ring-primary/20'
                                                        : 'border-border opacity-75 hover:opacity-100'
                                                }`}
                                            >
                                                <img
                                                    src={photo.url}
                                                    alt={photo.caption}
                                                    className="w-full h-full object-cover object-center"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Right: Service Summary & Booking Card */}
                                <div className="lg:col-span-5">
                                    <Card className="border-border bg-card shadow-sm">
                                        <CardContent className="p-6 sm:p-8 space-y-6">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1 h-4 bg-primary rounded-full" />
                                                    <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                                                        {service.subtitle}
                                                    </span>
                                                </div>

                                                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
                                                    {service.title}
                                                </h1>

                                                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                                                    {service.description}
                                                </p>
                                            </div>

                                            <Separator />

                                            {/* Key Specs Grid */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-3.5 rounded-xl bg-muted/50 border border-border/70 space-y-1">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <Clock className="w-3.5 h-3.5 text-primary" />
                                                        <span>Turnaround</span>
                                                    </div>
                                                    <div className="text-sm font-bold text-foreground">
                                                        {service.turnaround}
                                                    </div>
                                                </div>

                                                <div className="p-3.5 rounded-xl bg-muted/50 border border-border/70 space-y-1">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                                                        <span>Assurance</span>
                                                    </div>
                                                    <div className="text-sm font-bold text-foreground">
                                                        {service.warranty}
                                                    </div>
                                                </div>

                                                <div className="p-3.5 rounded-xl bg-muted/50 border border-border/70 space-y-1">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <Wrench className="w-3.5 h-3.5 text-primary" />
                                                        <span>Bay Standard</span>
                                                    </div>
                                                    <div className="text-sm font-bold text-foreground">
                                                        {service.baySpec}
                                                    </div>
                                                </div>

                                                <div className="p-3.5 rounded-xl bg-muted/50 border border-border/70 space-y-1">
                                                    <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                        <Car className="w-3.5 h-3.5 text-primary" />
                                                        <span>Vehicles</span>
                                                    </div>
                                                    <div className="text-sm font-bold text-foreground">
                                                        {service.vehicleScope}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="space-y-3 pt-1">
                                                <Button
                                                    size="lg"
                                                    onClick={scrollToBooking}
                                                    className="w-full rounded-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm shadow-sm cursor-pointer flex items-center justify-center gap-2"
                                                >
                                                    <Wrench className="w-4 h-4" />
                                                    <span>Book {service.title} Appointment</span>
                                                    <ArrowRight className="w-4 h-4" />
                                                </Button>

                                                <Button
                                                    size="lg"
                                                    variant="outline"
                                                    asChild
                                                    className="w-full rounded-full h-11 bg-background hover:bg-muted text-foreground border-border font-semibold text-sm cursor-pointer flex items-center justify-center gap-2"
                                                >
                                                    <a href="tel:+8801723955460">
                                                        <Phone className="w-4 h-4 text-primary" />
                                                        <span>Call Workshop: 01723-955460</span>
                                                    </a>
                                                </Button>
                                            </div>

                                            <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground border-t border-border">
                                                <span className="flex items-center gap-1.5 font-medium text-foreground">
                                                    <MapPin className="w-3.5 h-3.5 text-primary" />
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
                    <section className="py-14 sm:py-16 bg-muted/20 border-b border-border">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                            {/* 3-Step Workflow */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {processSteps.map((item) => (
                                    <Card key={item.step} className="border-border bg-card shadow-xs">
                                        <CardContent className="p-6 space-y-2">
                                            <span className="text-xs font-mono font-bold text-primary">
                                                STEP {item.step}
                                            </span>
                                            <h3 className="text-base font-bold text-foreground">
                                                {item.title}
                                            </h3>
                                            <p className="text-sm text-muted-foreground leading-relaxed">
                                                {item.desc}
                                            </p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            {/* Checklist & Equipment + FAQs */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                                <Card className="lg:col-span-7 border-border bg-card shadow-xs">
                                    <CardHeader className="pb-4 border-b border-border">
                                        <CardTitle className="text-lg sm:text-xl font-extrabold text-foreground">
                                            What Is Included In {service.title}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-4">
                                        {service.includedChecks.map((check, idx) => (
                                            <div key={idx} className="flex items-start gap-3">
                                                <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                                                    <CheckCircle2 className="w-4 h-4" />
                                                </div>
                                                <p className="text-sm text-foreground leading-relaxed">
                                                    {check}
                                                </p>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>

                                <div className="lg:col-span-5 space-y-6">
                                    <Card className="border-border bg-card shadow-xs">
                                        <CardHeader className="pb-3 border-b border-border">
                                            <CardTitle className="text-base font-extrabold text-foreground">
                                                Equipment & Tools
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="pt-4 space-y-2.5">
                                            {service.equipment.map((eq, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center gap-2.5 p-3 rounded-xl bg-muted/40 border border-border/70 text-sm font-medium text-foreground"
                                                >
                                                    <Wrench className="w-4 h-4 text-primary shrink-0" />
                                                    <span>{eq}</span>
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>

                                    <Card className="border-border bg-card shadow-xs">
                                        <CardHeader className="pb-3 border-b border-border">
                                            <CardTitle className="text-base font-extrabold text-foreground">
                                                Frequently Asked Questions
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="pt-4 space-y-3">
                                            {service.faqs.map((faq, idx) => {
                                                const isOpen = openFaqIdx === idx;
                                                return (
                                                    <div
                                                        key={idx}
                                                        className="rounded-xl border border-border bg-muted/30 overflow-hidden"
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                                                            className="w-full p-3.5 text-left flex items-center justify-between gap-2 text-sm font-semibold text-foreground hover:text-primary transition-colors cursor-pointer"
                                                        >
                                                            <span>{faq.q}</span>
                                                            <ChevronDown
                                                                className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform ${
                                                                    isOpen ? 'rotate-180 text-primary' : ''
                                                                }`}
                                                            />
                                                        </button>
                                                        {isOpen && (
                                                            <div className="px-3.5 pb-3.5 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-2.5">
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

                <Footer onSelectBookingMode={handleSelectBookingMode} />
            </div>
        </>
    );
}
