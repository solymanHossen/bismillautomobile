import { Button } from '@/components/ui/button';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Car, CircleDot, Droplet, Filter, Layers, Package, Wrench, Zap, type LucideIcon } from 'lucide-react';
import { useMemo } from 'react';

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
    if (c.includes('brak')) return CircleDot;
    if (c.includes('suspension') || c.includes('steering')) {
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
        const source = products ?? AUTO_PRODUCTS;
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
                    summary: `Explore ${item.category.toLowerCase()} and compare product details.`,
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
                title: 'Vehicles for Sale',
                href: '/products?type=car',
                brands: Array.from(new Set(carItems.map((c) => c.brand))).slice(0, 3),
                count: carItems.length,
                icon: Car,
                summary: 'Browse available vehicles and compare models, prices and specifications.',
            });
        }

        return result;
    }, [products]);

    if (categories.length === 0) return null;

    return (
        <section
            id="parts"
            aria-labelledby="departments-heading"
            className="bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-14 font-sans sm:py-20"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
                style={{
                    background:
                        'radial-gradient(ellipse at 100% 0%, color-mix(in oklch, var(--primary) 3.5%, transparent), transparent 60%), linear-gradient(180deg, transparent, color-mix(in oklch, var(--muted) 50%, transparent))',
                }}
            />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-7 flex flex-col justify-between gap-5 sm:mb-9 md:flex-row md:items-end md:gap-8">
                    <div className="max-w-2xl">
                        <p className="text-primary mb-2 text-sm font-extrabold tracking-[0.14em] uppercase">Browse by category</p>
                        <h2 id="departments-heading" className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                            Shop parts &amp; vehicles by department
                        </h2>
                        <p className="text-muted-foreground mt-3 text-base leading-7">
                            Choose a department to find products, compare details and explore the catalog.
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        asChild
                        className="text-foreground hover:bg-card h-11 shrink-0 self-start rounded-xl px-3 text-sm font-bold md:self-auto"
                    >
                        <Link href="/products">
                            Explore full catalog <ArrowUpRight className="text-primary size-4" aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
                <div className="grid grid-cols-1 gap-5 text-left sm:grid-cols-2 xl:grid-cols-4">
                    {categories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                            <Link
                                key={cat.title}
                                href={cat.href}
                                className="group bg-card focus-visible:ring-primary flex h-full min-w-0 flex-col rounded-3xl border-0 p-5 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] transition-shadow duration-200 outline-none hover:shadow-[0_12px_28px_-14px_rgba(15,23,42,0.22)] focus-visible:ring-2 focus-visible:ring-offset-4 motion-reduce:transition-none sm:p-6"
                            >
                                <div className="mb-5 flex items-center justify-between gap-3">
                                    <span
                                        className="bg-primary/7 text-primary flex size-14 items-center justify-center rounded-2xl"
                                        aria-hidden="true"
                                    >
                                        <Icon className="size-6" strokeWidth={1.75} />
                                    </span>
                                    <span className="bg-muted/70 text-muted-foreground rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums">
                                        {cat.count} {cat.count === 1 ? 'item' : 'items'}
                                    </span>
                                </div>
                                <h3 className="text-foreground group-hover:text-primary text-xl leading-7 font-extrabold tracking-tight transition-colors motion-reduce:transition-none">
                                    {cat.title}
                                </h3>
                                <p className="text-muted-foreground mt-3 mb-5 text-sm leading-6">{cat.summary}</p>
                                <div className="mt-auto flex flex-wrap gap-2">
                                    {cat.brands.slice(0, 3).map((brand) => (
                                        <span
                                            key={brand}
                                            className="bg-muted/60 text-muted-foreground max-w-full rounded-lg px-2.5 py-1 text-xs leading-5 font-medium break-words"
                                        >
                                            {brand}
                                        </span>
                                    ))}
                                </div>
                                <div className="mt-6 flex min-h-11 items-center justify-between gap-3 text-sm font-bold">
                                    <span>Browse category</span>
                                    <span
                                        className="bg-muted/70 text-foreground group-hover:bg-primary group-hover:text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full transition-colors motion-reduce:transition-none"
                                        aria-hidden="true"
                                    >
                                        <ArrowUpRight className="size-5" />
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
