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
            brands: 'Toyota Genuine, Mobil 1, Castrol',
            icon: Droplet,
        },
        {
            title: 'Filtration Systems',
            desc: 'Authentic Denso and Vic micron oil filters, high-flow engine air filters, and activated charcoal cabin AC filters.',
            brands: 'Denso, Vic, JS Asakashi',
            icon: Filter,
        },
        {
            title: 'Braking & Suspension',
            desc: 'Akebono ceramic brake pads, slotted disc rotors, KYB gas struts, and heavy-duty 555 Japan suspension ball joints.',
            brands: 'Akebono, KYB, 555 Japan',
            icon: Layers,
        },
        {
            title: 'Batteries & Ignition',
            desc: 'Hamko, Lucas, and Volta sealed maintenance-free batteries paired with high-performance NGK Iridium spark plugs.',
            brands: 'Hamko, Lucas, NGK Iridium',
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
            {/* Soft Overall Primary-Tinted Premium Gradient Background */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 4.5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 85% 20%, color-mix(in oklch, var(--primary) 6.5%, transparent) 0%, transparent 45%), radial-gradient(circle at 12% 80%, color-mix(in oklch, var(--primary) 5.5%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                {/* Minimal World-Class Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-1.5 text-left">
                        <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                            100% Genuine Inventory
                        </span>
                        <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                            Authentic Spare Parts &amp; Fluids
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            Factory-sealed lubricants, filters, brakes &amp; suspension with transparent warranties.
                        </p>
                    </div>

                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-muted-foreground hover:text-foreground h-9 self-start rounded-full px-3.5 text-xs font-semibold sm:self-auto"
                    >
                        <Link href="/products" className="gap-1.5">
                            Browse Parts Catalog
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                </div>

                {/* 4-Column Borderless Shadow-Driven Cards */}
                <div className="grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
                    {parts.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <Card
                                key={idx}
                                className="bg-card/95 group flex h-full flex-col justify-between overflow-hidden rounded-3xl border-0 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08),0_2px_10px_-3px_rgba(0,0,0,0.04)] backdrop-blur-xl transition-all duration-500 hover:shadow-[0_26px_56px_-14px_rgba(0,0,0,0.14),0_8px_20px_-6px_rgba(0,0,0,0.06)]"
                            >
                                <div>
                                    <CardHeader className="space-y-3.5 p-5 pb-3 sm:p-6 sm:pb-3">
                                        <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex h-12 w-12 items-center justify-center rounded-2xl shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_8px_20px_-4px_color-mix(in_oklch,var(--primary)_40%,transparent)]">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <h3 className="text-foreground group-hover:text-primary text-lg leading-snug font-extrabold tracking-tight transition-colors">
                                            {item.title}
                                        </h3>
                                    </CardHeader>

                                    <CardContent className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-5">
                                        <p className="text-muted-foreground text-[13.5px] leading-relaxed">
                                            {item.desc}
                                        </p>
                                        <div className="bg-muted/45 rounded-2xl px-3.5 py-2.5 text-xs shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
                                            <span className="text-muted-foreground font-medium">Brands: </span>
                                            <span className="text-foreground font-semibold">{item.brands}</span>
                                        </div>
                                    </CardContent>
                                </div>

                                <CardFooter className="bg-muted/[0.22] px-5 py-3.5 sm:px-6">
                                    <button
                                        type="button"
                                        onClick={() => handleInquiry(item.title)}
                                        className="group/btn flex w-full cursor-pointer items-center justify-between text-xs font-bold tracking-wide text-foreground transition-colors hover:text-primary"
                                    >
                                        <span>Check Part Stock</span>
                                        <span className="bg-background text-foreground group-hover:bg-primary group-hover:text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full shadow-[0_3px_10px_-3px_rgba(0,0,0,0.12)] transition-all duration-300 group-hover:shadow-[0_8px_18px_-4px_color-mix(in_oklch,var(--primary)_40%,transparent)]">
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
