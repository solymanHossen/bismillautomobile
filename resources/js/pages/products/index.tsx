import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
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
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';
import { Head, Link } from '@inertiajs/react';
import { ArrowUpDown, LayoutGrid, List, Package, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';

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
    const itemType: ItemTypeFilter = typeParam === 'part' || typeParam === 'car' ? typeParam : 'all';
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
    const items = useMemo(() => products ?? AUTO_PRODUCTS, [products]);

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

    return (
        <div className="bg-background text-foreground flex min-h-screen flex-col font-sans">
            <Head title="Auto Parts & Cars Marketplace | Bismillah Automobile" />
            <Header onSelectBookingMode={(mode, preset) => openQuickBooking(mode, preset)} />

            {/* Main Catalog Workspace: Minimal Shadcn Header + Sticky Sidebar + Responsive Grid */}
            <main id="products-page" className="bg-muted/30 flex-1 py-5 sm:py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Compact Shadcn Breadcrumb & Catalog Title Bar */}
                    <div className="mb-6 space-y-3">
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink asChild>
                                        <Link href="/">Home</Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbPage className="font-semibold">Auto Parts &amp; Vehicles</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div className="hidden" />
                                <div className="flex flex-wrap items-baseline gap-2.5">
                                    <h1 className="text-foreground text-2xl font-black tracking-tight sm:text-3xl">
                                        Auto Parts &amp; <span className="text-primary">Vehicles</span>
                                    </h1>
                                    <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-semibold">
                                        {items.length} listings
                                    </Badge>
                                </div>
                            </div>

                            {/* Quick Segment Switcher */}
                            <div className="bg-card inline-flex w-fit max-w-full flex-wrap items-center rounded-2xl p-1 shadow-xs">
                                {(
                                    [
                                        { value: 'all', label: `All (${facets.totalCount})` },
                                        { value: 'part', label: `Parts (${facets.partCount})` },
                                        { value: 'car', label: `Cars (${facets.carCount})` },
                                    ] as const
                                ).map((tab) => {
                                    const active = filters.itemType === tab.value;
                                    return (
                                        <button
                                            key={tab.value}
                                            type="button"
                                            onClick={() => setFilters({ ...filters, itemType: tab.value })}
                                            aria-pressed={active}
                                            className={`min-h-11 cursor-pointer rounded-xl px-4 text-sm font-semibold transition-colors motion-reduce:transition-none ${
                                                active
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:text-foreground'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <Separator className="bg-border/70" />
                    </div>
                    <div className="grid gap-7 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
                        {/* Desktop Sticky Sidebar */}
                        <aside className="hidden lg:sticky lg:top-24 lg:block">
                            <Card className="bg-card rounded-3xl border-0 shadow-xs">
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
                            <div className="bg-card flex flex-col gap-3 rounded-3xl border-0 p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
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
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            type="search"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            id="catalog-search"
                                            aria-label="Search products"
                                            placeholder="Search"
                                            className="border-border/80 bg-background h-12 rounded-xl pr-12 pl-10 text-base"
                                        />
                                        {searchQuery && (
                                            <button
                                                type="button"
                                                onClick={() => setSearchQuery('')}
                                                aria-label="Clear search"
                                                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2.5 sm:justify-end">
                                    <div className="flex items-center gap-2">
                                        <ArrowUpDown className="text-muted-foreground hidden h-3.5 w-3.5 sm:block" />
                                        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                                            <SelectTrigger
                                                aria-label="Sort products"
                                                className="border-border/80 bg-background h-12 w-[165px] rounded-xl text-sm font-semibold"
                                            >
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

                                    <div className="bg-muted/60 inline-flex items-center rounded-xl p-1">
                                        <button
                                            type="button"
                                            onClick={() => setViewMode('grid')}
                                            aria-label="Grid view"
                                            aria-pressed={viewMode === 'grid'}
                                            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition-colors ${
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
                                            aria-pressed={viewMode === 'list'}
                                            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition-colors ${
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
                                <p role="status" aria-live="polite" className="text-muted-foreground text-sm font-semibold">
                                    Showing <span className="text-foreground font-extrabold">{filteredProducts.length}</span> of{' '}
                                    <span className="text-foreground font-bold">{items.length}</span> listings
                                </p>

                                {hasAnyActiveFilter && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {filters.itemType !== 'all' && (
                                            <Badge variant="secondary" className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                                                Type: {filters.itemType === 'car' ? 'Cars' : 'Car Parts'}
                                                <button
                                                    type="button"
                                                    onClick={() => setFilters({ ...filters, itemType: 'all' })}
                                                    aria-label="Remove filter"
                                                    className="hover:text-primary ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        )}

                                        {filters.conditions.map((cond) => (
                                            <Badge key={cond} variant="secondary" className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                                                {CONDITION_LABELS[cond]}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            conditions: filters.conditions.filter((c) => c !== cond),
                                                        })
                                                    }
                                                    aria-label="Remove filter"
                                                    className="hover:text-primary ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {filters.categories.map((cat) => (
                                            <Badge key={cat} variant="secondary" className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                                                {cat}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            categories: filters.categories.filter((c) => c !== cat),
                                                        })
                                                    }
                                                    aria-label="Remove filter"
                                                    className="hover:text-primary ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {filters.brands.map((brand) => (
                                            <Badge key={brand} variant="secondary" className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                                                {brand}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            brands: filters.brands.filter((b) => b !== brand),
                                                        })
                                                    }
                                                    aria-label="Remove filter"
                                                    className="hover:text-primary ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {filters.stockStatuses.map((status) => (
                                            <Badge key={status} variant="secondary" className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                                                {status}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setFilters({
                                                            ...filters,
                                                            stockStatuses: filters.stockStatuses.filter((s) => s !== status),
                                                        })
                                                    }
                                                    aria-label="Remove filter"
                                                    className="hover:text-primary ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}

                                        {(filters.minPrice || filters.maxPrice) && (
                                            <Badge variant="secondary" className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                                                Price: ৳{filters.minPrice || '0'} – ৳{filters.maxPrice || 'Any'}
                                                <button
                                                    type="button"
                                                    onClick={() => setFilters({ ...filters, minPrice: '', maxPrice: '' })}
                                                    aria-label="Remove filter"
                                                    className="hover:text-primary ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        )}

                                        {searchQuery.trim() && (
                                            <Badge variant="secondary" className="gap-1 rounded-full px-2.5 py-1 text-xs font-semibold">
                                                &ldquo;{searchQuery.trim()}&rdquo;
                                                <button
                                                    type="button"
                                                    onClick={() => setSearchQuery('')}
                                                    aria-label="Remove filter"
                                                    className="hover:text-primary ml-0.5 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md"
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
                                            className="text-primary hover:bg-primary/10 h-6 cursor-pointer rounded-full px-2.5 text-xs font-bold"
                                        >
                                            Clear all
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* Product Grid / List / Empty State */}
                            {filteredProducts.length === 0 ? (
                                <Card className="border-border bg-card rounded-2xl border-dashed">
                                    <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                        <div className="bg-primary/10 text-primary mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
                                            <Package className="h-7 w-7" />
                                        </div>
                                        <h2 className="text-foreground text-lg font-extrabold tracking-tight">No matching items found</h2>
                                        <p className="text-muted-foreground mt-1.5 max-w-md text-sm">
                                            We couldn&apos;t find any parts or vehicles matching your active filters. Try broadening your price range
                                            or clearing some filters.
                                        </p>
                                        <Button
                                            type="button"
                                            onClick={resetAllFilters}
                                            className="mt-5 cursor-pointer rounded-full px-6 font-bold shadow-[0_12px_28px_-6px_color-mix(in_oklch,var(--primary)_45%,transparent)]"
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

            <div id="contact">
                <Footer />
            </div>
        </div>
    );
}
