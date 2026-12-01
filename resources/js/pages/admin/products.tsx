import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

interface ProductOrderItem {
    id: number;
    orderCode: string;
    productId: number | null;
    productName: string;
    productSku: string;
    itemType: string;
    unitPrice: number;
    quantity: number;
    totalAmount: number;
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderStatus: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
    paymentStatus: 'unpaid' | 'paid';
    createdAt: string;
}

interface AdminProductsProps {
    products: AutoProduct[];
    orders: ProductOrderItem[];
    stats: {
        paidRevenue: number;
        pendingDue: number;
    };
    initialTab?: 'products' | 'orders';
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Products & Orders', href: '/admin/products' },
];

export default function AdminProducts({ products, orders, stats, initialTab = 'products' }: AdminProductsProps) {
    const [activeTab, setActiveTab] = useState<'products' | 'orders'>(initialTab);

    // Products tab state
    const [productSearch, setProductSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'part' | 'car'>('all');
    const [deleteTarget, setDeleteTarget] = useState<AutoProduct | null>(null);

    // Orders tab state
    const [orderSearch, setOrderSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | ProductOrderItem['orderStatus']>('all');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

    // Counter Sale / New Order Dialog
    const [orderDialogOpen, setOrderDialogOpen] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<string>('');
    const [unitPrice, setUnitPrice] = useState<string>('0');
    const [quantity, setQuantity] = useState<string>('1');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('Counter Pickup — Porabari Bazar');
    const [paymentStatus, setPaymentStatus] = useState<'unpaid' | 'paid'>('paid');
    const [submitting, setSubmitting] = useState(false);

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

    const filteredOrders = useMemo(() => {
        const q = orderSearch.trim().toLowerCase();
        return orders.filter((o) => {
            const matchesStatus = statusFilter === 'all' || o.orderStatus === statusFilter;
            const matchesSearch =
                !q ||
                o.orderCode.toLowerCase().includes(q) ||
                o.productName.toLowerCase().includes(q) ||
                o.customerName.toLowerCase().includes(q) ||
                o.customerPhone.toLowerCase().includes(q);
            return matchesStatus && matchesSearch;
        });
    }, [orders, orderSearch, statusFilter]);

    const allOrdersSelected =
        filteredOrders.length > 0 && filteredOrders.every((o) => selectedIds.includes(o.id));

    const toggleSelectAll = (checked: boolean) => {
        setSelectedIds(checked ? filteredOrders.map((o) => o.id) : []);
    };

    const toggleSelectOne = (id: number, checked: boolean) => {
        setSelectedIds((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((item) => item !== id)));
    };

    const runBulkOrderAction = (action: 'confirm' | 'deliver' | 'cancel' | 'mark_paid' | 'mark_unpaid' | 'delete') => {
        if (selectedIds.length === 0) return;
        router.post(
            '/admin/products/orders/bulk',
            { ids: selectedIds, action },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds([]);
                    setBulkDeleteOpen(false);
                },
            },
        );
    };

    const openNewOrder = () => {
        const first = products[0];
        setSelectedProductId(first?.id ? String(first.id) : '');
        setUnitPrice(first?.priceNumeric ? String(first.priceNumeric) : '0');
        setQuantity('1');
        setCustomerName('');
        setCustomerPhone('');
        setDeliveryAddress('Counter Pickup — Porabari Bazar');
        setPaymentStatus('paid');
        setOrderDialogOpen(true);
    };

    const submitOrder = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        const product = products.find((p) => String(p.id) === selectedProductId);

        router.post(
            '/admin/products/orders',
            {
                product_id: product?.id ?? null,
                product_name: product?.name ?? 'Custom Item',
                unit_price: Number(unitPrice || 0),
                quantity: Number(quantity || 1),
                customer_name: customerName,
                customer_phone: customerPhone,
                delivery_address: deliveryAddress,
                order_status: 'confirmed',
                payment_status: paymentStatus,
            },
            {
                preserveScroll: true,
                onSuccess: () => setOrderDialogOpen(false),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products & Orders" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Products &amp; Orders
                                </CardTitle>
                                <Badge variant="secondary" className="font-mono text-xs">
                                    Paid ৳{stats.paidRevenue.toLocaleString()} • Due ৳{stats.pendingDue.toLocaleString()}
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Buy &amp; sell car parts, lubricants, batteries, and new or used vehicles.
                            </CardDescription>

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                <Button
                                    size="sm"
                                    variant={activeTab === 'products' ? 'default' : 'outline'}
                                    onClick={() => setActiveTab('products')}
                                    className="h-9 rounded-full px-4 text-xs font-semibold sm:text-sm"
                                >
                                    Products ({products.length})
                                </Button>
                                <Button
                                    size="sm"
                                    variant={activeTab === 'orders' ? 'default' : 'outline'}
                                    onClick={() => setActiveTab('orders')}
                                    className="h-9 rounded-full px-4 text-xs font-semibold sm:text-sm"
                                >
                                    Orders ({orders.length})
                                </Button>
                            </div>
                        </div>

                        <div className="self-start sm:self-center">
                            {activeTab === 'products' ? (
                                <Button asChild className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm">
                                    <Link href="/admin/products/create">
                                        <Plus className="h-4 w-4" />
                                        <span>Add Product</span>
                                    </Link>
                                </Button>
                            ) : (
                                <Button onClick={openNewOrder} className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm">
                                    <Plus className="h-4 w-4" />
                                    <span>New Order</span>
                                </Button>
                            )}
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="p-6">
                        {activeTab === 'products' ? (
                            <div className="space-y-4">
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
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="relative w-full sm:max-w-xs">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            value={orderSearch}
                                            onChange={(e) => setOrderSearch(e.target.value)}
                                            placeholder="Search order, product, customer..."
                                            className="h-9 pl-9 text-sm"
                                        />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {(['all', 'pending', 'confirmed', 'delivered', 'cancelled'] as const).map((st) => (
                                            <Button
                                                key={st}
                                                size="sm"
                                                variant={statusFilter === st ? 'default' : 'outline'}
                                                onClick={() => setStatusFilter(st)}
                                                className="h-8 rounded-full px-3 text-xs capitalize"
                                            >
                                                {st}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {filteredOrders.length === 0 ? (
                                    <div className="py-14 text-center text-sm text-muted-foreground">
                                        No orders yet. Click <strong>New Order</strong> for counter sales, or online orders will appear here.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-3.5 lg:flex-row lg:items-center lg:justify-between">
                                            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                                                <Checkbox
                                                    checked={allOrdersSelected}
                                                    onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))}
                                                />
                                                <span>Select All ({filteredOrders.length})</span>
                                                {selectedIds.length > 0 && <Badge className="ml-1">{selectedIds.length} selected</Badge>}
                                            </label>

                                            {selectedIds.length > 0 && (
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <Button size="sm" onClick={() => runBulkOrderAction('confirm')} className="h-8 rounded-full px-3 text-xs">
                                                        Confirm
                                                    </Button>
                                                    <Button size="sm" variant="secondary" onClick={() => runBulkOrderAction('deliver')} className="h-8 rounded-full px-3 text-xs">
                                                        Delivered
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => runBulkOrderAction('mark_paid')} className="h-8 rounded-full px-3 text-xs">
                                                        Mark Paid
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => runBulkOrderAction('mark_unpaid')} className="h-8 rounded-full px-3 text-xs">
                                                        Mark Unpaid
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => runBulkOrderAction('cancel')} className="h-8 rounded-full px-3 text-xs">
                                                        Cancel
                                                    </Button>
                                                    <Button size="sm" variant="destructive" onClick={() => setBulkDeleteOpen(true)} className="h-8 rounded-full px-3 text-xs">
                                                        Delete
                                                    </Button>
                                                    <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])} className="h-8 px-2.5 text-xs">
                                                        Clear
                                                    </Button>
                                                </div>
                                            )}
                                        </div>

                                        {filteredOrders.map((order) => {
                                            const isSelected = selectedIds.includes(order.id);
                                            return (
                                                <div
                                                    key={order.id}
                                                    className={`flex flex-col gap-4 rounded-2xl border p-4 transition-colors xl:flex-row xl:items-center xl:justify-between ${
                                                        isSelected ? 'border-primary/50 bg-primary/5' : 'border-border bg-card hover:bg-muted/20'
                                                    }`}
                                                >
                                                    <div className="flex min-w-0 items-start gap-3">
                                                        <Checkbox
                                                            checked={isSelected}
                                                            onCheckedChange={(checked) => toggleSelectOne(order.id, Boolean(checked))}
                                                            className="mt-1"
                                                        />
                                                        <div className="min-w-0 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="font-mono text-xs font-bold text-primary">{order.orderCode}</span>
                                                                <span className="text-base font-bold text-foreground">{order.productName}</span>
                                                                <Badge variant="outline" className="text-xs">
                                                                    Qty: {order.quantity}
                                                                </Badge>
                                                                <Badge variant={order.paymentStatus === 'paid' ? 'default' : 'outline'} className="text-xs capitalize">
                                                                    {order.paymentStatus}
                                                                </Badge>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                                <span className="font-semibold text-foreground">{order.customerName}</span>
                                                                <span>•</span>
                                                                <span>{order.customerPhone}</span>
                                                                {order.deliveryAddress && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span>{order.deliveryAddress}</span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                                        <div className="rounded-xl bg-muted/50 px-3.5 py-1.5 font-mono text-sm font-extrabold text-primary">
                                                            ৳ {order.totalAmount.toLocaleString()}
                                                        </div>

                                                        <Select
                                                            value={order.orderStatus}
                                                            onValueChange={(val) =>
                                                                router.put(`/admin/products/orders/${order.id}`, { order_status: val }, { preserveScroll: true })
                                                            }
                                                        >
                                                            <SelectTrigger className="h-9 w-[125px] text-xs capitalize">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="pending">Pending</SelectItem>
                                                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                                                <SelectItem value="delivered">Delivered</SelectItem>
                                                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                                            </SelectContent>
                                                        </Select>

                                                        <Select
                                                            value={order.paymentStatus}
                                                            onValueChange={(val) =>
                                                                router.put(`/admin/products/orders/${order.id}`, { payment_status: val }, { preserveScroll: true })
                                                            }
                                                        >
                                                            <SelectTrigger className="h-9 w-[105px] text-xs capitalize">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="unpaid">Unpaid</SelectItem>
                                                                <SelectItem value="paid">Paid</SelectItem>
                                                            </SelectContent>
                                                        </Select>

                                                        <Button
                                                            variant="destructive"
                                                            size="icon"
                                                            className="h-9 w-9"
                                                            onClick={() =>
                                                                router.delete(`/admin/products/orders/${order.id}`, { preserveScroll: true })
                                                            }
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Delete Product Confirmation */}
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

            {/* New Counter Order Dialog */}
            <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>New Product / Car Order</DialogTitle>
                        <DialogDescription>Record a walk-in or phone sale.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitOrder} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Select Product / Car</label>
                            <Select
                                value={selectedProductId}
                                onValueChange={(val) => {
                                    setSelectedProductId(val);
                                    const found = products.find((p) => String(p.id) === val);
                                    if (found?.priceNumeric !== undefined) setUnitPrice(String(found.priceNumeric));
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose item" />
                                </SelectTrigger>
                                <SelectContent>
                                    {products.map((p) => (
                                        <SelectItem key={p.slug} value={String(p.id)}>
                                            {p.name} ({p.price})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Unit Price (৳)</label>
                                <Input type="number" min={0} required value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Quantity</label>
                                <Input type="number" min={1} required value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Customer Name</label>
                                <Input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Phone</label>
                                <Input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Delivery / Pickup</label>
                                <Input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Payment</label>
                                <Select value={paymentStatus} onValueChange={(v) => setPaymentStatus(v as 'unpaid' | 'paid')}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="unpaid">Unpaid</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOrderDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Order'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Bulk Delete Confirmation */}
            <Dialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Selected Orders</DialogTitle>
                        <DialogDescription>
                            Delete <strong>{selectedIds.length}</strong> selected order(s)?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setBulkDeleteOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={() => runBulkOrderAction('delete')}>
                            Delete {selectedIds.length} Order(s)
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
