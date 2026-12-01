import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Car,
    Clock,
    Cog,
    Cpu,
    Droplets,
    Gauge,
    Hammer,
    RotateCcw,
    Search,
    ShieldCheck,
    Sparkles,
    SprayCan,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface ServicesIndexProps {
    services?: ServiceDetail[];
}

type CategoryFilter = 'all' | 'body-paint' | 'mechanical' | 'detailing';
type TurnaroundFilter = 'all' | 'same-day' | 'multi-day';

function renderServiceIcon(iconName: string) {
    const props = { className: 'h-5 w-5 text-primary', strokeWidth: 2 };
    switch (iconName) {
        case 'hammer':
            return <Hammer {...props} />;
        case 'spray-can':
            return <SprayCan {...props} />;
        case 'cpu':
            return <Cpu {...props} />;
        case 'cog':
            return <Cog {...props} />;
        case 'droplets':
            return <Droplets {...props} />;
        case 'car':
            return <Car {...props} />;
        case 'shield-check':
            return <ShieldCheck {...props} />;
        case 'sparkles':
            return <Sparkles {...props} />;
        case 'gauge':
            return <Gauge {...props} />;
        default:
            return <Wrench {...props} />;
    }
}

function getServiceCategory(service: ServiceDetail): Exclude<CategoryFilter, 'all'> {
    const haystack = `${service.slug} ${service.title} ${service.subtitle} ${service.iconName}`.toLowerCase();
    if (haystack.includes('dent') || haystack.includes('paint') || haystack.includes('body')) {
        return 'body-paint';
    }
    if (haystack.includes('wash') || haystack.includes('foam') || haystack.includes('detail') || haystack.includes('clean')) {
        return 'detailing';
    }
    return 'mechanical';
}

