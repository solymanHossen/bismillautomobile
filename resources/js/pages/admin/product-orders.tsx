import { PosReceiptModal, type PosReceiptData } from '@/components/admin/pos-receipt-modal';
import {
    PosInvoiceEmailModal,
    QuickPosBillModal,
    type LinkedPosInvoice,
    type QuickPosBillSource,
    type QuickPosLineItem,
} from '@/components/admin/quick-pos-bill-modal';
import { CountFilterButton } from '@/components/dashboard/count-filter-button';
import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { countItemsBy } from '@/lib/filter-counts';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Banknote, CheckCircle2, Mail, MailCheck, MessageCircle, Plus, Printer, Receipt, Search, Settings2, Smartphone, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

function PaymentToggle({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: (checked: boolean) => void }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onCheckedChange(!checked)}
            className={`focus-visible:ring-ring relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:ring-2 focus-visible:outline-none ${
                checked ? 'bg-primary' : 'bg-input'
            }`}
        >
            <span
                className={`bg-background pointer-events-none block h-5 w-5 rounded-full shadow-sm ring-0 transition-transform ${
                    checked ? 'translate-x-5' : 'translate-x-0'
                }`}
            />
        </button>
    );
}

interface OrderLineItem {
    id: number;
    productId: number | null;
    productName: string;
    productSku: string;
    itemType: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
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
    discount?: number;
    quantity: number;
    totalAmount: number;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    deliveryAddress: string;
    orderStatus: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
    paymentStatus: 'unpaid' | 'pending_verification' | 'paid';
    paymentMethod?: 'cod' | 'bkash' | 'nagad';
    paymentSenderNumber?: string;
    paymentTrxId?: string;
    items?: OrderLineItem[];
    itemCount?: number;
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
    linkedInvoices?: Record<number, LinkedPosInvoice>;
    products: AutoProduct[];
    stats: {
        paidRevenue: number;
        pendingDue: number;
    };
    paymentSettings: PaymentSettingsConfig;
}

