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
import { Head, router, useForm } from '@inertiajs/react';
import { Banknote, MessageCircle, Plus, Search, Settings2, Smartphone, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';

function PaymentToggle({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (checked: boolean) => void }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onCheckedChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                checked ? 'bg-primary' : 'bg-input'
            }`}
        >
            <span
                className={`pointer-events-none block h-5 w-5 rounded-full bg-background shadow-sm ring-0 transition-transform ${
                    checked ? 'translate-x-5' : 'translate-x-0'
                }`}
            />
        </button>
    );
}

interface ProductOrderItem {
    id: number;
    orderCode: string;
    productId: number | null;
    productName: string;
    productSku: string;
    itemType: string;
    unitPrice: number;
    deliveryFee?: number;
    quantity: number;
    totalAmount: number;
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    orderStatus: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
    paymentStatus: 'unpaid' | 'pending_verification' | 'paid';
    paymentMethod?: 'cod' | 'bkash' | 'nagad';
    paymentSenderNumber?: string;
    paymentTrxId?: string;
    createdAt: string;
}

interface PaymentSettingsConfig {
    codEnabled: boolean;
    codLabel: string;
    codInstructions: string;
    bkashEnabled: boolean;
    bkashNumber: string;
    bkashAccountType: 'Merchant' | 'Personal' | 'Agent';
    bkashInstructions: string;
    nagadEnabled: boolean;
    nagadNumber: string;
    nagadAccountType: 'Merchant' | 'Personal' | 'Agent';
    nagadInstructions: string;
    deliveryFee: number;
}

interface AdminProductOrdersProps {
    orders: ProductOrderItem[];
    products: AutoProduct[];
    stats: {
        paidRevenue: number;
        pendingDue: number;
    };
    paymentSettings: PaymentSettingsConfig;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Product Orders', href: '/admin/product-orders' },
];

export default function AdminProductOrders({ orders, products, stats, paymentSettings }: AdminProductOrdersProps) {
    const [orderSearch, setOrderSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | ProductOrderItem['orderStatus']>('all');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);

    const paymentForm = useForm({
        cod_enabled: paymentSettings?.codEnabled ?? true,
        cod_label: paymentSettings?.codLabel ?? 'Cash on Delivery',
        cod_instructions: paymentSettings?.codInstructions ?? '',
        bkash_enabled: paymentSettings?.bkashEnabled ?? true,
        bkash_number: paymentSettings?.bkashNumber ?? '',
        bkash_account_type: paymentSettings?.bkashAccountType ?? 'Merchant',
        bkash_instructions: paymentSettings?.bkashInstructions ?? '',
        nagad_enabled: paymentSettings?.nagadEnabled ?? false,
        nagad_number: paymentSettings?.nagadNumber ?? '',
        nagad_account_type: paymentSettings?.nagadAccountType ?? 'Personal',
        nagad_instructions: paymentSettings?.nagadInstructions ?? '',
        delivery_fee: paymentSettings?.deliveryFee ?? 0,
    });

    const savePaymentSettings = (e: React.FormEvent) => {
        e.preventDefault();
        paymentForm.patch('/admin/product-orders/payment-settings', {
            preserveScroll: true,
            onSuccess: () => {
                setPaymentDialogOpen(false);
                toast.success('Payment settings updated.');
            },
            onError: (errors) => {
                const first = Object.values(errors)[0];
                if (first) toast.error(String(first));
            },
        });
    };

    const [orderDialogOpen, setOrderDialogOpen] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<string>('');
    const [unitPrice, setUnitPrice] = useState<string>('0');
    const [quantity, setQuantity] = useState<string>('1');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('Counter Pickup — Porabari Bazar');
    const [paymentStatus, setPaymentStatus] = useState<'unpaid' | 'paid'>('paid');
    const [submitting, setSubmitting] = useState(false);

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
        router.post(
            '/admin/products/orders',
            {
                product_id: selectedProductId ? Number(selectedProductId) : null,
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
            <Head title="Product Orders" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Product Orders ({orders.length})
                                </CardTitle>
                                <Badge variant="secondary" className="font-mono text-xs">
                                    Paid ৳{stats.paidRevenue.toLocaleString()} • Due ৳{stats.pendingDue.toLocaleString()}
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Manage online &amp; counter sales, payment collection, and delivery status.
                            </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setPaymentDialogOpen(true)}
                                className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm"
                            >
                                <Settings2 className="h-4 w-4 text-primary" />
                                <span>Payment Settings</span>
                            </Button>

                            <Button
                                onClick={openNewOrder}
                                className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm"
                            >
                                <Plus className="h-4 w-4" />
                                <span>New Order</span>
                            </Button>
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-4 p-6">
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
                                                        <Badge variant="secondary" className="text-xs uppercase">
                                                            {order.paymentMethod === 'cod'
                                                                ? 'COD'
                                                                : order.paymentMethod || 'COD'}
                                                        </Badge>
                                                        <Badge
                                                            variant={order.paymentStatus === 'paid' ? 'default' : 'outline'}
                                                            className={`text-xs capitalize ${
                                                                order.paymentStatus === 'pending_verification'
                                                                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                                                                    : ''
                                                            }`}
                                                        >
                                                            {order.paymentStatus.replace('_', ' ')}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                        <span className="font-semibold text-foreground">{order.customerName}</span>
                                                        <span>({order.customerPhone})</span>
                                                        {order.deliveryAddress && (
                                                            <>
                                                                <span>•</span>
                                                                <span>{order.deliveryAddress}</span>
                                                            </>
                                                        )}
                                                        {order.paymentTrxId && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="font-mono font-semibold text-foreground">
                                                                    TrxID: {order.paymentTrxId}
                                                                    {order.paymentSenderNumber ? ` (${order.paymentSenderNumber})` : ''}
                                                                </span>
                                                            </>
                                                        )}
                                                        <span>•</span>
                                                        <span>{order.createdAt}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                <span className="mr-1 font-mono text-base font-extrabold text-primary">
                                                    ৳{order.totalAmount.toLocaleString()}
                                                </span>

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
                                                    <SelectTrigger className="h-9 w-[140px] text-xs capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="unpaid">Unpaid</SelectItem>
                                                        <SelectItem value="pending_verification">Pending Verify</SelectItem>
                                                        <SelectItem value="paid">Paid</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    asChild
                                                    className="h-9 w-9 text-emerald-700 dark:text-emerald-400"
                                                    title="Send WhatsApp update"
                                                >
                                                    <a
                                                        href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '').replace(/^0/, '880')}?text=${encodeURIComponent(
                                                            `Assalamu Alaikum ${order.customerName}, your order ${order.orderCode} (${order.productName}) at Bismillah Automobile is "${order.orderStatus.toUpperCase()}". Total: ৳${order.totalAmount.toLocaleString()}.`,
                                                        )}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        <MessageCircle className="h-4 w-4" />
                                                    </a>
                                                </Button>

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
                    </CardContent>
                </Card>
            </div>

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

            {/* Admin Payment Settings Control Dialog */}
            <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Order Payment &amp; Delivery Settings</DialogTitle>
                        <DialogDescription>
                            Control which payment methods customers can use at checkout (COD, bKash, Nagad) and set delivery charges.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={savePaymentSettings} className="space-y-5">
                        {/* Cash on Delivery */}
                        <div className="border-border bg-muted/25 space-y-3 rounded-2xl border p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-xl">
                                        <Banknote className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-foreground">Cash on Delivery (COD)</p>
                                        <p className="text-xs text-muted-foreground">Pay cash upon delivery or pickup</p>
                                    </div>
                                </div>
                                <PaymentToggle
                                    checked={paymentForm.data.cod_enabled}
                                    onCheckedChange={(checked) => paymentForm.setData('cod_enabled', checked)}
                                />
                            </div>
                            {paymentForm.data.cod_enabled && (
                                <div className="space-y-2.5 pt-1">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Display Label</Label>
                                        <Input
                                            value={paymentForm.data.cod_label}
                                            onChange={(e) => paymentForm.setData('cod_label', e.target.value)}
                                            className="h-9 text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Checkout Instructions</Label>
                                        <Input
                                            value={paymentForm.data.cod_instructions}
                                            onChange={(e) => paymentForm.setData('cod_instructions', e.target.value)}
                                            className="h-9 text-xs"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* bKash */}
                        <div className="border-border bg-muted/25 space-y-3 rounded-2xl border p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E2136E]/10 text-[#E2136E]">
                                        <Smartphone className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-foreground">bKash Payment</p>
                                        <p className="text-xs text-muted-foreground">Collect TrxID &amp; sender number</p>
                                    </div>
                                </div>
                                <PaymentToggle
                                    checked={paymentForm.data.bkash_enabled}
                                    onCheckedChange={(checked) => paymentForm.setData('bkash_enabled', checked)}
                                />
                            </div>
                            {paymentForm.data.bkash_enabled && (
                                <div className="space-y-2.5 pt-1">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div className="space-y-1">
                                            <Label className="text-xs">bKash Number</Label>
                                            <Input
                                                value={paymentForm.data.bkash_number}
                                                onChange={(e) => paymentForm.setData('bkash_number', e.target.value)}
                                                placeholder="01XXXXXXXXX"
                                                className="h-9 font-mono text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Account Type</Label>
                                            <Select
                                                value={paymentForm.data.bkash_account_type}
                                                onValueChange={(val: 'Merchant' | 'Personal' | 'Agent') =>
                                                    paymentForm.setData('bkash_account_type', val)
                                                }
                                            >
                                                <SelectTrigger className="h-9 text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Merchant">Merchant</SelectItem>
                                                    <SelectItem value="Personal">Personal</SelectItem>
                                                    <SelectItem value="Agent">Agent</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">bKash Instructions</Label>
                                        <Input
                                            value={paymentForm.data.bkash_instructions}
                                            onChange={(e) => paymentForm.setData('bkash_instructions', e.target.value)}
                                            className="h-9 text-xs"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Nagad */}
                        <div className="border-border bg-muted/25 space-y-3 rounded-2xl border p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6921E]/10 text-[#F6921E]">
                                        <Smartphone className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-foreground">Nagad Payment</p>
                                        <p className="text-xs text-muted-foreground">Optional Nagad mobile banking</p>
                                    </div>
                                </div>
                                <PaymentToggle
                                    checked={paymentForm.data.nagad_enabled}
                                    onCheckedChange={(checked) => paymentForm.setData('nagad_enabled', checked)}
                                />
                            </div>
                            {paymentForm.data.nagad_enabled && (
                                <div className="space-y-2.5 pt-1">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Nagad Number</Label>
                                            <Input
                                                value={paymentForm.data.nagad_number}
                                                onChange={(e) => paymentForm.setData('nagad_number', e.target.value)}
                                                placeholder="01XXXXXXXXX"
                                                className="h-9 font-mono text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Account Type</Label>
                                            <Select
                                                value={paymentForm.data.nagad_account_type}
                                                onValueChange={(val: 'Merchant' | 'Personal' | 'Agent') =>
                                                    paymentForm.setData('nagad_account_type', val)
                                                }
                                            >
                                                <SelectTrigger className="h-9 text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Merchant">Merchant</SelectItem>
                                                    <SelectItem value="Personal">Personal</SelectItem>
                                                    <SelectItem value="Agent">Agent</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Nagad Instructions</Label>
                                        <Input
                                            value={paymentForm.data.nagad_instructions}
                                            onChange={(e) => paymentForm.setData('nagad_instructions', e.target.value)}
                                            className="h-9 text-xs"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Standard Delivery Fee */}
                        <div className="space-y-1.5">
                            <Label htmlFor="delivery-fee" className="text-xs font-semibold">
                                Standard Delivery Fee (BDT)
                            </Label>
                            <Input
                                id="delivery-fee"
                                type="number"
                                min={0}
                                value={paymentForm.data.delivery_fee}
                                onChange={(e) => paymentForm.setData('delivery_fee', Math.max(0, Number(e.target.value) || 0))}
                                className="h-9 font-mono text-xs"
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={paymentForm.processing}>
                                {paymentForm.processing ? 'Saving...' : 'Save Payment Settings'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
