import { ProductCategoryManager, type ProductCategoryItem } from '@/components/admin/product-category-manager';
import {
    SortableDroppedBadge,
    SortableFloatingOverlayCard,
    SortableRankHandle,
    SortableToolbarStatus,
    useOptimisticReorder,
} from '@/components/admin/sortable-data-list';
import { CountFilterButton } from '@/components/dashboard/count-filter-button';
import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Sortable, SortableContent, SortableItem, SortableOverlay } from '@/components/ui/sortable';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { countItemsBy } from '@/lib/filter-counts';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, FolderCog, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

interface AdminProductsProps {
    products: AutoProduct[];
    categories?: ProductCategoryItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/admin/products' },
];

export default function AdminProducts({ products, categories = [] }: AdminProductsProps) {
    const [productSearch, setProductSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'part' | 'car'>('all');
    const [deleteTarget, setDeleteTarget] = useState<AutoProduct | null>(null);
    const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
    const [isSavingOrder, setIsSavingOrder] = useState(false);

    const isSearchFiltered = Boolean(productSearch.trim());

    const {
        orderedItems: orderedProducts,
        setOrderedItems: setOrderedProducts,
        activeDragId,
        setActiveDragId,
        overDragId,
        setOverDragId,
        recentlyDroppedId,
        commitVisibleReorder,
        moveVisibleByIndex,
    } = useOptimisticReorder({
        items: products,
        onSaveOrder: (ids) => {
            setIsSavingOrder(true);
            router.patch(
                '/admin/products/reorder',
                { ids },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onError: () => setOrderedProducts(products),
                    onFinish: () => setIsSavingOrder(false),
                },
            );
        },
    });

    const searchedProducts = useMemo(() => {
        const q = productSearch.trim().toLowerCase();
        return orderedProducts.filter((p) => {
            const matchesSearch =
                !q ||
                p.name.toLowerCase().includes(q) ||
                p.brand.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q);
            return matchesSearch;
        });
    }, [orderedProducts, productSearch]);
    const typeCounts = useMemo(() => countItemsBy(searchedProducts, (p) => p.itemType ?? 'part'), [searchedProducts]);
    const filteredProducts = searchedProducts.filter((p) => typeFilter === 'all' || (p.itemType ?? 'part') === typeFilter);

    const dragFromRank = useMemo(() => {
        if (activeDragId === null) return undefined;
        const idx = filteredProducts.findIndex((p) => (p.id ?? p.slug) === activeDragId);
        return idx >= 0 ? idx + 1 : undefined;
    }, [activeDragId, filteredProducts]);

    const dragToRank = useMemo(() => {
        if (overDragId === null) return dragFromRank;
        const idx = filteredProducts.findIndex((p) => (p.id ?? p.slug) === overDragId);
        return idx >= 0 ? idx + 1 : dragFromRank;
    }, [overDragId, filteredProducts, dragFromRank]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <DashboardPageTitle>Products ({products.length})</DashboardPageTitle>
                        </div>
                        <DashboardPageDescription>
                            Buy &amp; sell car parts, lubricants, batteries, and new or used vehicles.
                        </DashboardPageDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                        <Button
                            type="button"
                            variant="outline"
                            size="comfortable"
                            onClick={() => setCategoryManagerOpen(true)}
                            className="gap-1.5"
                        >
                            <FolderCog className="h-4 w-4" />
                            <span>Categories ({categories.length})</span>
                        </Button>
                        <Button size="comfortable" asChild className="gap-1.5">
                            <Link href="/admin/products/create">
                                <Plus className="h-4 w-4" />
                                <span>Add Product</span>
                            </Link>
                        </Button>
                    </div>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        <DataListToolbar>
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                    <div className="relative w-full sm:w-72">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            density="comfortable"
                                            value={productSearch}
                                            onChange={(e) => setProductSearch(e.target.value)}
                                            placeholder="Search part, car, brand, SKU..."
                                            className="pl-9"
                                        />
                                    </div>
                                    <SortableToolbarStatus
                                        isDragging={activeDragId !== null}
                                        isSaving={isSavingOrder}
                                        disabled={isSearchFiltered}
                                        fromRank={dragFromRank}
                                        toRank={dragToRank}
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {(
                                        [
                                            { id: 'all', label: 'All' },
                                            { id: 'part', label: 'Car Parts' },
                                            { id: 'car', label: 'Cars (New & Used)' },
                                        ] as const
                                    ).map((tab) => (
                                        <CountFilterButton
                                            key={tab.id}
                                            size="comfortable"
                                            active={typeFilter === tab.id}
                                            count={typeCounts[tab.id] ?? 0}
                                            onClick={() => setTypeFilter(tab.id)}
                                        >
                                            {tab.label}
                                        </CountFilterButton>
                                    ))}
                                </div>
                            </div>
                        </DataListToolbar>

                        {filteredProducts.length === 0 ? (
                            <DataListEmpty>No products found.</DataListEmpty>
                        ) : (
                            <Sortable
                                value={filteredProducts}
                                getItemValue={(item) => item.id ?? item.slug}
                                onDragStart={(id) => setActiveDragId(id)}
                                onDragOver={(id) => setOverDragId(id)}
                                onDragEnd={() => {
                                    setActiveDragId(null);
                                    setOverDragId(null);
                                }}
                                onMove={({ items: reordered, activeIndex }) => {
                                    commitVisibleReorder(reordered, filteredProducts[activeIndex]?.id);
                                }}
                            >
                                <SortableContent asChild>
                                    <DataList>
                                        {filteredProducts.map((product, index) => {
                                            const itemKey = product.id ?? product.slug;
                                            const isRecentlyDropped =
                                                recentlyDroppedId !== null && recentlyDroppedId === String(product.id);

                                            return (
                                                <SortableItem
                                                    key={product.slug}
                                                    value={itemKey}
                                                    asHandle={!isSearchFiltered}
                                                    disabled={isSearchFiltered}
                                                    asChild
                                                >
                                                    <DataListRow
                                                        className={cn(
                                                            'group/row relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between',
                                                            'data-[dragging]:border-primary/45 data-[dragging]:bg-primary/[0.045] data-[dragging]:ring-primary/35 data-[dragging]:rounded-2xl data-[dragging]:opacity-35 data-[dragging]:ring-2 data-[dragging]:ring-inset',
                                                            isRecentlyDropped && 'bg-primary/[0.045] ring-primary/25 ring-1 ring-inset',
                                                        )}
                                                    >
                                                        <div className="flex min-w-0 items-start gap-3">
                                                            <SortableRankHandle
                                                                label={product.name}
                                                                rank={index + 1}
                                                                total={filteredProducts.length}
                                                                currentIndex={index}
                                                                disabled={isSearchFiltered}
                                                                onMoveAction={(targetIdx) =>
                                                                    moveVisibleByIndex(filteredProducts, index, targetIdx)
                                                                }
                                                            />
                                                            <div className="border-border bg-muted h-14 w-16 shrink-0 overflow-hidden rounded-xl border">
                                                                <img
                                                                    src={product.image}
                                                                    alt={product.name}
                                                                    draggable={false}
                                                                    className="h-full w-full object-cover select-none"
                                                                />
                                                            </div>
                                                            <div className="min-w-0 space-y-1">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <span className="text-foreground text-base font-bold">{product.name}</span>
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                                    >
                                                                        {product.itemType === 'car'
                                                                            ? `Car (${product.condition ?? 'used'})`
                                                                            : 'Part'}
                                                                    </Badge>
                                                                    <Badge
                                                                        variant={product.isActive ? 'soft' : 'secondary'}
                                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                                    >
                                                                        {product.isActive ? product.stockStatus : 'Hidden'}
                                                                    </Badge>
                                                                    <SortableDroppedBadge visible={isRecentlyDropped} />
                                                                </div>
                                                                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                                                    <span className="text-primary font-mono font-bold">{product.price}</span>
                                                                    <span>•</span>
                                                                    <span>{product.category}</span>
                                                                    <span>•</span>
                                                                    <span>{product.brand}</span>
                                                                    <span>•</span>
                                                                    <span className="font-mono">{product.sku}</span>
                                                                    <span>•</span>
                                                                    <span>Qty: {product.stockQty ?? 0}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                                            <Button
                                                                aria-label="Move up"
                                                                variant="outline"
                                                                size="icon-lg"
                                                                disabled={index === 0 || isSearchFiltered}
                                                                onClick={() => moveVisibleByIndex(filteredProducts, index, index - 1)}
                                                            >
                                                                <ArrowUp className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                aria-label="Move down"
                                                                variant="outline"
                                                                size="icon-lg"
                                                                disabled={index === filteredProducts.length - 1 || isSearchFiltered}
                                                                onClick={() => moveVisibleByIndex(filteredProducts, index, index + 1)}
                                                            >
                                                                <ArrowDown className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="comfortable"
                                                                onClick={() =>
                                                                    router.patch(`/admin/products/${product.id}/toggle`, {}, { preserveScroll: true })
                                                                }
                                                                className="gap-1.5"
                                                            >
                                                                {product.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                                <span>{product.isActive ? 'Hide' : 'Show'}</span>
                                                            </Button>
                                                            {product.isActive && (
                                                                <Button variant="outline" size="comfortable" asChild className="gap-1.5">
                                                                    <a href={`/products/${product.slug}`} target="_blank" rel="noreferrer">
                                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                                        <span>View</span>
                                                                    </a>
                                                                </Button>
                                                            )}
                                                            <Button variant="secondary" size="comfortable" asChild className="gap-1.5">
                                                                <Link href={`/admin/products/${product.id}/edit`}>
                                                                    <Pencil className="h-3.5 w-3.5" />
                                                                    <span>Edit</span>
                                                                </Link>
                                                            </Button>
                                                            <Button
                                                                aria-label="Delete item"
                                                                variant="destructive"
                                                                size="icon-lg"
                                                                onClick={() => setDeleteTarget(product)}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </DataListRow>
                                                </SortableItem>
                                            );
                                        })}
                                    </DataList>
                                </SortableContent>

                                <SortableOverlay<AutoProduct>>
                                    {({ item, fromIndex, toIndex }) =>
                                        item ? (
                                            <SortableFloatingOverlayCard
                                                image={item.image}
                                                title={item.name}
                                                subtitle={`${item.price} • ${item.category} • ${item.brand}`}
                                                fromIndex={fromIndex}
                                                toIndex={toIndex}
                                            />
                                        ) : null
                                    }
                                </SortableOverlay>
                            </Sortable>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Product</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            size="comfortable"
                            variant="destructive"
                            onClick={() => {
                                if (!deleteTarget?.id) return;
                                router.delete(`/admin/products/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete Product
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <ProductCategoryManager open={categoryManagerOpen} onOpenChange={setCategoryManagerOpen} categories={categories} />
        </AppLayout>
    );
}
