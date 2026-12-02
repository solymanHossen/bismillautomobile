import { Link } from '@inertiajs/react';
import { ArrowRight, Car, Droplet, Filter, Layers, Package, Wrench, Zap, type LucideIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';

interface SparePartsProps {
    products?: AutoProduct[];
}

function resolveCategoryIcon(category: string): LucideIcon {
    const c = category.toLowerCase();
    if (c.includes('lubricant') || c.includes('oil') || c.includes('fluid') || c.includes('coolant')) {
        return Droplet;
    }
    if (c.includes('filter') || c.includes('filtration')) {
        return Filter;
    }
    if (c.includes('brak') || c.includes('suspension') || c.includes('steering')) {
        return Layers;
    }
    if (c.includes('battery') || c.includes('electrical') || c.includes('ignition')) {
        return Zap;
    }
    if (c.includes('transmission') || c.includes('gearbox') || c.includes('engine')) {
        return Wrench;
    }
    return Package;
}

export function SpareParts({ products }: SparePartsProps) {
    const categories = useMemo(() => {
        const source = products && products.length > 0 ? products : AUTO_PRODUCTS;
        const partItems = source.filter((p) => (p.itemType ?? 'part') === 'part');
        const carItems = source.filter((p) => p.itemType === 'car');

        const map = new Map<
            string,
            {
                title: string;
                href: string;
                brands: string[];
                count: number;
                icon: LucideIcon;
                summary: string;
            }
        >();

        for (const item of partItems) {
            const existing = map.get(item.category);
            if (!existing) {
                map.set(item.category, {
                    title: item.category,
                    href: `/products?category=${encodeURIComponent(item.category)}`,
                    brands: [item.brand],
                    count: 1,
                    icon: resolveCategoryIcon(item.category),
                    summary: `Genuine ${item.category.toLowerCase()} stocked with verified warranty.`,
                });
            } else {
                existing.count += 1;
                if (!existing.brands.includes(item.brand)) {
                    existing.brands.push(item.brand);
                }
            }
        }

        const result = Array.from(map.values()).slice(0, carItems.length > 0 ? 3 : 4);

        if (carItems.length > 0) {
            result.push({
                title: 'Cars (New & Reconditioned)',
                href: '/products?type=car',
                brands: Array.from(new Set(carItems.map((c) => c.brand))).slice(0, 3),
                count: carItems.length,
                icon: Car,
                summary: 'Inspected brand-new, reconditioned, and used vehicles ready for sale.',
            });
        }

        return result;
    }, [products]);

    if (categories.length === 0) return null;

    return (
        <section id="parts" className="text-foreground border-border/70 relative overflow-hidden border-b py-16 font-sans sm:py-24">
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
                {/* Distinct Category Explorer Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-2 text-left">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary h-4 w-1 rounded-full" />
                            <span className="text-primary text-xs font-semibold tracking-widest uppercase">
                                Browse By Category
                            </span>
                        </div>
                        <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Shop Parts &amp; Vehicles by Department
                        </h2>
                        <p className="text-muted-foreground text-sm sm:text-base">
                            Jump directly to a category to filter genuine OEM parts, fluids, and inspected cars.
                        </p>
                    </div>

                    <Button variant="outline" size="sm" asChild className="h-9 self-start rounded-full px-4 text-xs font-semibold sm:self-auto">
                        <Link href="/products" className="gap-1.5">
                            Explore Full Catalog
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                </div>

                {/* 4-Column Category Cards */}
                <div className="grid grid-cols-1 gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
                    {categories.map((cat, idx) => {
                        const Icon = cat.icon;
                        const numberLabel = String(idx + 1).padStart(2, '0');

                        return (
                            <Link key={cat.title} href={cat.href} className="group block h-full">
                                <Card className="bg-card/95 border-border/65 flex h-full flex-col justify-between overflow-hidden rounded-2xl border shadow-[0_8px_24px_-12px_rgba(0,0,0,0.08)] backdrop-blur-xl transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/35 group-hover:shadow-[0_22px_44px_-14px_color-mix(in_oklch,var(--primary)_18%,transparent),0_8px_18px_-8px_rgba(0,0,0,0.08)]">
                                    <div className="flex flex-1 flex-col">
                                        <CardHeader className="space-y-4 p-5 pb-3">
                                            <div className="flex items-center justify-between">
                                                <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-sm">
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="secondary" className="font-mono text-[10px] font-bold">
                                                        {cat.count} {cat.count === 1 ? 'Item' : 'Items'}
                                                    </Badge>
                                                    <span className="text-muted-foreground/60 font-mono text-xs font-bold">
                                                        {numberLabel}
                                                    </span>
                                                </div>
                                            </div>
                                            <h3 className="text-foreground group-hover:text-primary text-[17px] leading-snug font-extrabold tracking-tight transition-colors">
                                                {cat.title}
                                            </h3>
                                        </CardHeader>

                                        <CardContent className="flex flex-1 flex-col justify-between gap-4 px-5 pb-5">
                                            <p className="text-muted-foreground text-[13.5px] leading-relaxed">
                                                {cat.summary}
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {cat.brands.slice(0, 3).map((brand) => (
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
                                        <div className="flex w-full items-center justify-between text-xs font-bold tracking-wide text-foreground transition-colors group-hover:text-primary">
                                            <span>Browse Category</span>
                                            <span className="border-border/70 bg-background text-foreground group-hover:border-primary/30 group-hover:bg-primary group-hover:text-primary-foreground flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-300">
                                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                            </span>
                                        </div>
                                    </CardFooter>
                                </Card>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
