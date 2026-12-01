import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpDown,
    Car,
    CheckCircle2,
    LayoutGrid,
    List,
    MapPin,
    Package,
    Search,
    ShoppingBag,
    Wrench,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { ProductCard } from '@/components/products/product-card';
import {
    MobileFilterSheet,
    ProductFiltersContent,
    type ConditionValue,
    type ItemTypeFilter,
    type ProductFilterFacets,
    type ProductFilterState,
    type StockStatusValue,
} from '@/components/products/product-filters-sidebar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';

interface ProductsIndexProps {
    products?: AutoProduct[];
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc' | 'stock-first';

const CONDITION_LABELS: Record<ConditionValue, string> = {
    new: 'Brand New',
    reconditioned: 'Reconditioned',
    used: 'Used',
};

const STOCK_PRIORITY: Record<AutoProduct['stockStatus'], number> = {
    'In Stock': 0,
    'Limited Stock': 1,
    'Out of Stock': 2,
};

const INITIAL_FILTERS: ProductFilterState = {
    itemType: 'all',
    conditions: [],
    categories: [],
    brands: [],
    stockStatuses: [],
    minPrice: '',
    maxPrice: '',
};

function getNumericPrice(product: AutoProduct): number {
    if (typeof product.priceNumeric === 'number' && !Number.isNaN(product.priceNumeric)) {
        return product.priceNumeric;
    }
    const parsed = Number(String(product.price).replace(/[^0-9.]/g, ''));
    return Number.isNaN(parsed) ? 0 : parsed;
}

function getInitialFiltersFromUrl(): { filters: ProductFilterState; query: string } {
    if (typeof window === 'undefined') {
        return { filters: INITIAL_FILTERS, query: '' };
    }
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type');
    const itemType: ItemTypeFilter =
        typeParam === 'part' || typeParam === 'car' ? typeParam : 'all';
    const categoryParam = params.get('category');
    const brandParam = params.get('brand');
    const query = params.get('q') ?? '';

    return {
        filters: {
            ...INITIAL_FILTERS,
            itemType,
            categories: categoryParam ? [categoryParam] : [],
            brands: brandParam ? [brandParam] : [],
        },
        query,
    };
}

export default function ProductsIndex({ products }: ProductsIndexProps) {
    const items = useMemo(
        () => (products && products.length > 0 ? products : AUTO_PRODUCTS),
        [products],
    );

    const initial = useMemo(() => getInitialFiltersFromUrl(), []);
    const [filters, setFilters] = useState<ProductFilterState>(initial.filters);
    const [searchQuery, setSearchQuery] = useState(initial.query);
    const [sortBy, setSortBy] = useState<SortOption>('featured');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Compute dynamic filter facets & counts from the live product catalog
    const facets: ProductFilterFacets = useMemo(() => {
        const categoryMap = new Map<string, number>();
        const brandMap = new Map<string, number>();
        const conditionMap = new Map<ConditionValue, number>([
            ['new', 0],
            ['reconditioned', 0],
            ['used', 0],
        ]);
        const stockMap = new Map<StockStatusValue, number>([
            ['In Stock', 0],
            ['Limited Stock', 0],
            ['Out of Stock', 0],
        ]);

        let partCount = 0;
        let carCount = 0;
        let minPrice = Infinity;
        let maxPrice = 0;

        for (const item of items) {
            const type = item.itemType ?? 'part';
            if (type === 'car') {
                carCount++;
            } else {
                partCount++;
            }

            const cond: ConditionValue = item.condition ?? 'new';
            conditionMap.set(cond, (conditionMap.get(cond) ?? 0) + 1);

            if (item.category) {
                categoryMap.set(item.category, (categoryMap.get(item.category) ?? 0) + 1);
            }
            if (item.brand) {
                brandMap.set(item.brand, (brandMap.get(item.brand) ?? 0) + 1);
            }

            stockMap.set(item.stockStatus, (stockMap.get(item.stockStatus) ?? 0) + 1);

            const price = getNumericPrice(item);
            if (price > 0) {
                if (price < minPrice) minPrice = price;
                if (price > maxPrice) maxPrice = price;
            }
        }

        return {
            totalCount: items.length,
            partCount,
            carCount,
            conditions: (['new', 'reconditioned', 'used'] as ConditionValue[])
                .map((value) => ({
                    value,
                    label: CONDITION_LABELS[value],
                    count: conditionMap.get(value) ?? 0,
                }))
                .filter((opt) => opt.count > 0),
            categories: Array.from(categoryMap.entries())
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([value, count]) => ({ value, label: value, count })),
            brands: Array.from(brandMap.entries())
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([value, count]) => ({ value, label: value, count })),
            stockStatuses: (['In Stock', 'Limited Stock', 'Out of Stock'] as StockStatusValue[])
                .map((value) => ({
                    value,
                    label: value,
                    count: stockMap.get(value) ?? 0,
                }))
                .filter((opt) => opt.count > 0),
            minAvailablePrice: Number.isFinite(minPrice) ? minPrice : 0,
            maxAvailablePrice: maxPrice,
        };
    }, [items]);

    // Filter + sort products
    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const minP = filters.minPrice !== '' ? Number(filters.minPrice) : null;
        const maxP = filters.maxPrice !== '' ? Number(filters.maxPrice) : null;

        const matched = items.filter((product) => {
            const type = product.itemType ?? 'part';
            if (filters.itemType !== 'all' && type !== filters.itemType) {
                return false;
            }

            const cond: ConditionValue = product.condition ?? 'new';
            if (filters.conditions.length > 0 && !filters.conditions.includes(cond)) {
                return false;
            }

            if (filters.categories.length > 0 && !filters.categories.includes(product.category)) {
                return false;
            }

            if (filters.brands.length > 0 && !filters.brands.includes(product.brand)) {
                return false;
            }

            if (filters.stockStatuses.length > 0 && !filters.stockStatuses.includes(product.stockStatus)) {
                return false;
            }

            const price = getNumericPrice(product);
            if (minP !== null && !Number.isNaN(minP) && price < minP) {
                return false;
            }
            if (maxP !== null && !Number.isNaN(maxP) && price > maxP) {
                return false;
            }

            if (!q) return true;
            return (
                product.name.toLowerCase().includes(q) ||
                product.brand.toLowerCase().includes(q) ||
                product.category.toLowerCase().includes(q) ||
                product.sku.toLowerCase().includes(q) ||
                product.compatibility.toLowerCase().includes(q) ||
                product.shortDesc.toLowerCase().includes(q)
            );
        });

        if (sortBy === 'featured') return matched;

        return [...matched].sort((a, b) => {
            switch (sortBy) {
                case 'price-asc':
                    return getNumericPrice(a) - getNumericPrice(b);
                case 'price-desc':
                    return getNumericPrice(b) - getNumericPrice(a);
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                case 'stock-first':
                    return STOCK_PRIORITY[a.stockStatus] - STOCK_PRIORITY[b.stockStatus];
                default:
                    return 0;
            }
        });
    }, [items, filters, searchQuery, sortBy]);

    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (filters.itemType !== 'all') count++;
        count += filters.conditions.length;
        count += filters.categories.length;
        count += filters.brands.length;
        count += filters.stockStatuses.length;
        if (filters.minPrice || filters.maxPrice) count++;
        return count;
    }, [filters]);

    const hasAnyActiveFilter = activeFilterCount > 0 || searchQuery.trim().length > 0;

    const resetAllFilters = () => {
        setFilters(INITIAL_FILTERS);
        setSearchQuery('');
    };

    const inStockCount = useMemo(
        () => items.filter((item) => item.stockStatus !== 'Out of Stock').length,
        [items],
    );

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
            <Head title="Auto Parts & Cars Marketplace | Bismillah Automobile" />
            <Header onSelectBookingMode={() => router.visit('/#booking')} />

            {/* Store Page Header — Following Hero Design System */}
            <section className="relative overflow-hidden border-b border-border/60 bg-background">
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(circle at 12% 18%, color-mix(in oklch, var(--primary) 6%, transparent) 0%, transparent 48%)',
                    }}
                />

                <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl space-y-3">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-primary"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back to Home
                            </Link>

                            {/* Signature Hero Eyebrow */}
                            <div className="flex items-center gap-2.5">
                                <div className="h-4 w-1 shrink-0 rounded-full bg-primary" />
                                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-foreground/90 sm:text-xs">
                                    GENUINE PARTS &amp; VERIFIED VEHICLES
                                </span>
                            </div>

                            <h1 className="text-3xl font-black tracking-tight leading-[1.08] text-foreground sm:text-4xl lg:text-[2.75rem]">
                                Auto Parts &amp; <span className="text-primary">Vehicles Store.</span>
                            </h1>

                            <p className="max-w-xl text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
                                Browse OEM spare parts, workshop-grade fluids, and inspected brand-new,
                                reconditioned, or used vehicles with direct order support.
                            </p>

                            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-foreground/85 sm:text-sm">
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="h-4 w-4 text-primary" />
                                    Porabari Bazar, Gazipur
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="h-4 w-4 text-primary" />
                                    Workshop Fitting Available
                                </span>
                            </div>
                        </div>

                        {/* Live Catalog KPI Strip */}
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:shrink-0">
                            <Card className="rounded-2xl border border-border/60 bg-card shadow-xs">
                                <CardContent className="flex items-center gap-2.5 p-3.5">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <ShoppingBag className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-black leading-none text-foreground">{items.length}</p>
                                        <p className="mt-1 text-[11px] font-medium text-muted-foreground">Total Items</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-2xl border border-border/60 bg-card shadow-xs">
                                <CardContent className="flex items-center gap-2.5 p-3.5">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Wrench className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-black leading-none text-primary">{facets.partCount}</p>
                                        <p className="mt-1 text-[11px] font-medium text-muted-foreground">Parts &amp; Fluids</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-2xl border border-border/60 bg-card shadow-xs">
                                <CardContent className="flex items-center gap-2.5 p-3.5">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Car className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-black leading-none text-foreground">{facets.carCount}</p>
                                        <p className="mt-1 text-[11px] font-medium text-muted-foreground">Vehicles</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-2xl border border-border/60 bg-card shadow-xs">
                                <CardContent className="flex items-center gap-2.5 p-3.5">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <Package className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-black leading-none text-foreground">{inStockCount}</p>
                                        <p className="mt-1 text-[11px] font-medium text-muted-foreground">Ready Stock</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Catalog Workspace: Sticky Shadcn Sidebar + Responsive Grid */}
            <main className="flex-1 py-8 sm:py-10">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid gap-7 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
                        {/* Desktop Sticky Sidebar */}
                        <aside className="hidden lg:sticky lg:top-24 lg:block">
                            <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
                                <CardContent className="p-5">
                                    <ProductFiltersContent
                                        filters={filters}
                                        facets={facets}
                                        activeFilterCount={activeFilterCount}
                                        onChange={setFilters}
                                        onReset={resetAllFilters}
                                    />
                                </CardContent>
                            </Card>
                        </aside>

                        {/* Right Column: Toolbar + Active Chips + Results */}
                        <div className="min-w-0 space-y-5">
                            {/* Search, Mobile Filter Trigger, Sort & View Controls */}
                            <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-1 items-center gap-2.5">
                                    <MobileFilterSheet
                                        filters={filters}
                                        facets={facets}
                                        activeFilterCount={activeFilterCount}
                                        resultCount={filteredProducts.length}
                                        onChange={setFilters}
                                        onReset={resetAllFilters}
                                    />

                                    <div className="relative flex-1">
                                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            type="search"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search parts, cars, brands, SKU, compatibility..."
                                            className="h-10 rounded-full border-border/80 bg-background pl-10 pr-9 text-sm"
                                        />
                                        {searchQuery && (
                                            <button
                                                type="button"
                                                onClick={() => setSearchQuery('')}
                                                aria-label="Clear search"
                                                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2.5 sm:justify-end">
                                    <div className="flex items-center gap-2">
                                        <ArrowUpDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
                                        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                                            <SelectTrigger className="h-10 w-[165px] rounded-full border-border/80 bg-background text-xs font-semibold sm:text-sm">
                                                <SelectValue placeholder="Sort by" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="featured">Featured Order</SelectItem>
                                                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                                                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                                                <SelectItem value="stock-first">In Stock First</SelectItem>
                                                <SelectItem value="name-asc">Name: A to Z</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="inline-flex items-center rounded-full border border-border/80 bg-muted/40 p-1">
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('grid')}
                                            aria-label="Grid view"
                                            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                                                viewMode === 'grid'
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            <LayoutGrid className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('list')}
                                            aria-label="List view"
                                            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                                                viewMode === 'list'
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            <List className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Results Summary & Active Filter Chips */}
                            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                                <p className="text-xs font-semibold text-muted-foreground sm:text-sm">
                                    Showing{' '}
                                    <span className="font-extrabold text-foreground">{filteredProducts.length}</span> of{' '}
                                    <span className="font-bold text-foreground">{items.length}</span> listings
                                </p>

                                {hasAnyActiveFilter && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {filters.itemType !== 'all' && (
                                            <Badge
                                                variant="secondary"
                                                className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            >
                                                Type: {filters.itemType === 'car' ? 'Cars' : 'Car Parts'}
                                                <button
                                                    type="button"
                                                    onClick={() => setFilters({ ...filters, itemType: 'all' })}
                                                    className="ml-0.5 hover:text-primary"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        )}

                                        {filters.conditions.map((cond) => (
                                            <Badge
                                                key={cond}
                                                variant="secondary"
                                                className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            >
                                                {CONDITION_LABELS[cond]}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            conditions: filters.conditions.filter((c) => c !== cond),
                                                        })
                                                    }
                                                    className="ml-0.5 hover:text-primary"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {filters.categories.map((cat) => (
                                            <Badge
                                                key={cat}
                                                variant="secondary"
                                                className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            >
                                                {cat}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            categories: filters.categories.filter((c) => c !== cat),
                                                        })
                                                    }
                                                    className="ml-0.5 hover:text-primary"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {filters.brands.map((brand) => (
                                            <Badge
                                                key={brand}
                                                variant="secondary"
                                                className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            >
                                                {brand}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            brands: filters.brands.filter((b) => b !== brand),
                                                        })
                                                    }
                                                    className="ml-0.5 hover:text-primary"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {filters.stockStatuses.map((status) => (
                                            <Badge
                                                key={status}
                                                variant="secondary"
                                                className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            >
                                                {status}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            stockStatuses: filters.stockStatuses.filter(
                                                                (s) => s !== status,
                                                            ),
                                                        })
                                                    }
                                                    className="ml-0.5 hover:text-primary"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {(filters.minPrice || filters.maxPrice) && (
                                            <Badge
                                                variant="secondary"
                                                className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            >
                                                Price: ৳{filters.minPrice || '0'} – ৳{filters.maxPrice || 'Any'}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({ ...filters, minPrice: '', maxPrice: '' })
                                                    }
                                                    className="ml-0.5 hover:text-primary"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        )}

                                        {searchQuery.trim() && (
                                            <Badge
                                                variant="secondary"
                                                className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            >
                                                &ldquo;{searchQuery.trim()}&rdquo;
                                                <button
                                                    type="button"
                                                    onClick={() => setSearchQuery('')}
                                                    className="ml-0.5 hover:text-primary"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        )}

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={resetAllFilters}
                                            className="h-6 rounded-full px-2.5 text-xs font-bold text-primary hover:bg-primary/10 cursor-pointer"
                                        >
                                            Clear all
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* Product Grid / List / Empty State */}
                            {filteredProducts.length === 0 ? (
                                <Card className="rounded-2xl border-dashed border-border bg-card">
                                    <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                            <Package className="h-7 w-7" />
                                        </div>
                                        <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                                            No matching items found
                                        </h2>
                                        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                                            We couldn&apos;t find any parts or vehicles matching your active filters. Try
                                            broadening your price range or clearing some filters.
                                        </p>
                                        <Button
                                            type="button"
                                            onClick={resetAllFilters}
                                            className="mt-5 rounded-full px-6 font-bold shadow-[0_12px_28px_-6px_color-mix(in_oklch,var(--primary)_45%,transparent)] cursor-pointer"
                                        >
                                            Reset All Filters
                                        </Button>
                                    </CardContent>
                                </Card>
                            ) : viewMode === 'list' ? (
                                <div className="space-y-4">
                                    {filteredProducts.map((product) => (
                                        <ProductCard key={product.slug} product={product} viewMode="list" />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                    {filteredProducts.map((product) => (
                                        <ProductCard key={product.slug} product={product} viewMode="grid" />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
