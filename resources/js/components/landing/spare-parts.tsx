import { Link } from '@inertiajs/react';
import { ArrowRight, Droplet, Filter, Layers, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';

interface SparePartsProps {
    onSelectBookingMode: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function SpareParts({ onSelectBookingMode }: SparePartsProps) {
    const parts = [
        {
            title: 'Synthetic Lubricants & Coolant',
            desc: 'Toyota OEM, Mobil 1, Castrol, and Liqui Moly synthetic motor oils, CVT/ATF fluids, and long-life coolants.',
            brands: ['Toyota Genuine', 'Mobil 1', 'Castrol'],
            icon: Droplet,
        },
        {
            title: 'Filtration Systems',
            desc: 'Authentic Denso and Vic micron oil filters, high-flow engine air filters, and activated charcoal cabin AC filters.',
            brands: ['Denso', 'Vic', 'JS Asakashi'],
            icon: Filter,
        },
        {
            title: 'Braking & Suspension',
            desc: 'Akebono ceramic brake pads, slotted disc rotors, KYB gas struts, and heavy-duty 555 Japan suspension ball joints.',
            brands: ['Akebono', 'KYB', '555 Japan'],
            icon: Layers,
        },
        {
            title: 'Batteries & Ignition',
            desc: 'Hamko, Lucas, and Volta sealed maintenance-free batteries paired with high-performance NGK Iridium spark plugs.',
            brands: ['Hamko', 'Lucas', 'NGK Iridium'],
            icon: Zap,
        },
    ];

    const handleInquiry = (partName: string) => {
        onSelectBookingMode('workshop', `Spare Part: ${partName}`);
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    return (
        <section id="parts" className="text-foreground border-border/70 relative overflow-hidden border-b py-16 font-sans sm:py-24">
            {/* Soft Primary-Tinted Ambient Gradient */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 3.5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 85% 20%, color-mix(in oklch, var(--primary) 6%, transparent) 0%, transparent 45%), radial-gradient(circle at 12% 80%, color-mix(in oklch, var(--primary) 5%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                {/* Signature Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-2 text-left">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary h-4 w-1 rounded-full" />
                            <span className="text-primary text-xs font-semibold tracking-widest uppercase">
                                100% Genuine Inventory
                            </span>
                        </div>
                        <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Authentic Spare Parts &amp; Fluids
                        </h2>
                        <p className="text-muted-foreground text-sm sm:text-base">
                            Factory-sealed lubricants, filters, brakes &amp; suspension with transparent warranties.
                        </p>
                    </div>

                    <Button variant="outline" size="sm" asChild className="h-9 self-start rounded-full px-4 text-xs font-semibold sm:self-auto">
                        <Link href="/products" className="gap-1.5">
                            Browse Parts Catalog
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                </div>

                {/* 4-Column Clean Elevated Cards */}
                <div className="grid grid-cols-1 gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
                    {parts.map((item, idx) => {
                        const Icon = item.icon;
                        const numberLabel = String(idx + 1).padStart(2, '0');

                        return (
                            <Card
                                key={idx}
                                className="bg-card/95 border-border/65 group flex h-full flex-col justify-between overflow-hidden rounded-2xl border shadow-[0_8px_24px_-12px_rgba(0,0,0,0.08)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_22px_44px_-14px_color-mix(in_oklch,var(--primary)_18%,transparent),0_8px_18px_-8px_rgba(0,0,0,0.08)]"
                            >
                                <div className="flex flex-1 flex-col">
                                    <CardHeader className="space-y-4 p-5 pb-3">
                                        <div className="flex items-center justify-between">
                                            <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-sm">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <span className="text-muted-foreground/60 font-mono text-xs font-bold">
                                                {numberLabel}
                                            </span>
                                        </div>
                                        <h3 className="text-foreground group-hover:text-primary text-[17px] leading-snug font-extrabold tracking-tight transition-colors">
                                            {item.title}
                                        </h3>
                                    </CardHeader>

                                    <CardContent className="flex flex-1 flex-col justify-between gap-4 px-5 pb-5">
                                        <p className="text-muted-foreground text-[13.5px] leading-relaxed">
                                            {item.desc}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {item.brands.map((brand) => (
                                                <span
                                                    key={brand}
                                                    className="border-border/70 bg-muted/45 text-foreground/90 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                                                >
                                                    {brand}
                                                </span>
                                            ))}
                                        </div>
                                    </CardContent>
                                </div>

                                <CardFooter className="border-border/50 bg-muted/20 border-t px-5 py-3.5">
                                    <button
                                        type="button"
                                        onClick={() => handleInquiry(item.title)}
                                        className="group/btn flex w-full cursor-pointer items-center justify-between text-xs font-bold tracking-wide text-foreground transition-colors hover:text-primary"
                                    >
                                        <span>Check Part Stock</span>
                                        <span className="border-border/70 bg-background text-foreground group-hover:border-primary/30 group-hover:bg-primary group-hover:text-primary-foreground flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-300">
                                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                                        </span>
                                    </button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