function buildOrderBillSource(order: ProductOrderItem): QuickPosBillSource {
    const items: QuickPosLineItem[] = [];

    if (order.items && order.items.length > 0) {
        for (const line of order.items) {
            items.push({
                productId: line.productId,
                itemType: 'product',
                itemName: line.productName,
                sku: line.productSku || order.orderCode,
                unitPrice: line.unitPrice,
                quantity: line.quantity,
                deductStock: false,
            });
        }
    } else {
        items.push({
            productId: order.productId,
            itemType: 'product',
            itemName: order.productName,
            sku: order.productSku || order.orderCode,
            unitPrice: order.unitPrice,
            quantity: Math.max(1, order.quantity),
            deductStock: false,
        });
    }

    if ((order.deliveryFee ?? 0) > 0) {
        items.push({
            productId: null,
            itemType: 'custom',
            itemName: 'Delivery Charge',
            sku: 'DELIVERY',
            unitPrice: order.deliveryFee ?? 0,
            quantity: 1,
            deductStock: false,
        });
    }

    return {
        sourceType: 'product_order',
        sourceId: order.id,
        referenceCode: order.orderCode,
        sourceLabel: 'Order',
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail ?? '',
        discount: order.discount ?? 0,
        alreadyPaid: order.paymentStatus === 'paid',
        items,
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Product Orders', href: '/admin/product-orders' },
];

export default function AdminProductOrders({ orders, linkedInvoices = {}, products, stats, paymentSettings }: AdminProductOrdersProps) {
    const pageProps = usePage<SharedData & { flash?: { posInvoice?: LinkedPosInvoice } }>().props;
    const { auth } = pageProps;
    const canUsePos = auth?.user?.role === 'super-admin' || Boolean(auth?.permissions?.manage_pos_accounts);
    const [billSource, setBillSource] = useState<QuickPosBillSource | null>(null);
    const [receiptInvoice, setReceiptInvoice] = useState<PosReceiptData | null>(null);
    const [emailInvoice, setEmailInvoice] = useState<LinkedPosInvoice | null>(null);
    const lastFlashInvoiceIdRef = useRef<number | null>(null);

    useEffect(() => {
        const flashed = pageProps.flash?.posInvoice;
        if (flashed && flashed.id !== lastFlashInvoiceIdRef.current) {
            lastFlashInvoiceIdRef.current = flashed.id;
            setReceiptInvoice(flashed);
        }
    }, [pageProps.flash?.posInvoice]);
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
    const [customerEmail, setCustomerEmail] = useState('');
    const [sendEmail, setSendEmail] = useState(true);
    const [deliveryAddress, setDeliveryAddress] = useState('Counter Pickup — Porabari Bazar');
    const [paymentStatus, setPaymentStatus] = useState<'unpaid' | 'paid'>('paid');
    const [submitting, setSubmitting] = useState(false);

    const searchedOrders = useMemo(() => {
        const q = orderSearch.trim().toLowerCase();
        return orders.filter((o) => {
            const matchesSearch =
                !q ||
                o.orderCode.toLowerCase().includes(q) ||
                o.productName.toLowerCase().includes(q) ||
                Boolean(o.items?.some((line) => line.productName.toLowerCase().includes(q) || line.productSku.toLowerCase().includes(q))) ||
                o.customerName.toLowerCase().includes(q) ||
                o.customerPhone.toLowerCase().includes(q) ||
                (o.customerEmail ?? '').toLowerCase().includes(q);
            return matchesSearch;
        });
    }, [orders, orderSearch]);
    const statusCounts = useMemo(() => countItemsBy(searchedOrders, (o) => o.orderStatus), [searchedOrders]);
    const filteredOrders = searchedOrders.filter((o) => statusFilter === 'all' || o.orderStatus === statusFilter);

    const allOrdersSelected = filteredOrders.length > 0 && filteredOrders.every((o) => selectedIds.includes(o.id));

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
        setCustomerEmail('');
        setSendEmail(true);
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
                customer_email: customerEmail.trim() || null,
                send_email: Boolean(customerEmail.trim()) && sendEmail,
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

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <DashboardPageTitle>Product Orders ({orders.length})</DashboardPageTitle>
                            <Badge
                                variant="secondary"
                                className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                            >
                                Paid ৳{stats.paidRevenue.toLocaleString()} • Due ৳{stats.pendingDue.toLocaleString()}
                            </Badge>
                        </div>
                        <DashboardPageDescription>
                            Manage online &amp; counter sales, payment collection, and delivery status.
                        </DashboardPageDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                        <Button size="comfortable" type="button" variant="outline" onClick={() => setPaymentDialogOpen(true)} className="gap-1.5">
                            <Settings2 className="text-primary h-4 w-4" />
                            <span>Payment Settings</span>
                        </Button>

                        <Button size="comfortable" onClick={openNewOrder} className="gap-1.5">
                            <Plus className="h-4 w-4" />
                            <span>New Order</span>
                        </Button>
                    </div>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        <DataListToolbar>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="relative w-full sm:max-w-xs">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        density="comfortable"
                                        value={orderSearch}
                                        onChange={(e) => setOrderSearch(e.target.value)}
                                        placeholder="Search order, product, customer..."
                                        className="pl-9"
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {(['all', 'pending', 'confirmed', 'delivered', 'cancelled'] as const).map((st) => (
                                        <CountFilterButton
                                            key={st}
                                            size="comfortable"
                                            active={statusFilter === st}
                                            count={statusCounts[st] ?? 0}
                                            onClick={() => setStatusFilter(st)}
                                            className="capitalize"
                                        >
                                            {st}
                                        </CountFilterButton>
                                    ))}
                                </div>
                            </div>
                        </DataListToolbar>

                        {filteredOrders.length === 0 ? (
                            <DataListEmpty>
                                No orders yet. Click <strong>New Order</strong> for counter sales, or online orders will appear here.
                            </DataListEmpty>
                        ) : (
                            <DataList>
                                <DataListToolbar className="bg-muted/30 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                    <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                                        <Checkbox checked={allOrdersSelected} onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))} />
                                        <span>Select All ({filteredOrders.length})</span>
                                        {selectedIds.length > 0 && (
                                            <Badge
                                                variant="soft"
                                                className="ml-1 max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                            >
                                                {selectedIds.length} selected
                                            </Badge>
                                        )}
                                    </label>

                                    {selectedIds.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <Button size="comfortable" onClick={() => runBulkOrderAction('confirm')}>
                                                Confirm
                                            </Button>
                                            <Button size="comfortable" variant="secondary" onClick={() => runBulkOrderAction('deliver')}>
                                                Delivered
                                            </Button>
                                            <Button size="comfortable" variant="outline" onClick={() => runBulkOrderAction('mark_paid')}>
                                                Mark Paid
                                            </Button>
                                            <Button size="comfortable" variant="outline" onClick={() => runBulkOrderAction('mark_unpaid')}>
                                                Mark Unpaid
                                            </Button>
                                            <Button size="comfortable" variant="outline" onClick={() => runBulkOrderAction('cancel')}>
                                                Cancel
                                            </Button>
                                            <Button size="comfortable" variant="destructive" onClick={() => setBulkDeleteOpen(true)}>
                                                Delete
                                            </Button>
                                            <Button size="comfortable" variant="ghost" onClick={() => setSelectedIds([])}>
                                                Clear
                                            </Button>
                                        </div>
                                    )}
                                </DataListToolbar>

                                {filteredOrders.map((order) => {
                                    const isSelected = selectedIds.includes(order.id);
                                    const linkedInvoice = linkedInvoices[order.id] ?? null;
                                    return (
                                        <DataListRow
                                            key={order.id}
                                            className={`flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between ${
                                                isSelected ? 'bg-primary/5 hover:bg-primary/10' : ''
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
                                                        <span className="text-primary font-mono text-sm font-bold">{order.orderCode}</span>
                                                        <span className="text-foreground text-base font-bold">{order.productName}</span>
                                                        <Badge
                                                            variant="outline"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                        >
                                                            Qty: {order.quantity}
                                                        </Badge>
                                                        <Badge
                                                            variant="secondary"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold uppercase"
                                                        >
                                                            {order.paymentMethod === 'cod' ? 'COD' : order.paymentMethod || 'COD'}
                                                        </Badge>
                                                        <Badge
                                                            variant={order.paymentStatus === 'paid' ? 'soft' : 'outline'}
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                        >
                                                            {order.paymentStatus.replace('_', ' ')}
                                                        </Badge>
                                                        {linkedInvoice && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setReceiptInvoice(linkedInvoice)}
                                                                className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-xs font-bold transition-colors"
                                                                title="Open printable receipt"
                                                            >
                                                                <Receipt className="h-3 w-3" />
                                                                {linkedInvoice.invoiceCode}
                                                            </button>
                                                        )}
                                                        {linkedInvoice?.emailSentAt && (
                                                            <Badge
                                                                variant="outline"
                                                                className="gap-1 rounded-lg border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                                                            >
                                                                <MailCheck className="h-3 w-3" />
                                                                Emailed
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    {order.items && order.items.length > 1 && (
                                                        <div className="bg-muted/40 border-border/60 mt-1.5 flex flex-wrap gap-1.5 rounded-xl border p-2 text-xs">
                                                            {order.items.map((line) => (
                                                                <span
                                                                    key={line.id}
                                                                    className="bg-background border-border/70 inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 font-medium"
                                                                >
                                                                    <span className="text-foreground font-semibold">{line.productName}</span>
                                                                    <span className="text-muted-foreground font-mono">×{line.quantity}</span>
                                                                    <span className="text-primary font-mono font-bold">
                                                                        ৳{line.lineTotal.toLocaleString()}
                                                                    </span>
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                    <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                                        <span className="text-foreground font-semibold">{order.customerName}</span>
                                                        <span>({order.customerPhone})</span>
                                                        {order.customerEmail && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                                                    <Mail className="h-3.5 w-3.5" />
                                                                    {order.customerEmail}
                                                                </span>
                                                            </>
                                                        )}
                                                        {order.deliveryAddress && (
                                                            <>
                                                                <span>•</span>
                                                                <span>{order.deliveryAddress}</span>
                                                            </>
                                                        )}
                                                        {order.paymentTrxId && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="text-foreground font-mono font-semibold">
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

                                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                                                <span className="text-primary mr-1 font-mono text-base font-extrabold">
                                                    ৳{order.totalAmount.toLocaleString()}
                                                </span>

                                                <Select
                                                    value={order.orderStatus}
                                                    onValueChange={(val) =>
                                                        router.put(
                                                            `/admin/products/orders/${order.id}`,
                                                            { order_status: val },
                                                            { preserveScroll: true },
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger density="comfortable" className="w-[125px] capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                        <SelectItem value="pending">Pending</SelectItem>
                                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                                        <SelectItem value="delivered">Delivered</SelectItem>
                                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                <Select
                                                    value={order.paymentStatus}
                                                    onValueChange={(val) =>
                                                        router.put(
                                                            `/admin/products/orders/${order.id}`,
                                                            { payment_status: val },
                                                            { preserveScroll: true },
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger density="comfortable" className="w-[140px] capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                        <SelectItem value="unpaid">Unpaid</SelectItem>
                                                        <SelectItem value="pending_verification">Pending Verify</SelectItem>
                                                        <SelectItem value="paid">Paid</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                {canUsePos && order.orderStatus !== 'cancelled' && !linkedInvoice && (
                                                    <Button
                                                        type="button"
                                                        variant={order.paymentStatus !== 'paid' ? 'default' : 'secondary'}
                                                        size="comfortable"
                                                        onClick={() => setBillSource(buildOrderBillSource(order))}
                                                        className="gap-1.5 font-bold"
                                                        title="Open instant POS billing, payment & printable receipt"
                                                    >
                                                        <Receipt className={order.paymentStatus !== 'paid' ? 'h-3.5 w-3.5' : 'text-primary h-3.5 w-3.5'} />
                                                        <span>{order.paymentStatus === 'paid' ? 'Generate Receipt' : 'Bill & Receipt'}</span>
                                                    </Button>
                                                )}

                                                {canUsePos && linkedInvoice && (
                                                    <>
                                                        {linkedInvoice.dueAmount > 0 && order.orderStatus !== 'cancelled' && (
                                                            <Button
                                                                type="button"
                                                                size="comfortable"
                                                                variant="default"
                                                                onClick={() =>
                                                                    router.patch(
                                                                        `/admin/pos/${linkedInvoice.id}/payment`,
                                                                        { paid_amount: linkedInvoice.totalAmount },
                                                                        { preserveScroll: true },
                                                                    )
                                                                }
                                                                className="gap-1 font-bold"
                                                            >
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                                <span>Collect ৳{linkedInvoice.dueAmount.toLocaleString()}</span>
                                                            </Button>
                                                        )}
                                                        <Button
                                                            type="button"
                                                            size="comfortable"
                                                            variant="secondary"
                                                            onClick={() => setReceiptInvoice(linkedInvoice)}
                                                            className="gap-1.5 font-bold"
                                                            title="Print A4 invoice or 80mm POS receipt"
                                                        >
                                                            <Printer className="text-primary h-3.5 w-3.5" />
                                                            <span>Receipt</span>
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="icon-lg"
                                                            variant="outline"
                                                            onClick={() => setEmailInvoice(linkedInvoice)}
                                                            title={linkedInvoice.emailSentAt ? 'Resend receipt email' : 'Email receipt'}
                                                        >
                                                            <Mail className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                )}

                                                <Button
                                                    variant="outline"
                                                    size="icon-lg"
                                                    asChild
                                                    className="text-emerald-700 dark:text-emerald-400"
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
                                                    aria-label="Delete item"
                                                    variant="destructive"
                                                    size="icon-lg"
                                                    onClick={() => router.delete(`/admin/products/orders/${order.id}`, { preserveScroll: true })}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </DataListRow>
                                    );
                                })}
                            </DataList>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">New Product / Car Order</DialogTitle>
                        <DialogDescription className="text-base leading-7">Record a walk-in or phone sale.</DialogDescription>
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
                                <SelectTrigger density="comfortable">
                                    <SelectValue placeholder="Choose item" />
                                </SelectTrigger>
                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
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
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    required
                                    value={unitPrice}
                                    onChange={(e) => setUnitPrice(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Quantity</label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={1}
                                    required
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Customer Name</label>
                                <Input density="comfortable" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Phone</label>
                                <Input density="comfortable" required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                            </div>
                        </div>
                        <div className="border-border/70 bg-muted/25 space-y-2 rounded-xl border p-3">
                            <label className="flex items-center gap-1.5 text-sm font-semibold">
                                <Mail className="text-primary h-3.5 w-3.5" />
                                Customer Email (Optional — Confirmation &amp; Billing)
                            </label>
                            <Input
                                density="comfortable"
                                type="email"
                                value={customerEmail}
                                onChange={(e) => setCustomerEmail(e.target.value)}
                                placeholder="customer@example.com"
                                className="bg-background"
                            />
                            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                                <Checkbox
                                    checked={Boolean(customerEmail.trim()) && sendEmail}
                                    disabled={!customerEmail.trim()}
                                    onCheckedChange={(checked) => setSendEmail(Boolean(checked))}
                                />
                                <span className={customerEmail.trim() ? 'text-foreground' : 'text-muted-foreground'}>
                                    Send order confirmation &amp; billing receipt email automatically
                                </span>
                            </label>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Delivery / Pickup</label>
                                <Input density="comfortable" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Payment</label>
                                <Select value={paymentStatus} onValueChange={(v) => setPaymentStatus(v as 'unpaid' | 'paid')}>
                                    <SelectTrigger density="comfortable">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        <SelectItem value="paid">Paid</SelectItem>
                                        <SelectItem value="unpaid">Unpaid</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setOrderDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Order'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Selected Orders</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Delete <strong>{selectedIds.length}</strong> selected order(s)?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setBulkDeleteOpen(false)}>
                            Cancel
                        </Button>
                        <Button size="comfortable" variant="destructive" onClick={() => runBulkOrderAction('delete')}>
                            Delete {selectedIds.length} Order(s)
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Admin Payment Settings Control Dialog */}
            <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                <DialogContent variant="panel" className="sm:max-w-2xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            Order Payment &amp; Delivery Settings
                        </DialogTitle>
                        <DialogDescription className="text-base leading-7">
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
                                        <p className="text-foreground text-sm font-bold">Cash on Delivery (COD)</p>
                                        <p className="text-muted-foreground text-sm">Pay cash upon delivery or pickup</p>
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
                                        <Label className="text-sm leading-6 font-semibold">Display Label</Label>
                                        <Input
                                            density="comfortable"
                                            value={paymentForm.data.cod_label}
                                            onChange={(e) => paymentForm.setData('cod_label', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm leading-6 font-semibold">Checkout Instructions</Label>
                                        <Input
                                            density="comfortable"
                                            value={paymentForm.data.cod_instructions}
                                            onChange={(e) => paymentForm.setData('cod_instructions', e.target.value)}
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
                                        <p className="text-foreground text-sm font-bold">bKash Payment</p>
                                        <p className="text-muted-foreground text-sm">Collect TrxID &amp; sender number</p>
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
                                            <Label className="text-sm leading-6 font-semibold">bKash Number</Label>
                                            <Input
                                                density="comfortable"
                                                value={paymentForm.data.bkash_number}
                                                onChange={(e) => paymentForm.setData('bkash_number', e.target.value)}
                                                placeholder="01XXXXXXXXX"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-sm leading-6 font-semibold">Account Type</Label>
                                            <Select
                                                value={paymentForm.data.bkash_account_type}
                                                onValueChange={(val: 'Merchant' | 'Personal' | 'Agent') =>
                                                    paymentForm.setData('bkash_account_type', val)
                                                }
                                            >
                                                <SelectTrigger density="comfortable">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                    <SelectItem value="Merchant">Merchant</SelectItem>
                                                    <SelectItem value="Personal">Personal</SelectItem>
                                                    <SelectItem value="Agent">Agent</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm leading-6 font-semibold">bKash Instructions</Label>
                                        <Input
                                            density="comfortable"
                                            value={paymentForm.data.bkash_instructions}
                                            onChange={(e) => paymentForm.setData('bkash_instructions', e.target.value)}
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
                                        <p className="text-foreground text-sm font-bold">Nagad Payment</p>
                                        <p className="text-muted-foreground text-sm">Optional Nagad mobile banking</p>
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
                                            <Label className="text-sm leading-6 font-semibold">Nagad Number</Label>
                                            <Input
                                                density="comfortable"
                                                value={paymentForm.data.nagad_number}
                                                onChange={(e) => paymentForm.setData('nagad_number', e.target.value)}
                                                placeholder="01XXXXXXXXX"
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-sm leading-6 font-semibold">Account Type</Label>
                                            <Select
                                                value={paymentForm.data.nagad_account_type}
                                                onValueChange={(val: 'Merchant' | 'Personal' | 'Agent') =>
                                                    paymentForm.setData('nagad_account_type', val)
                                                }
                                            >
                                                <SelectTrigger density="comfortable">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                    <SelectItem value="Merchant">Merchant</SelectItem>
                                                    <SelectItem value="Personal">Personal</SelectItem>
                                                    <SelectItem value="Agent">Agent</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm leading-6 font-semibold">Nagad Instructions</Label>
                                        <Input
                                            density="comfortable"
                                            value={paymentForm.data.nagad_instructions}
                                            onChange={(e) => paymentForm.setData('nagad_instructions', e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Standard Delivery Fee */}
                        <div className="space-y-1.5">
                            <Label htmlFor="delivery-fee" className="text-sm leading-6 font-semibold">
                                Standard Delivery Fee (BDT)
                            </Label>
                            <Input
                                density="comfortable"
                                id="delivery-fee"
                                type="number"
                                min={0}
                                value={paymentForm.data.delivery_fee}
                                onChange={(e) => paymentForm.setData('delivery_fee', Math.max(0, Number(e.target.value) || 0))}
                                className="font-mono"
                            />
                        </div>

                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={paymentForm.processing}>
                                {paymentForm.processing ? 'Saving...' : 'Save Payment Settings'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <QuickPosBillModal source={billSource} onClose={() => setBillSource(null)} />
            <PosReceiptModal
                invoice={receiptInvoice}
                onClose={() => setReceiptInvoice(null)}
                onEmail={canUsePos ? (inv) => inv.id && setEmailInvoice(inv as LinkedPosInvoice) : undefined}
            />
            <PosInvoiceEmailModal invoice={emailInvoice} onClose={() => setEmailInvoice(null)} />
        </AppLayout>
    );
}
