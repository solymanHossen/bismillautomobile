import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';

export type ItemTypeFilter = 'all' | 'part' | 'car';
export type ConditionValue = 'new' | 'reconditioned' | 'used';
export type StockStatusValue = 'In Stock' | 'Limited Stock' | 'Out of Stock';

export interface ProductFilterState {
    itemType: ItemTypeFilter;
    conditions: ConditionValue[];
    categories: string[];
    brands: string[];
    stockStatuses: StockStatusValue[];
    minPrice: string;
    maxPrice: string;
}

export interface FilterFacetOption<T extends string = string> {
    value: T;
    label: string;
    count: number;
}

export interface ProductFilterFacets {
    totalCount: number;
    partCount: number;
    carCount: number;
    conditions: FilterFacetOption<ConditionValue>[];
    categories: FilterFacetOption[];
    brands: FilterFacetOption[];
    stockStatuses: FilterFacetOption<StockStatusValue>[];
    minAvailablePrice: number;
    maxAvailablePrice: number;
}

interface FilterSectionProps {
    title: string;
    defaultOpen?: boolean;
    activeCount?: number;
    children: ReactNode;
}

function FilterSection({ title, defaultOpen = true, activeCount = 0, children }: FilterSectionProps) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <Collapsible open={open} onOpenChange={setOpen} className="py-3.5">
            <CollapsibleTrigger className="group flex min-h-11 w-full cursor-pointer items-center justify-between rounded-lg text-left">
                <div className="flex items-center gap-2">
                    <span className="text-foreground/90 group-hover:text-primary text-xs font-bold tracking-[0.12em] uppercase transition-colors">
                        {title}
                    </span>
                    {activeCount > 0 && (
                        <Badge variant="secondary" className="bg-primary/10 text-primary h-4.5 px-1.5 text-[10px] font-bold">
                            {activeCount}
                        </Badge>
                    )}
                </div>
                <ChevronDown className={`text-muted-foreground h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-3">{children}</CollapsibleContent>
        </Collapsible>
    );
}

interface CheckboxFacetListProps<T extends string> {
    idPrefix: string;
    options: FilterFacetOption<T>[];
    selected: T[];
    onToggle: (value: T) => void;
    scrollable?: boolean;
}

function CheckboxFacetList<T extends string>({ idPrefix, options, selected, onToggle, scrollable = false }: CheckboxFacetListProps<T>) {
    const instanceId = useId();
    if (options.length === 0) {
        return <p className="text-muted-foreground text-xs">No options available</p>;
    }

    return (
        <div className={`space-y-2 ${scrollable ? 'max-h-48 overflow-y-auto pr-1' : ''}`}>
            {options.map((option) => {
                const checked = selected.includes(option.value);
                const inputId = `${instanceId}-${idPrefix}-${option.value.replace(/\s+/g, '-').toLowerCase()}`;
                return (
                    <div key={option.value} className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <Checkbox id={inputId} checked={checked} onCheckedChange={() => onToggle(option.value)} className="cursor-pointer" />
                            <Label
                                htmlFor={inputId}
                                className={`inline-flex min-h-11 cursor-pointer items-center text-sm leading-6 font-medium transition-colors ${
                                    checked ? 'text-foreground font-semibold' : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {option.label}
                            </Label>
                        </div>
                        <span className="bg-muted text-muted-foreground shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium">
                            {option.count}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

interface ProductFiltersContentProps {
    filters: ProductFilterState;
    facets: ProductFilterFacets;
    activeFilterCount: number;
    onChange: (next: ProductFilterState) => void;
    onReset: () => void;
}

export function ProductFiltersContent({ filters, facets, activeFilterCount, onChange, onReset }: ProductFiltersContentProps) {
    const [brandQuery, setBrandQuery] = useState('');
    const priceId = useId();

    const toggleArrayValue = <T extends string>(arr: T[], value: T): T[] =>
        arr.includes(value) ? arr.filter((item) => item !== value) : [...arr, value];

    const filteredBrands = brandQuery.trim()
        ? facets.brands.filter((b) => b.label.toLowerCase().includes(brandQuery.trim().toLowerCase()))
        : facets.brands;

    const pricePresets = [
        { label: 'Under ৳5k', min: '', max: '5000' },
        { label: '৳5k – ৳15k', min: '5000', max: '15000' },
        { label: '৳15k+', min: '15000', max: '' },
    ];

    const typeOptions: { value: ItemTypeFilter; label: string; count: number }[] = [
        { value: 'all', label: 'All Listings', count: facets.totalCount },
        { value: 'part', label: 'Car Parts & Fluids', count: facets.partCount },
        { value: 'car', label: 'Vehicles & Cars', count: facets.carCount },
    ];

    return (
        <div className="divide-border/70 divide-y">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between pb-3.5">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="text-primary h-4 w-4" />
                    <h2 className="text-foreground text-sm font-extrabold tracking-tight">Filter Catalog</h2>
                    {activeFilterCount > 0 && <Badge className="h-5 rounded-full px-2 text-[10px] font-bold">{activeFilterCount}</Badge>}
                </div>
                {activeFilterCount > 0 && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        className="text-muted-foreground hover:text-primary h-7 cursor-pointer gap-1 px-2 text-xs font-semibold"
                    >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                    </Button>
                )}
            </div>

            {/* Listing Type */}
            <FilterSection title="Listing Type" activeCount={filters.itemType !== 'all' ? 1 : 0}>
                <div className="grid gap-1.5">
                    {typeOptions.map((opt) => {
                        const isActive = filters.itemType === opt.value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => onChange({ ...filters, itemType: opt.value })}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-all ${
                                    isActive
                                        ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                                        : 'bg-muted/45 text-foreground/85 hover:bg-muted font-medium'
                                }`}
                            >
                                <span>{opt.label}</span>
                                <span
                                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                        isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-background text-muted-foreground'
                                    }`}
                                >
                                    {opt.count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </FilterSection>

            {/* Condition */}
            <FilterSection title="Condition" activeCount={filters.conditions.length}>
                <CheckboxFacetList
                    idPrefix="condition"
                    options={facets.conditions}
                    selected={filters.conditions}
                    onToggle={(val) => onChange({ ...filters, conditions: toggleArrayValue(filters.conditions, val) })}
                />
            </FilterSection>

            {/* Category */}
            <FilterSection title="Category" activeCount={filters.categories.length}>
                <CheckboxFacetList
                    idPrefix="category"
                    options={facets.categories}
                    selected={filters.categories}
                    onToggle={(val) => onChange({ ...filters, categories: toggleArrayValue(filters.categories, val) })}
                    scrollable={facets.categories.length > 6}
                />
            </FilterSection>

            {/* Brand */}
            <FilterSection title="Brand" activeCount={filters.brands.length}>
                {facets.brands.length > 5 && (
                    <div className="relative mb-2.5">
                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" />
                        <Input
                            type="text"
                            value={brandQuery}
                            onChange={(e) => setBrandQuery(e.target.value)}
                            placeholder="Filter brands..."
                            className="h-8 pr-7 pl-8 text-xs"
                        />
                        {brandQuery && (
                            <button
                                type="button"
                                onClick={() => setBrandQuery('')}
                                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
                                aria-label="Clear brand search"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                )}
                <CheckboxFacetList
                    idPrefix="brand"
                    options={filteredBrands}
                    selected={filters.brands}
                    onToggle={(val) => onChange({ ...filters, brands: toggleArrayValue(filters.brands, val) })}
                    scrollable={filteredBrands.length > 6}
                />
            </FilterSection>

            {/* Availability */}
            <FilterSection title="Availability" activeCount={filters.stockStatuses.length}>
                <CheckboxFacetList
                    idPrefix="stock"
                    options={facets.stockStatuses}
                    selected={filters.stockStatuses}
                    onToggle={(val) => onChange({ ...filters, stockStatuses: toggleArrayValue(filters.stockStatuses, val) })}
                />
            </FilterSection>

            {/* Price Range */}
            <FilterSection title="Price Range (৳)" activeCount={filters.minPrice || filters.maxPrice ? 1 : 0}>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <Label htmlFor={`${priceId}-min`} className="text-muted-foreground text-[11px]">
                                Min (৳)
                            </Label>
                            <Input
                                id={`${priceId}-min`}
                                type="number"
                                min={0}
                                inputMode="numeric"
                                placeholder={facets.minAvailablePrice ? String(facets.minAvailablePrice) : '0'}
                                value={filters.minPrice}
                                onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
                                className="h-11 rounded-lg text-base tabular-nums"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor={`${priceId}-max`} className="text-muted-foreground text-[11px]">
                                Max (৳)
                            </Label>
                            <Input
                                id={`${priceId}-max`}
                                type="number"
                                min={0}
                                inputMode="numeric"
                                placeholder={facets.maxAvailablePrice ? String(facets.maxAvailablePrice) : 'Any'}
                                value={filters.maxPrice}
                                onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
                                className="h-11 rounded-lg text-base tabular-nums"
                            />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {pricePresets.map((preset) => {
                            const active = filters.minPrice === preset.min && filters.maxPrice === preset.max;
                            return (
                                <Button
                                    key={preset.label}
                                    type="button"
                                    size="sm"
                                    variant={active ? 'default' : 'outline'}
                                    onClick={() =>
                                        onChange({
                                            ...filters,
                                            minPrice: active ? '' : preset.min,
                                            maxPrice: active ? '' : preset.max,
                                        })
                                    }
                                    className="h-7 cursor-pointer rounded-full px-2.5 text-[11px] font-semibold"
                                >
                                    {preset.label}
                                </Button>
                            );
                        })}
                    </div>
                </div>
            </FilterSection>
        </div>
    );
}

interface MobileFilterSheetProps {
    filters: ProductFilterState;
    facets: ProductFilterFacets;
    activeFilterCount: number;
    resultCount: number;
    onChange: (next: ProductFilterState) => void;
    onReset: () => void;
}

export function MobileFilterSheet({ filters, facets, activeFilterCount, resultCount, onChange, onReset }: MobileFilterSheetProps) {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    className="border-border/80 bg-card h-12 cursor-pointer gap-2 rounded-xl px-4 font-semibold shadow-xs lg:hidden"
                >
                    <SlidersHorizontal className="text-primary h-4 w-4" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && <Badge className="h-5 rounded-full px-1.5 text-[10px] font-bold">{activeFilterCount}</Badge>}
                </Button>
            </SheetTrigger>
            <SheetContent
                side="left"
                className="flex h-dvh w-[min(100vw,360px)] max-w-full flex-col overflow-y-auto p-0 [&>button:last-child]:top-2 [&>button:last-child]:right-2 [&>button:last-child]:size-11"
            >
                <SheetHeader className="border-border border-b px-5 py-4 text-left">
                    <SheetTitle className="flex items-center gap-2 text-base font-extrabold">
                        <span className="bg-primary h-4 w-1 rounded-full" />
                        Product Filters
                    </SheetTitle>
                    <SheetDescription className="text-xs">Narrow down parts and vehicles by type, condition, brand, and price.</SheetDescription>
                </SheetHeader>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                    <ProductFiltersContent
                        filters={filters}
                        facets={facets}
                        activeFilterCount={activeFilterCount}
                        onChange={onChange}
                        onReset={onReset}
                    />
                </div>
                <Separator />
                <div className="bg-muted/30 flex items-center justify-between gap-3 px-5 py-3.5">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onReset}
                        disabled={activeFilterCount === 0}
                        className="min-h-11 rounded-xl px-4 text-sm font-semibold"
                    >
                        Clear all
                    </Button>
                    <Button type="button" size="sm" onClick={() => setOpen(false)} className="min-h-11 flex-1 rounded-xl font-bold shadow-none">
                        Show {resultCount} {resultCount === 1 ? 'result' : 'results'}
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
}