export default function ServicesIndex({ services = WORKSHOP_SERVICES }: ServicesIndexProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [category, setCategory] = useState<CategoryFilter>('all');
    const [turnaround, setTurnaround] = useState<TurnaroundFilter>('all');

    const handleSelectBookingMode = () => {
        router.visit('/#booking');
    };

    const filteredServices = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return services.filter((service) => {
            const matchesSearch =
                !q ||
                service.title.toLowerCase().includes(q) ||
                service.subtitle.toLowerCase().includes(q) ||
                service.description.toLowerCase().includes(q) ||
                service.baySpec.toLowerCase().includes(q) ||
                service.vehicleScope.toLowerCase().includes(q);

            const matchesCategory = category === 'all' || getServiceCategory(service) === category;

            const isSameDay =
                service.turnaround.toLowerCase().includes('same day') ||
                service.turnaround.toLowerCase().includes('minute') ||
                service.turnaround.toLowerCase().includes('hour');

            const matchesTurnaround =
                turnaround === 'all' ||
                (turnaround === 'same-day' && isSameDay) ||
                (turnaround === 'multi-day' && !isSameDay);

            return matchesSearch && matchesCategory && matchesTurnaround;
        });
    }, [services, searchQuery, category, turnaround]);

    const hasActiveFilters = searchQuery.trim() !== '' || category !== 'all' || turnaround !== 'all';

    const resetFilters = () => {
        setSearchQuery('');
        setCategory('all');
        setTurnaround('all');
    };

    return (
        <>
            <Head>
                <title>Workshop Services — Bismillah Automobile &amp; Servicing Center</title>
                <meta
                    name="description"
                    content="Explore all automotive servicing divisions at Bismillah Automobile in Porabari Bazar, Gazipur — Dent Repair, Oven Bake Paint, Engine ECU & Overhaul, Gearbox ATF, and Hydraulic Car Wash."
                />
            </Head>

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    {/* Top Breadcrumb */}
                    <div className="border-border bg-muted/30 border-b">
                        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <Link
                                    href="/"
                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 font-medium transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>Home</span>
                                </Link>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-foreground font-semibold">Services</span>
                            </div>

                            <Button variant="outline" size="sm" asChild className="rounded-full">
                                <Link href="/rent-car" className="gap-1.5">
                                    <Car className="h-3.5 w-3.5 text-primary" />
                                    <span>Explore Rent Car</span>
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {/* Hero Header */}
                    <section className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8 lg:pt-14">
                        <div className="max-w-2xl space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="bg-primary h-4 w-1 rounded-full" />
                                <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                                    BISMILLAH AUTOMOBILE WORKSHOP
                                </span>
                            </div>
                            <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                                All Workshop <span className="text-primary">Services.</span>
                            </h1>
                            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                Browse our specialized servicing bays in Porabari Bazar, Gazipur. Filter by division or turnaround time to find the exact care your vehicle needs.
                            </p>
                        </div>

                        {/* Clean shadcn/ui Filter Bar */}
                        <Card className="mt-8 border-border bg-card shadow-xs">
                            <CardContent className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                                <div className="relative w-full lg:max-w-sm">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search dent repair, paint, ECU, CVT..."
                                        className="h-10 pl-10 text-sm"
                                    />
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    {(
                                        [
                                            { id: 'all', label: 'All Services' },
                                            { id: 'body-paint', label: 'Body & Paint' },
                                            { id: 'mechanical', label: 'Engine & Gearbox' },
                                            { id: 'detailing', label: 'Wash & Detailing' },
                                        ] as const
                                    ).map((tab) => (
                                        <Button
                                            key={tab.id}
                                            size="sm"
                                            variant={category === tab.id ? 'default' : 'outline'}
                                            onClick={() => setCategory(tab.id)}
                                            className="h-9 rounded-full px-4 text-xs font-semibold sm:text-sm"
                                        >
                                            {tab.label}
                                        </Button>
                                    ))}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Select value={turnaround} onValueChange={(v) => setTurnaround(v as TurnaroundFilter)}>
                                        <SelectTrigger className="h-9 w-[165px] text-xs sm:text-sm">
                                            <SelectValue placeholder="Turnaround" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Turnarounds</SelectItem>
                                            <SelectItem value="same-day">Same Day / Express</SelectItem>
                                            <SelectItem value="multi-day">Multi-Day Overhaul</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {hasActiveFilters && (
                                        <Button variant="ghost" size="sm" onClick={resetFilters} className="h-9 gap-1.5 text-xs">
                                            <RotateCcw className="h-3.5 w-3.5" />
                                            <span>Reset</span>
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    {/* Services Grid */}
                    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                        <div className="mb-5 flex items-center justify-between text-xs text-muted-foreground sm:text-sm">
                            <span>
                                Showing <strong className="text-foreground">{filteredServices.length}</strong> of{' '}
                                <strong className="text-foreground">{services.length}</strong> active services
                            </span>
                        </div>

                        {filteredServices.length === 0 ? (
                            <Card className="border-border bg-card py-16 text-center shadow-xs">
                                <CardContent className="space-y-4">
                                    <p className="text-base font-semibold text-foreground">No workshop services match your filter.</p>
                                    <p className="text-sm text-muted-foreground">Try clearing your search or choosing another category.</p>
                                    <Button onClick={resetFilters} variant="outline" className="rounded-full">
                                        Reset All Filters
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {filteredServices.map((service) => (
                                    <Card
                                        key={service.slug}
                                        className="group flex flex-col justify-between overflow-hidden rounded-3xl border-border bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                                    >
                                        <div>
                                            <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                                                <img
                                                    src={service.heroImage}
                                                    alt={service.title}
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                                <Badge className="bg-background/90 text-foreground backdrop-blur-md absolute top-3.5 left-3.5 gap-1.5 border-0 shadow-xs">
                                                    <Clock className="h-3 w-3 text-primary" />
                                                    <span>{service.turnaround}</span>
                                                </Badge>
                                            </div>

                                            <CardHeader className="space-y-3 pb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-primary/10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl p-2">
                                                        {service.iconImage ? (
                                                            <img
                                                                src={service.iconImage}
                                                                alt={service.title}
                                                                className="h-full w-full object-contain"
                                                            />
                                                        ) : (
                                                            renderServiceIcon(service.iconName)
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <CardTitle className="truncate text-lg font-extrabold">{service.title}</CardTitle>
                                                        <CardDescription className="truncate text-xs font-medium">{service.subtitle}</CardDescription>
                                                    </div>
                                                </div>
                                            </CardHeader>

                                            <CardContent className="space-y-3 pt-0">
                                                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                                                    {service.description}
                                                </p>
                                                <Separator />
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    <Badge variant="secondary" className="font-medium">
                                                        {service.baySpec}
                                                    </Badge>
                                                    <Badge variant="outline" className="font-medium">
                                                        {service.warranty}
                                                    </Badge>
                                                </div>
                                            </CardContent>
                                        </div>

                                        <CardFooter className="pt-2 pb-6">
                                            <Button asChild className="h-10 w-full rounded-full font-semibold">
                                                <Link href={`/services/${service.slug}`} className="flex items-center justify-center gap-2">
                                                    <span>View Service &amp; Book</span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                <Footer />
            </div>
        </>
    );
}
