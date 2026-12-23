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
            className="bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-10 font-sans sm:py-20"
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
                <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-9 sm:gap-5 md:flex-row md:items-end md:gap-8">
                    <div className="max-w-2xl">
                        <p className="text-primary mb-1.5 text-xs font-extrabold tracking-[0.14em] uppercase sm:mb-2 sm:text-sm">Browse by category</p>
                        <h2 id="departments-heading" className="text-[1.5rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                            Shop parts &amp; vehicles by department
                        </h2>
                        <p className="text-muted-foreground mt-2 text-sm leading-6 sm:mt-3 sm:text-base sm:leading-7">
                            Choose a department to find products, compare details and explore the catalog.
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        asChild
                        className="text-foreground hover:bg-card h-10 shrink-0 self-start rounded-xl px-2.5 text-sm font-bold sm:h-11 sm:px-3 md:self-auto"
                    >
                        <Link href="/products">
                            Explore full catalog <ArrowUpRight className="text-primary size-4" aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-left sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
                    {categories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                            <Link
                                key={cat.title}
                                href={cat.href}
                                className="group bg-card focus-visible:ring-primary flex h-full min-w-0 flex-col rounded-2xl border-0 p-3.5 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] transition-shadow duration-200 outline-none hover:shadow-[0_12px_28px_-14px_rgba(15,23,42,0.22)] focus-visible:ring-2 focus-visible:ring-offset-4 motion-reduce:transition-none sm:rounded-3xl sm:p-6"
                            >
                                <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5 sm:gap-3">
                                    <span
                                        className="bg-primary/7 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-14 sm:rounded-2xl"
                                        aria-hidden="true"
                                    >
                                        <Icon className="size-5 sm:size-6" strokeWidth={1.75} />
                                    </span>
                                    <span className="bg-muted/70 text-muted-foreground truncate rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums sm:px-3 sm:py-1.5 sm:text-sm">
                                        {cat.count} {cat.count === 1 ? 'item' : 'items'}
                                    </span>
                                </div>
                                <h3 className="text-foreground group-hover:text-primary line-clamp-2 text-[14.5px] leading-snug font-extrabold tracking-tight transition-colors motion-reduce:transition-none sm:line-clamp-none sm:text-xl sm:leading-7">
                                    {cat.title}
                                </h3>
                                <p className="text-muted-foreground mt-1.5 mb-3 line-clamp-2 text-xs leading-[1.45] sm:mt-3 sm:mb-5 sm:line-clamp-none sm:text-sm sm:leading-6">
                                    {cat.summary}
                                </p>
                                <div className="mt-auto hidden flex-wrap gap-2 sm:flex">
                                    {cat.brands.slice(0, 3).map((brand) => (
                                        <span
                                            key={brand}
                                            className="bg-muted/60 text-muted-foreground max-w-full rounded-lg px-2.5 py-1 text-xs leading-5 font-medium break-words"
                                        >
                                            {brand}
                                        </span>
                                    ))}
                                </div>
                                <div className="mt-auto flex min-h-8 items-center justify-between gap-2 pt-2 text-xs font-bold sm:mt-6 sm:min-h-11 sm:gap-3 sm:pt-0 sm:text-sm">
                                    <span className="truncate sm:hidden">Browse</span>
                                    <span className="hidden sm:inline">Browse category</span>
                                    <span
                                        className="bg-muted/70 text-foreground group-hover:bg-primary group-hover:text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full transition-colors motion-reduce:transition-none sm:size-11"
                                        aria-hidden="true"
                                    >
                                        <ArrowUpRight className="size-3.5 sm:size-5" />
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
