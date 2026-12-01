import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

interface AdminProductsProps {
    products: AutoProduct[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products', href: '/admin/products' },
];

export default function AdminProducts({ products }: AdminProductsProps) {
    const [productSearch, setProductSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'part' | 'car'>('all');
    const [deleteTarget, setDeleteTarget] = useState<AutoProduct | null>(null);

    const filteredProducts = useMemo(() => {
        const q = productSearch.trim().toLowerCase();
        return products.filter((p) => {
            const matchesType = typeFilter === 'all' || (p.itemType ?? 'part') === typeFilter;
            const matchesSearch =
                !q ||
                p.name.toLowerCase().includes(q) ||
                p.brand.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q);
            return matchesType && matchesSearch;
        });
    }, [products, productSearch, typeFilter]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Products ({products.length})
                                </CardTitle>
                            </div>
                            <CardDescription className="text-sm">
                                Buy &amp; sell car parts, lubricants, batteries, and new or used vehicles.
                            </CardDescription>
                        </div>

                        <Button asChild className="h-9 gap-1.5 self-start rounded-full px-4 text-xs font-semibold sm:self-center sm:text-sm">
                            <Link href="/admin/products/create">
                                <Plus className="h-4 w-4" />
                                <span>Add Product</span>
                            </Link>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-4 p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-xs">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={productSearch}
                                    onChange={(e) => setProductSearch(e.target.value)}
                                    placeholder="Search part, car, brand, SKU..."
                                    className="h-9 pl-9 text-sm"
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
                                    <Button
                                        key={tab.id}
                                        size="sm"
                                        variant={typeFilter === tab.id ? 'default' : 'outline'}
                                        onClick={() => setTypeFilter(tab.id)}
                                        className="h-8 rounded-full px-3.5 text-xs font-semibold"
                                    >
                                        {tab.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {filteredProducts.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No products found.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {filteredProducts.map((product, index) => (
                                    <div
                                        key={product.slug}
                                        className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                                <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-base font-bold text-foreground">{product.name}</span>
                                                    <Badge variant="outline" className="text-[11px] capitalize">
                                                        {product.itemType === 'car' ? `Car (${product.condition ?? 'used'})` : 'Part'}
                                                    </Badge>
                                                    <Badge variant={product.isActive ? 'default' : 'secondary'} className="text-[11px]">
                                                        {product.isActive ? product.stockStatus : 'Hidden'}
                                                    </Badge>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    <span className="font-mono font-bold text-primary">{product.price}</span>
                                                    <span>•</span>
                                                    <span>{product.brand}</span>
                                                    <span>•</span>
                                                    <span className="font-mono">{product.sku}</span>
                                                    <span>•</span>
                                                    <span>Qty: {product.stockQty ?? 0}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === 0 || Boolean(productSearch) || typeFilter !== 'all'}
                                                onClick={() =>
                                                    router.patch(`/admin/products/${product.id}/move`, { direction: 'up' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === filteredProducts.length - 1 || Boolean(productSearch) || typeFilter !== 'all'}
                                                onClick={() =>
                                                    router.patch(`/admin/products/${product.id}/move`, { direction: 'down' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => router.patch(`/admin/products/${product.id}/toggle`, {}, { preserveScroll: true })}
                                                className="h-9 gap-1.5 px-3"
                                            >
                                                {product.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{product.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            {product.isActive && (
                                                <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 px-3">
                                                    <a href={`/products/${product.slug}`} target="_blank" rel="noreferrer">
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>View</span>
                                                    </a>
                                                </Button>
                                            )}
                                            <Button variant="secondary" size="sm" asChild className="h-9 gap-1.5 px-3.5">
                                                <Link href={`/admin/products/${product.id}/edit`}>
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
                                                onClick={() => setDeleteTarget(product)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Product</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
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
        </AppLayout>
    );
}
