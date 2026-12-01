import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { History, Minus, PackageCheck, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

interface StockMovementItem {
    id: number;
    productId: number;
    productName: string;
    productSku: string;
    type: 'in' | 'out' | 'adjustment';
    quantityChange: number;
    previousQty: number;
    newQty: number;
    reason: string;
    referenceCode: string;
    actorName: string;
    createdAt: string;
}

interface AdminStockProps {
    products: AutoProduct[];
    stockMovements: StockMovementItem[];
    stockSummary: {
        totalUnits: number;
        lowStockCount: number;
        outOfStockCount: number;
        inventoryValue: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Stock Management', href: '/admin/stock' },
];

export default function AdminStock({ products, stockMovements, stockSummary }: AdminStockProps) {
    const [stockSearch, setStockSearch] = useState('');
    const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'healthy'>('all');
    const [showHistory, setShowHistory] = useState(false);

    const [adjustTarget, setAdjustTarget] = useState<AutoProduct | null>(null);
    const [adjustMode, setAdjustMode] = useState<'add' | 'reduce' | 'set'>('add');
    const [adjustQty, setAdjustQty] = useState<string>('5');
    const [adjustReason, setAdjustReason] = useState<string>('');
    const [adjusting, setAdjusting] = useState(false);

    const filteredStockProducts = useMemo(() => {
        const q = stockSearch.trim().toLowerCase();
        return products.filter((p) => {
            const qty = p.stockQty ?? 0;
            const matchesStock =
                stockFilter === 'all' ||
                (stockFilter === 'out' && qty <= 0) ||
                (stockFilter === 'low' && qty > 0 && qty <= 5) ||
                (stockFilter === 'healthy' && qty > 5);
            const matchesSearch =
                !q ||
                p.name.toLowerCase().includes(q) ||
                p.brand.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q);
            return matchesStock && matchesSearch;
        });
    }, [products, stockSearch, stockFilter]);

    const quickAdjustStock = (product: AutoProduct, mode: 'add' | 'reduce', qty: number, reason: string) => {
        if (!product.id) return;
        router.patch(
            `/admin/products/${product.id}/stock`,
            { mode, quantity: qty, reason },
            {
                preserveScroll: true,
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
            },
        );
    };

    const openAdjustDialog = (product: AutoProduct) => {
        setAdjustTarget(product);
        setAdjustMode('add');
        setAdjustQty('5');
        setAdjustReason('');
    };

    const submitAdjustStock = (e: React.FormEvent) => {
        e.preventDefault();
        if (!adjustTarget?.id) return;
        setAdjusting(true);
        router.patch(
            `/admin/products/${adjustTarget.id}/stock`,
            {
                mode: adjustMode,
                quantity: Math.max(0, Number(adjustQty) || 0),
                reason: adjustReason.trim() || undefined,
            },
            {
                preserveScroll: true,
                onSuccess: () => setAdjustTarget(null),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setAdjusting(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Stock Management" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                Stock Management
                            </CardTitle>
                            <CardDescription className="text-sm">
                                Monitor inventory levels, restock quickly, and track every stock movement.
                            </CardDescription>
                        </div>

                        <Button
                            variant={showHistory ? 'default' : 'outline'}
                            onClick={() => setShowHistory((prev) => !prev)}
                            className="h-9 gap-1.5 self-start rounded-full px-4 text-xs font-semibold sm:self-center sm:text-sm"
                        >
                            <History className="h-4 w-4" />
                            <span>{showHistory ? 'Hide History' : 'Stock History'}</span>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-5 p-6">
                        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                            <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Total Units
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-foreground">
                                    {stockSummary.totalUnits}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Low Stock (≤ 5)
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                                    {stockSummary.lowStockCount}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Out of Stock
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-destructive">
                                    {stockSummary.outOfStockCount}
                                </p>
                            </div>
                            <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Stock Value
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-primary">
                                    ৳{stockSummary.inventoryValue.toLocaleString()}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-xs">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={stockSearch}
                                    onChange={(e) => setStockSearch(e.target.value)}
                                    placeholder="Search product or SKU..."
                                    className="h-9 pl-9 text-sm"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(
                                    [
                                        { id: 'all', label: 'All' },
                                        { id: 'low', label: 'Low Stock (≤5)' },
                                        { id: 'out', label: 'Out of Stock' },
                                        { id: 'healthy', label: 'Healthy (>5)' },
                                    ] as const
                                ).map((f) => (
                                    <Button
                                        key={f.id}
                                        size="sm"
                                        variant={stockFilter === f.id ? 'default' : 'outline'}
                                        onClick={() => setStockFilter(f.id)}
                                        className="h-8 rounded-full px-3 text-xs font-semibold"
                                    >
                                        {f.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {filteredStockProducts.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No products match this stock filter.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {filteredStockProducts.map((product) => {
                                    const qty = product.stockQty ?? 0;
                                    return (
                                        <div
                                            key={product.slug}
                                            className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                        >
                                            <div className="flex min-w-0 items-center gap-3.5">
                                                <div className="h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                                    <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                                                </div>
                                                <div className="min-w-0 space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-bold text-foreground">{product.name}</span>
                                                        <Badge
                                                            variant={
                                                                qty <= 0
                                                                    ? 'destructive'
                                                                    : qty <= 5
                                                                      ? 'secondary'
                                                                      : 'default'
                                                            }
                                                            className="text-[11px]"
                                                        >
                                                            {product.stockStatus}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                        <span className="font-mono">{product.sku}</span>
                                                        <span>•</span>
                                                        <span>{product.brand}</span>
                                                        <span>•</span>
                                                        <span className="font-mono font-semibold text-foreground">{product.price}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                <div className="flex items-center rounded-full border border-border bg-muted/40 px-3 py-1">
                                                    <span className="mr-1.5 text-xs text-muted-foreground">In Stock:</span>
                                                    <span className="font-mono text-sm font-extrabold text-foreground">{qty}</span>
                                                </div>

                                                <div className="inline-flex items-center gap-1 rounded-full border border-border bg-background p-0.5">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 rounded-full"
                                                        disabled={qty <= 0}
                                                        onClick={() => quickAdjustStock(product, 'reduce', 1, 'Quick Stock -1')}
                                                        title="Decrease by 1"
                                                    >
                                                        <Minus className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 rounded-full px-2 text-xs font-bold"
                                                        onClick={() => quickAdjustStock(product, 'add', 1, 'Quick Restock +1')}
                                                    >
                                                        +1
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 rounded-full px-2 text-xs font-bold"
                                                        onClick={() => quickAdjustStock(product, 'add', 5, 'Quick Restock +5')}
                                                    >
                                                        +5
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 rounded-full px-2 text-xs font-bold"
                                                        onClick={() => quickAdjustStock(product, 'add', 10, 'Quick Restock +10')}
                                                    >
                                                        +10
                                                    </Button>
                                                </div>

                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="sm"
                                                    className="h-8 gap-1.5 rounded-full px-3 text-xs font-semibold"
                                                    onClick={() => openAdjustDialog(product)}
                                                >
                                                    <PackageCheck className="h-3.5 w-3.5" />
                                                    <span>Adjust</span>
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {showHistory && (
                            <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                                        <History className="h-4 w-4 text-primary" />
                                        Recent Stock Movements
                                    </h3>
                                    <span className="text-xs text-muted-foreground">
                                        Latest {stockMovements.length} entries
                                    </span>
                                </div>

                                {stockMovements.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-muted-foreground">
                                        No stock movements recorded yet. Restock or place an order to see live ledger entries.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-border rounded-xl border border-border bg-card">
                                        {stockMovements.map((mv) => (
                                            <div
                                                key={mv.id}
                                                className="flex flex-col gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div className="space-y-0.5">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Badge
                                                            variant={
                                                                mv.quantityChange > 0
                                                                    ? 'default'
                                                                    : mv.quantityChange < 0
                                                                      ? 'destructive'
                                                                      : 'secondary'
                                                            }
                                                            className="font-mono text-[11px]"
                                                        >
                                                            {mv.quantityChange > 0 ? `+${mv.quantityChange}` : mv.quantityChange}
                                                        </Badge>
                                                        <span className="font-semibold text-foreground">{mv.productName}</span>
                                                        {mv.referenceCode && (
                                                            <span className="font-mono text-[11px] text-primary">{mv.referenceCode}</span>
                                                        )}
                                                    </div>
                                                    <p className="text-muted-foreground">
                                                        {mv.reason} • Qty: {mv.previousQty} →{' '}
                                                        <strong className="text-foreground">{mv.newQty}</strong>
                                                    </p>
                                                </div>
                                                <div className="text-muted-foreground sm:text-right">
                                                    <p className="font-medium text-foreground">{mv.actorName}</p>
                                                    <p>{mv.createdAt}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog open={Boolean(adjustTarget)} onOpenChange={(open) => !open && setAdjustTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Adjust Stock</DialogTitle>
                        <DialogDescription>
                            {adjustTarget?.name} • Current stock:{' '}
                            <strong className="text-foreground">{adjustTarget?.stockQty ?? 0}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitAdjustStock} className="space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                            {(
                                [
                                    { id: 'add', label: 'Add (+)' },
                                    { id: 'reduce', label: 'Reduce (-)' },
                                    { id: 'set', label: 'Set Exact (=)' },
                                ] as const
                            ).map((m) => (
                                <Button
                                    key={m.id}
                                    type="button"
                                    size="sm"
                                    variant={adjustMode === m.id ? 'default' : 'outline'}
                                    onClick={() => setAdjustMode(m.id)}
                                    className="h-9 text-xs font-semibold"
                                >
                                    {m.label}
                                </Button>
                            ))}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Quantity</label>
                            <Input
                                type="number"
                                min={0}
                                max={100000}
                                required
                                value={adjustQty}
                                onChange={(e) => setAdjustQty(e.target.value)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Reason / Note (Optional)</label>
                            <Input
                                value={adjustReason}
                                onChange={(e) => setAdjustReason(e.target.value)}
                                placeholder={
                                    adjustMode === 'add'
                                        ? 'e.g. Supplier restock'
                                        : adjustMode === 'reduce'
                                          ? 'e.g. Damaged / Workshop use'
                                          : 'e.g. Physical inventory count'
                                }
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setAdjustTarget(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={adjusting}>
                                {adjusting ? 'Updating...' : 'Update Stock'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
