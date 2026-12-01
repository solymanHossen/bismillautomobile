import { Head, Link, router } from '@inertiajs/react';
import {
    Car,
    CheckCircle2,
    Package,
    Search,
    ShoppingBag,
    Sparkles,
    Tag,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';

interface ProductsIndexProps {
    products?: AutoProduct[];
}

const CONDITION_LABELS: Record<'all' | 'new' | 'reconditioned' | 'used', string> = {
    all: 'All Conditions',
    new: 'Brand New',
    reconditioned: 'Reconditioned',
    used: 'Used',
};

export default function ProductsIndex({ products }: ProductsIndexProps) {
    const items = products && products.length > 0 ? products : AUTO_PRODUCTS;

    const [itemTypeFilter, setItemTypeFilter] = useState<'all' | 'part' | 'car'>('all');
    const [conditionFilter, setConditionFilter] = useState<'all' | 'new' | 'reconditioned' | 'used'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return items.filter((product) => {
            const type = product.itemType ?? 'part';
            if (itemTypeFilter !== 'all' && type !== itemTypeFilter) {
                return false;
            }
            const cond = product.condition ?? 'new';
            if (conditionFilter !== 'all' && cond !== conditionFilter) {
                return false;
            }
            if (!q) return true;
            return (
                product.name.toLowerCase().includes(q) ||
                product.brand.toLowerCase().includes(q) ||
                product.category.toLowerCase().includes(q) ||
                product.sku.toLowerCase().includes(q) ||
                product.compatibility.toLowerCase().includes(q)
            );
        });
    }, [items, itemTypeFilter, conditionFilter, searchQuery]);

    const partCount = items.filter((p) => (p.itemType ?? 'part') === 'part').length;
    const carCount = items.filter((p) => p.itemType === 'car').length;

    const conditions: ('all' | 'new' | 'reconditioned' | 'used')[] = ['all', 'new', 'reconditioned', 'used'];

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Head title="Auto Parts & Cars Marketplace | Bismillah Automobile" />
            <Header onSelectBookingMode={() => router.visit('/#booking')} />

            <main className="flex-1 py-10 sm:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Hero Banner */}
                    <div className="mb-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="space-y-2">
                                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    Genuine Parts &amp; Verified Cars
                                </div>
                                <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                                    Auto Parts &amp; Vehicles Store
                                </h1>
                                <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                                    Browse genuine OEM spare parts, workshop consumables, and inspected brand-new,
                                    reconditioned, or used vehicles with direct order support.
                                </p>
                            </div>
                            <div className="flex items-center gap-3 self-start md:self-center">
                                <div className="rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-center">
                                    <p className="text-xl font-bold text-foreground">{items.length}</p>
                                    <p className="text-[11px] font-medium text-muted-foreground">Total Listings</p>
                                </div>
                                <div className="rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-center">
                                    <p className="text-xl font-bold text-primary">{partCount}</p>
                                    <p className="text-[11px] font-medium text-muted-foreground">Parts &amp; Fluids</p>
                                </div>
                                <div className="rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-center">
                                    <p className="text-xl font-bold text-foreground">{carCount}</p>
                                    <p className="text-[11px] font-medium text-muted-foreground">Cars</p>
                                </div>
                            </div>
                        </div>

                        {/* Filter Bar */}
                        <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={itemTypeFilter === 'all' ? 'default' : 'ghost'}
                                        className="h-8 gap-1.5 px-3 text-xs sm:text-sm"
                                        onClick={() => setItemTypeFilter('all')}
                                    >
                                        <ShoppingBag className="h-3.5 w-3.5" />
                                        All ({items.length})
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={itemTypeFilter === 'part' ? 'default' : 'ghost'}
                                        className="h-8 gap-1.5 px-3 text-xs sm:text-sm"
                                        onClick={() => setItemTypeFilter('part')}
                                    >
                                        <Wrench className="h-3.5 w-3.5" />
                                        Car Parts ({partCount})
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={itemTypeFilter === 'car' ? 'default' : 'ghost'}
                                        className="h-8 gap-1.5 px-3 text-xs sm:text-sm"
                                        onClick={() => setItemTypeFilter('car')}
                                    >
                                        <Car className="h-3.5 w-3.5" />
                                        Cars ({carCount})
                                    </Button>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                    {conditions.map((cond) => (
                                        <Button
                                            key={cond}
                                            type="button"
                                            size="sm"
                                            variant={conditionFilter === cond ? 'default' : 'outline'}
                                            className="h-8 rounded-full px-3 text-xs"
                                            onClick={() => setConditionFilter(cond)}
                                        >
                                            {CONDITION_LABELS[cond]}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <div className="relative w-full lg:w-72">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search parts, cars, brands, SKU..."
                                    className="h-9 pl-9"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Product Grid */}
                    {filteredProducts.length === 0 ? (
                        <Card className="border-dashed">
                            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                                <Package className="mb-3 h-10 w-10 text-muted-foreground/60" />
                                <h2 className="text-lg font-semibold text-foreground">No matching items found</h2>
                                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                                    Try clearing your search query or switching between Car Parts and Cars filters.
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="mt-4"
                                    onClick={() => {
                                        setItemTypeFilter('all');
                                        setConditionFilter('all');
                                        setSearchQuery('');
                                    }}
                                >
                                    Reset Filters
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredProducts.map((product) => (
                                <Link key={product.slug} href={`/products/${product.slug}`} className="group block h-full">
                                    <Card className="flex h-full flex-col overflow-hidden border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/40 p-4">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                                                loading="lazy"
                                            />
                                            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                                <Badge
                                                    variant="secondary"
                                                    className="bg-background/90 text-[10px] font-semibold backdrop-blur-xs"
                                                >
                                                    {product.itemType === 'car' ? 'Car' : 'Part'}
                                                </Badge>
                                                {product.condition && (
                                                    <Badge
                                                        variant="outline"
                                                        className="bg-background/90 text-[10px] font-medium capitalize backdrop-blur-xs"
                                                    >
                                                        {product.condition === 'new' ? 'Brand New' : product.condition}
                                                    </Badge>
                                                )}
                                            </div>
                                            <Badge
                                                variant={product.stockStatus === 'Out of Stock' ? 'destructive' : 'default'}
                                                className="absolute right-3 bottom-3 text-[10px]"
                                            >
                                                {product.stockStatus}
                                            </Badge>
                                        </div>

                                        <CardContent className="flex flex-1 flex-col justify-between p-4">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                                    <span className="truncate font-medium">{product.brand}</span>
                                                    <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                                                        {product.sku}
                                                    </span>
                                                </div>
                                                <h2 className="line-clamp-2 text-base font-bold text-foreground transition-colors group-hover:text-primary">
                                                    {product.name}
                                                </h2>
                                                <p className="line-clamp-1 text-xs text-muted-foreground">
                                                    <Tag className="mr-1 inline h-3 w-3" />
                                                    {product.category}
                                                </p>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                                                <div>
                                                    <p className="text-base font-extrabold text-primary">{product.price}</p>
                                                    <p className="line-clamp-1 text-[11px] text-muted-foreground">{product.warranty}</p>
                                                </div>
                                                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground group-hover:text-primary">
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                                    Details
                                                </span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
