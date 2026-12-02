import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Award, Car, CheckCircle2, MapPin, PackageCheck, ShieldCheck, Users, Wrench } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function AboutPage() {
    const handleSelectBookingMode = () => {
        router.visit('/services');
    };

    const divisions = [
        {
            icon: Wrench,
            title: 'Master Automotive Workshop',
            desc: 'Full-spectrum mechanical & body care in Porabari Bazar, Gazipur—covering denting & chassis alignment, computerized oven-bake painting, engine & gearbox rebuilding, suspension, and detailing.',
            href: '/services',
            cta: 'Explore Services',
        },
        {
            icon: Car,
            title: 'Sky Net Rent A Car',
            desc: 'Chauffeur-driven Private Cars (Allion, Premio, Axio), 7–8 seater Noah/Voxy microbuses, and 11–14 seater HiAce commuter vans inspected in-house before every departure.',
            href: '/rent-car',
            cta: 'Browse Rental Fleet',
        },
        {
            icon: PackageCheck,
            title: 'Genuine Parts & Fluids Counter',
            desc: 'Factory-sealed synthetic motor oils, Denso/Vic filtration, Akebono ceramic brake pads, KYB shock absorbers, and NGK Iridium plugs available in-store and online.',
            href: '/products',
            cta: 'Shop Genuine Parts',
        },
    ];

    const values = [
        'In-house workshop inspection before every rental dispatch',
        'OEM paint-code matching & sealed oven-bake curing booth',
        'Transparent pricing with digital job cards & order tracking',
        '100% genuine, factory-sealed lubricants and spare parts',
        'Experienced highway chauffeurs for corporate & family travel',
        'Direct leadership oversight by Md. Arif Billah & Md. Foysal Ahmed',
    ];

    return (
        <>
            <Head>
                <title>About Us — Bismillah Automobile &amp; Servicing Center | Sky Net Rent A Car</title>
                <meta
                    name="description"
                    content="Learn about Bismillah Automobile & Servicing Center and Sky Net Rent A Car in Porabari Bazar, Gazipur — master automotive servicing, genuine spare parts, and executive car rental."
                />
            </Head>

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    {/* Hero Banner */}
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
                                    'radial-gradient(circle at 82% 20%, color-mix(in oklch, var(--primary) 7%, transparent) 0%, transparent 45%)',
                            }}
                        />

                        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                                <div className="space-y-5 lg:col-span-7">
                                    <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                                        About Bismillah Automobile
                                    </span>
                                    <h1 className="text-foreground text-3xl leading-tight font-black tracking-tight sm:text-5xl">
                                        Dual-Division Automotive Excellence in <span className="text-primary">Gazipur.</span>
                                    </h1>
                                    <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed sm:text-base">
                                        Located at Porabari Bazar along the Dhaka–Mymensingh Highway, Bismillah Automobile &amp; Servicing Center
                                        and Sky Net Rent A Car operate under one unified standard: precision mechanical craftsmanship,
                                        authentic factory-sealed parts, and dependable chauffeur-driven mobility.
                                    </p>

                                    <div className="flex flex-wrap items-center gap-3 pt-1">
                                        <Button asChild size="lg" className="h-11 rounded-full px-6 text-sm font-semibold">
                                            <Link href="/services" className="gap-2">
                                                <span>Explore Workshop</span>
                                                <ArrowRight className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                        <Button asChild variant="outline" size="lg" className="h-11 rounded-full px-6 text-sm font-semibold">
                                            <Link href="/contact">Contact Our Team</Link>
                                        </Button>
                                    </div>
                                </div>

                                <div className="lg:col-span-5">
                                    <div className="overflow-hidden rounded-3xl shadow-[0_24px_54px_-14px_rgba(0,0,0,0.14)]">
                                        <img
                                            src="/images/hero-showroom-workshop.webp"
                                            alt="Bismillah Automobile & Sky Net Rent A Car"
                                            className="aspect-[16/10] w-full object-cover object-right"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 3 Core Divisions */}
                    <section className="relative overflow-hidden py-16 sm:py-20">
                        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                            <div className="space-y-1.5 text-left">
                                <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">What We Do</span>
                                <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                                    Three Integrated Divisions Under One Roof
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                {divisions.map((item, idx) => {
                                    const Icon = item.icon;
                                    return (
                                        <Card
                                            key={idx}
                                            className="bg-card/95 group flex h-full flex-col justify-between rounded-3xl border-0 p-6 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08),0_2px_10px_-3px_rgba(0,0,0,0.04)] backdrop-blur-xl transition-all duration-500 hover:shadow-[0_26px_56px_-14px_rgba(0,0,0,0.14)]"
                                        >
                                            <CardContent className="space-y-4 p-0">
                                                <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex h-12 w-12 items-center justify-center rounded-2xl transition-colors duration-300">
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                                <h3 className="text-foreground text-lg font-extrabold tracking-tight">{item.title}</h3>
                                                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                                            </CardContent>

                                            <div className="pt-6">
                                                <Link
                                                    href={item.href}
                                                    className="text-primary inline-flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase hover:underline"
                                                >
                                                    <span>{item.cta}</span>
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Leadership & Standards */}
                    <section className="relative overflow-hidden py-16 sm:py-20">
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(135deg, color-mix(in oklch, var(--primary) 3.5%, var(--background)) 0%, var(--background) 55%, color-mix(in oklch, var(--primary) 4%, var(--background)) 100%)',
                            }}
                        />

                        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                                <Card className="bg-card/95 rounded-3xl border-0 p-7 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)] lg:col-span-5">
                                    <CardContent className="space-y-5 p-0">
                                        <div className="bg-primary/10 text-primary flex h-11 w-11 items-center justify-center rounded-2xl">
                                            <Users className="h-5 w-5" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                                                Leadership &amp; Roots
                                            </span>
                                            <h3 className="text-foreground text-2xl font-extrabold tracking-tight">
                                                Built on Hands-On Accountability
                                            </h3>
                                        </div>
                                        <p className="text-muted-foreground text-sm leading-relaxed">
                                            Led by proprietors <strong className="text-foreground">Md. Arif Billah</strong> and{' '}
                                            <strong className="text-foreground">Md. Foysal Ahmed</strong>, every vehicle that enters our
                                            Porabari Bazar facility—whether for accident restoration, routine servicing, or highway rental—is
                                            checked directly for safety, authenticity, and finish quality.
                                        </p>
                                        <div className="bg-muted/45 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold text-foreground">
                                            <MapPin className="text-primary h-4 w-4 shrink-0" />
                                            <span>Porabari Bazar, Gazipur, Bangladesh</span>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-card/95 rounded-3xl border-0 p-7 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)] lg:col-span-7">
                                    <CardContent className="space-y-5 p-0">
                                        <div className="flex items-center gap-2.5">
                                            <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-2xl">
                                                <Award className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                                                    Our Commitment
                                                </span>
                                                <h3 className="text-foreground text-xl font-extrabold tracking-tight">
                                                    Why Drivers &amp; Corporates Choose Us
                                                </h3>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {values.map((val, idx) => (
                                                <div
                                                    key={idx}
                                                    className="bg-muted/40 flex items-start gap-2.5 rounded-2xl p-3.5 text-xs leading-relaxed font-medium text-foreground/90"
                                                >
                                                    <CheckCircle2 className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                                                    <span>{val}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                                            <ShieldCheck className="h-4 w-4 text-emerald-600" />
                                            <span>Open daily 8:00 AM – 9:00 PM with 24/7 hotline support.</span>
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
