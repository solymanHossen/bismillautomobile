import { PosReceiptModal } from '@/components/admin/pos-receipt-modal';
import { DataList, DataListEmpty, DataListFooter, DataListRow } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { calculatePosDiscount, type PosDiscountType } from '@/lib/pos-discount';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Car,
    CheckCircle2,
    ClipboardList,
    Link2,
    Mail,
    MailCheck,
    Minus,
    Package,
    Plus,
    Printer,
    Receipt,
    Search,
    Send,
    ShoppingBag,
    ShoppingCart,
    Trash2,
    Unlink,
    Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

type SourceType = 'product_order' | 'rent_booking' | 'job_card' | 'booking';
type PickerTab = 'parts' | 'services' | 'orders' | 'rentals' | 'workshop';

interface PosServiceOption {
    id: number;
    slug: string;
    title: string;
    subtitle: string;
    serviceKey: string;
}

interface BillableLineItem {
    productId: number | null;
    itemType: 'product' | 'service' | 'rental' | 'custom';
    itemName: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    deductStock: boolean;
}

interface BillableRecord {
    sourceType: SourceType;
    sourceId: number;
    referenceCode: string;
    title: string;
    subtitle: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    status: string;
    paymentStatus: string;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;
    discount: number;
    linkedInvoiceCode: string;
    createdAt: string;
    items: BillableLineItem[];
}

interface PosInvoiceItem {
    id: number;
    productId: number | null;
    itemType?: 'product' | 'service' | 'rental' | 'custom';
    itemName: string;
    itemSku: string;
    unitCost: number;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    deductStock?: boolean;
}

interface PosInvoiceRecord {
    id: number;
    invoiceCode: string;
    sourceType?: SourceType | null;
    sourceId?: number | null;
    sourceReference?: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    subtotal: number;
    discount: number;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;
    totalCost: number;
    profit: number;
    paymentMethod: string;
    paymentStatus: 'paid' | 'partial' | 'unpaid';
    notes: string;
    actorName: string;
    emailSentAt?: string;
    items: PosInvoiceItem[];
    createdAt: string;
}

interface CartItem {
    key: string;
    productId: number | null;
    itemType: 'product' | 'service' | 'rental' | 'custom';
    itemName: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    maxStock: number | null;
    deductStock: boolean;
}

interface AdminPosProps {
    products: AutoProduct[];
    services?: PosServiceOption[];
    billableRecords?: BillableRecord[];
    initialSource?: { sourceType: string; sourceId: number } | null;
    recentInvoices: PosInvoiceRecord[];
    todayStats: {
        count: number;
        salesTotal: number;
        collectedTotal: number;
        dueTotal: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'POS (Counter Sale)', href: '/admin/pos' },
];

function sourceBadgeMeta(sourceType?: string | null): { label: string; className: string } {
    switch (sourceType) {
        case 'product_order':
            return {
                label: 'Order',
                className: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
            };
        case 'rent_booking':
            return {
                label: 'Rent Car',
                className: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
            };
        case 'job_card':
            return {
                label: 'Job Card',
                className: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
            };
        case 'booking':
            return {
                label: 'Service Booking',
                className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
            };
        default:
            return {
                label: 'Walk-in',
                className: 'border-border bg-muted text-muted-foreground',
            };
    }
}

export default function AdminPos({
    products,
    services = [],
    billableRecords = [],
    initialSource = null,
    recentInvoices,
    todayStats,
}: AdminPosProps) {
    const pageProps = usePage<{ flash?: { posInvoice?: PosInvoiceRecord } }>().props;

    const [activeTab, setActiveTab] = useState<PickerTab>('parts');
    const [search, setSearch] = useState('');
    const [quickRefQuery, setQuickRefQuery] = useState('');
    const [linkedSource, setLinkedSource] = useState<BillableRecord | null>(null);
    const [emailAutoFilled, setEmailAutoFilled] = useState(false);

    const [cart, setCart] = useState<CartItem[]>([]);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [sendEmail, setSendEmail] = useState(true);
    const [notes, setNotes] = useState('');
    const [discount, setDiscount] = useState('0');
    const [discountPercent, setDiscountPercent] = useState('0');
    const [discountType, setDiscountType] = useState<PosDiscountType>('fixed');
    const saleRequestRef = useRef(false);
    const initialSourceLoadedRef = useRef(false);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bkash' | 'nagad' | 'bank' | 'due'>('cash');
    const [paidAmount, setPaidAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Custom service/labor item
    const [customName, setCustomName] = useState('');
    const [customPrice, setCustomPrice] = useState('');

    // Receipt, Email resend & Delete dialogs
    const [receiptInvoice, setReceiptInvoice] = useState<PosInvoiceRecord | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<PosInvoiceRecord | null>(null);
    const [emailDialogInvoice, setEmailDialogInvoice] = useState<PosInvoiceRecord | null>(null);
    const [emailDialogAddress, setEmailDialogAddress] = useState('');
    const [sendingEmail, setSendingEmail] = useState(false);

    useEffect(() => {
        if (pageProps.flash?.posInvoice) {
            setReceiptInvoice(pageProps.flash.posInvoice);
        }
    }, [pageProps.flash?.posInvoice]);

    const loadSourceIntoBill = useCallback((record: BillableRecord) => {
        if (saleRequestRef.current) return;

        setLinkedSource(record);
        setCustomerName(record.customerName);
        setCustomerPhone(record.customerPhone);
        setCustomerEmail(record.customerEmail);
        setEmailAutoFilled(Boolean(record.customerEmail));
        setSendEmail(true);
        setDiscountType('fixed');
        setDiscount(String(record.discount ?? 0));
        setDiscountPercent('0');
        setPaidAmount('');
        setPaymentMethod('cash');
        setNotes(`Billed against ${record.referenceCode}`);
        setQuickRefQuery('');

        setCart(
            record.items.map((item, idx) => ({
                key: `src-${record.sourceType}-${record.sourceId}-${idx}-${Date.now()}`,
                productId: item.productId,
                itemType: item.itemType,
                itemName: item.itemName,
                sku: item.sku,
                unitPrice: item.unitPrice,
                quantity: Math.max(1, item.quantity),
                maxStock: null,
                deductStock: item.deductStock,
            })),
        );

        toast.success(`Loaded ${record.referenceCode} (${record.customerName}) into Counter Bill.`);
    }, []);

    // Auto-load linked source when arriving via deep link (/admin/pos?source_type=...&source_id=...)
    useEffect(() => {
        if (initialSourceLoadedRef.current || !initialSource) return;
        const found = billableRecords.find(
            (r) => r.sourceType === initialSource.sourceType && r.sourceId === initialSource.sourceId,
        );
        if (found) {
            initialSourceLoadedRef.current = true;
            loadSourceIntoBill(found);
        }
    }, [initialSource, billableRecords, loadSourceIntoBill]);

    const unlinkSource = () => {
        setLinkedSource(null);
        setEmailAutoFilled(false);
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        setCustomerEmail('');
        setDiscount('0');
        setDiscountPercent('0');
        setDiscountType('fixed');
        setPaidAmount('');
        setNotes('');
    };

    const orderRecords = useMemo(() => billableRecords.filter((r) => r.sourceType === 'product_order'), [billableRecords]);
    const rentRecords = useMemo(() => billableRecords.filter((r) => r.sourceType === 'rent_booking'), [billableRecords]);
    const workshopRecords = useMemo(
        () => billableRecords.filter((r) => r.sourceType === 'job_card' || r.sourceType === 'booking'),
        [billableRecords],
    );

    const quickRefMatches = useMemo(() => {
        const q = quickRefQuery.trim().toLowerCase();
        if (!q) return [];
        return billableRecords
            .filter(
                (r) =>
                    r.referenceCode.toLowerCase().includes(q) ||
                    r.customerName.toLowerCase().includes(q) ||
                    r.customerPhone.toLowerCase().includes(q) ||
                    r.customerEmail.toLowerCase().includes(q) ||
                    r.title.toLowerCase().includes(q),
            )
            .slice(0, 8);
    }, [billableRecords, quickRefQuery]);

    const filteredProducts = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return products.slice(0, 24);
        return products.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q) ||
                p.brand.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q),
        );
    }, [products, search]);

    const filteredServices = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return services;
        return services.filter(
            (s) => s.title.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q) || s.serviceKey.toLowerCase().includes(q),
        );
    }, [services, search]);

    const filterBillables = useCallback(
        (list: BillableRecord[]) => {
            const q = search.trim().toLowerCase();
            if (!q) return list;
            return list.filter(
                (r) =>
                    r.referenceCode.toLowerCase().includes(q) ||
                    r.customerName.toLowerCase().includes(q) ||
                    r.customerPhone.toLowerCase().includes(q) ||
                    r.customerEmail.toLowerCase().includes(q) ||
                    r.title.toLowerCase().includes(q) ||
                    r.subtitle.toLowerCase().includes(q),
            );
        },
        [search],
    );

    const filteredOrders = useMemo(() => filterBillables(orderRecords), [filterBillables, orderRecords]);
    const filteredRentals = useMemo(() => filterBillables(rentRecords), [filterBillables, rentRecords]);
    const filteredWorkshop = useMemo(() => filterBillables(workshopRecords), [filterBillables, workshopRecords]);

    const addProductToCart = (product: AutoProduct) => {
        if (saleRequestRef.current) return;
        if (!product.id) return;
        const maxStock = product.stockQty ?? 0;
        if (maxStock <= 0) {
            toast.error(`${product.name} is out of stock.`);
            return;
        }
        const key = `p-${product.id}`;
        setCart((prev) => {
            const existing = prev.find((i) => i.key === key);
            if (existing) {
                if (existing.quantity >= maxStock) {
                    toast.error(`Only ${maxStock} unit(s) available.`);
                    return prev;
                }
                return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
            }
            return [
                ...prev,
                {
                    key,
                    productId: product.id!,
                    itemType: 'product',
                    itemName: product.name,
                    sku: product.sku,
                    unitPrice: product.priceNumeric ?? 0,
                    quantity: 1,
                    maxStock,
                    deductStock: true,
                },
            ];
        });
    };

    const addServiceToCart = (service: PosServiceOption) => {
        if (saleRequestRef.current) return;
        setCart((prev) => [
            ...prev,
            {
                key: `svc-${service.id}-${Date.now()}`,
                productId: null,
                itemType: 'service',
                itemName: `${service.title} — ${service.subtitle}`,
                sku: 'SERVICE',
                unitPrice: 0,
                quantity: 1,
                maxStock: null,
                deductStock: false,
            },
        ]);
        toast.info(`Added "${service.title}". Set the service charge in Counter Bill.`);
    };

    const addCustomItemToCart = () => {
        if (saleRequestRef.current) return;
        const name = customName.trim();
        const price = Math.max(0, Number(customPrice) || 0);
        if (!name) return;
        setCart((prev) => [
            ...prev,
            {
                key: `c-${Date.now()}`,
                productId: null,
                itemType: 'custom',
                itemName: name,
                sku: 'SERVICE',
                unitPrice: price,
                quantity: 1,
                maxStock: null,
                deductStock: false,
            },
        ]);
        setCustomName('');
        setCustomPrice('');
    };

    const updateCartQty = (key: string, delta: number) => {
        setCart((prev) =>
            prev
                .map((item) => {
                    if (item.key !== key) return item;
                    const nextQty = item.quantity + delta;
                    if (nextQty <= 0) return null;
                    if (item.deductStock && item.maxStock !== null && nextQty > item.maxStock) {
                        toast.error(`Max stock available: ${item.maxStock}`);
                        return item;
                    }
                    return { ...item, quantity: nextQty };
                })
                .filter((x): x is CartItem => x !== null),
        );
    };

    const updateCartPrice = (key: string, newPrice: number) => {
        setCart((prev) => prev.map((item) => (item.key === key ? { ...item, unitPrice: Math.max(0, newPrice) } : item)));
    };

    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const discountInput = discountType === 'percentage' ? discountPercent : discount;
    const discountResult = calculatePosDiscount(subtotal, discountType, discountInput);
    const discountNum = discountResult.amount;
    const totalAmount = Math.max(0, subtotal - discountNum);
    const effectivePaid = paymentMethod === 'due' ? 0 : paidAmount === '' ? totalAmount : Math.min(totalAmount, Math.max(0, Number(paidAmount) || 0));
    const liveDue = Math.max(0, totalAmount - effectivePaid);
    const trimmedEmail = customerEmail.trim();

    const completeSale = (e: React.FormEvent) => {
        e.preventDefault();
        if (saleRequestRef.current) return;
        if (discountResult.error) {
            toast.error(discountResult.error);
            return;
        }
        if (cart.length === 0) {
            toast.error('Add at least one item to the cart.');
            return;
        }
        saleRequestRef.current = true;
        setSubmitting(true);
        router.post(
            '/admin/pos',
            {
                source_type: linkedSource?.sourceType ?? null,
                source_id: linkedSource?.sourceId ?? null,
                customer_name: customerName.trim() || 'Walk-in Customer',
                customer_phone: customerPhone.trim() || null,
                customer_email: trimmedEmail || null,
                send_email: Boolean(trimmedEmail) && sendEmail,
                discount_type: discountType,
                discount_value: discountResult.value,
                paid_amount: effectivePaid,
                payment_method: paymentMethod,
                notes: notes.trim() || null,
                items: cart.map((i) => ({
                    product_id: i.productId,
                    item_type: i.itemType,
                    item_name: i.itemName,
                    item_sku: i.sku || null,
                    unit_price: i.unitPrice,
                    quantity: i.quantity,
                    deduct_stock: i.deductStock,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setLinkedSource(null);
                    setEmailAutoFilled(false);
                    setCart([]);
                    setCustomerName('');
                    setCustomerPhone('');
                    setCustomerEmail('');
                    setSendEmail(true);
                    setNotes('');
                    setDiscount('0');
                    setDiscountPercent('0');
                    setDiscountType('fixed');
                    setPaidAmount('');
                    setPaymentMethod('cash');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => {
                    setSubmitting(false);
                    saleRequestRef.current = false;
                },
            },
        );
    };

    const submitSendEmail = (e: React.FormEvent) => {
        e.preventDefault();
        if (!emailDialogInvoice) return;
        setSendingEmail(true);
        router.post(
            `/admin/pos/${emailDialogInvoice.id}/email`,
            { customer_email: emailDialogAddress.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEmailDialogInvoice(null);
                    setEmailDialogAddress('');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSendingEmail(false),
            },
        );
    };

    const renderBillableList = (records: BillableRecord[], emptyText: string) => {
        if (records.length === 0) {
            return <DataListEmpty>{emptyText}</DataListEmpty>;
        }

        return (
            <div className="max-h-[430px] space-y-2.5 overflow-y-auto">
                {records.map((rec) => {
                    const isSelected = linkedSource?.sourceType === rec.sourceType && linkedSource?.sourceId === rec.sourceId;
                    const badge = sourceBadgeMeta(rec.sourceType);
                    return (
                        <div
                            key={`${rec.sourceType}-${rec.sourceId}`}
                            className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition-colors @lg/picker:flex-row @lg/picker:items-center ${
                                isSelected ? 'border-primary bg-primary/[0.04]' : 'border-border bg-background hover:border-primary/40'
                            }`}
                        >
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-primary font-mono text-sm font-extrabold">{rec.referenceCode}</span>
                                    <Badge variant="outline" className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}>
                                        {badge.label}
                                    </Badge>
                                    <Badge
                                        variant={rec.paymentStatus === 'paid' ? 'soft' : rec.paymentStatus === 'partial' ? 'secondary' : 'outline'}
                                        className="rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize"
                                    >
                                        {rec.paymentStatus.replace('_', ' ')}
                                    </Badge>
                                    {rec.linkedInvoiceCode && (
                                        <Badge variant="secondary" className="rounded-md font-mono text-[11px] font-semibold">
                                            Billed: {rec.linkedInvoiceCode}
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-foreground truncate text-sm font-bold">{rec.title}</p>
                                <p className="text-muted-foreground truncate text-xs">{rec.subtitle}</p>
                                <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                    <span className="text-foreground font-semibold">{rec.customerName}</span>
                                    {rec.customerPhone && <span className="font-mono">{rec.customerPhone}</span>}
                                    {rec.customerEmail && (
                                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                            <Mail className="h-3 w-3" />
                                            {rec.customerEmail}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center justify-between gap-3 @lg/picker:flex-col @lg/picker:items-end @lg/picker:gap-1.5">
                                <div className="text-left @lg/picker:text-right">
                                    <p className="text-primary font-mono text-sm font-extrabold tabular-nums">
                                        {rec.totalAmount > 0 ? `৳${rec.totalAmount.toLocaleString()}` : 'Set in Bill'}
                                    </p>
                                    {rec.dueAmount > 0 && (
                                        <p className="text-destructive font-mono text-[11px] font-semibold tabular-nums">
                                            Due ৳{rec.dueAmount.toLocaleString()}
                                        </p>
                                    )}
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={isSelected ? 'secondary' : 'default'}
                                    disabled={submitting}
                                    onClick={() => loadSourceIntoBill(rec)}
                                    className="h-9 gap-1.5 rounded-lg px-3 text-xs font-bold"
                                >
                                    <Link2 className="h-3.5 w-3.5" />
                                    {isSelected ? 'Reload Bill' : 'Load into Bill'}
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const pickerTabs: { id: PickerTab; label: string; count: number; icon: typeof Package }[] = [
        { id: 'parts', label: 'Parts', count: products.length, icon: Package },
        { id: 'services', label: 'Services', count: services.length, icon: Wrench },
        { id: 'orders', label: 'Orders', count: orderRecords.length, icon: ShoppingBag },
        { id: 'rentals', label: 'Rentals', count: rentRecords.length, icon: Car },
        { id: 'workshop', label: 'Job Cards & Bookings', count: workshopRecords.length, icon: ClipboardList },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="POS (Counter Sale)" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 sm:flex-1">
                        <DashboardPageTitle>Unified POS &amp; Counter Billing</DashboardPageTitle>
                        <DashboardPageDescription>
                            Bill walk-in parts &amp; services, or pull any Product Order, Rent Booking, Job Card, or Service Booking by ID and email
                            instant receipts.
                        </DashboardPageDescription>
                    </div>
                </DashboardPageHeader>

                {/* Today's POS Strip */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Card variant="panel" className="p-5">
                        <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Today&apos;s Bills</p>
                        <p className="mt-2.5 font-sans text-2xl leading-tight font-extrabold tracking-tight break-words tabular-nums sm:text-3xl">
                            {todayStats.count}
                        </p>
                    </Card>
                    <Card variant="panel" className="p-5">
                        <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Today&apos;s Sales</p>
                        <p className="text-primary mt-2.5 font-sans text-2xl leading-tight font-extrabold tracking-tight break-words tabular-nums sm:text-3xl">
                            ৳{todayStats.salesTotal.toLocaleString()}
                        </p>
                    </Card>
                    <Card variant="panel" className="p-5">
                        <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Collected</p>
                        <p className="mt-2.5 font-sans text-2xl leading-tight font-extrabold tracking-tight break-words text-emerald-600 tabular-nums sm:text-3xl dark:text-emerald-400">
                            ৳{todayStats.collectedTotal.toLocaleString()}
                        </p>
                    </Card>
                    <Card variant="panel" className="p-5">
                        <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Today&apos;s Due</p>
                        <p className="text-destructive mt-2.5 font-sans text-2xl leading-tight font-extrabold tracking-tight break-words tabular-nums sm:text-3xl">
                            ৳{todayStats.dueTotal.toLocaleString()}
                        </p>
                    </Card>
                </div>

                {/* Quick Pull by Reference ID Bar */}
                <Card variant="panel" className="border-primary/20 bg-primary/[0.02] p-4 sm:p-5">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                            <p className="text-foreground flex items-center gap-2 text-sm font-extrabold">
                                <Link2 className="text-primary h-4 w-4 shrink-0" />
                                Quick Bill Against Order ID, Rent ID, Job Card, or Booking
                            </p>
                            <p className="text-muted-foreground mt-0.5 text-xs">
                                Type a code like <span className="font-mono font-semibold">ORD-...</span>,{' '}
                                <span className="font-mono font-semibold">SKY-...</span>, <span className="font-mono font-semibold">JC-...</span>,{' '}
                                <span className="font-mono font-semibold">BA-...</span>, phone, or customer name to auto-fill items &amp; email.
                            </p>
                        </div>
                        <div className="relative w-full lg:max-w-md">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                density="comfortable"
                                value={quickRefQuery}
                                onChange={(e) => setQuickRefQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && quickRefMatches.length > 0) {
                                        e.preventDefault();
                                        loadSourceIntoBill(quickRefMatches[0]);
                                    }
                                }}
                                placeholder="Search ORD-, SKY-, JC-, BA-, phone or customer..."
                                className="bg-background pl-9"
                            />
                        </div>
                    </div>

                    {quickRefQuery.trim() !== '' && (
                        <div className="border-border bg-background mt-3 divide-y rounded-xl border">
                            {quickRefMatches.length === 0 ? (
                                <p className="text-muted-foreground px-4 py-3 text-xs">
                                    No matching active order, rental, job card, or booking found for &ldquo;{quickRefQuery}&rdquo;.
                                </p>
                            ) : (
                                quickRefMatches.map((match) => {
                                    const badge = sourceBadgeMeta(match.sourceType);
                                    return (
                                        <div
                                            key={`${match.sourceType}-${match.sourceId}`}
                                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="text-primary font-mono text-xs font-extrabold">{match.referenceCode}</span>
                                                    <Badge
                                                        variant="outline"
                                                        className={`rounded-md px-1.5 py-0 text-[10px] font-semibold ${badge.className}`}
                                                    >
                                                        {badge.label}
                                                    </Badge>
                                                    <span className="text-foreground text-xs font-bold">{match.customerName}</span>
                                                    {match.customerPhone && (
                                                        <span className="text-muted-foreground font-mono text-xs">{match.customerPhone}</span>
                                                    )}
                                                    {match.customerEmail && (
                                                        <span className="text-xs text-emerald-700 dark:text-emerald-400">
                                                            • {match.customerEmail}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-muted-foreground truncate text-xs">
                                                    {match.title} — {match.subtitle}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-foreground font-mono text-xs font-extrabold">
                                                    {match.totalAmount > 0 ? `৳${match.totalAmount.toLocaleString()}` : 'Custom'}
                                                </span>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={() => loadSourceIntoBill(match)}
                                                    className="h-8 rounded-lg px-3 text-xs font-bold"
                                                >
                                                    Load
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </Card>

                {/* POS Workspace */}
                <section aria-label="Counter sale workspace" className="@container/pos min-w-0">
                    <div className="grid min-w-0 items-start gap-5 @5xl/pos:grid-cols-12">
                        {/* Left: Unified Catalog & Reference Picker */}
                        <Card variant="panel" className="@container/picker overflow-hidden @5xl/pos:col-span-7">
                            <CardHeader className="gap-3 space-y-0 p-5 sm:p-6">
                                <div className="flex min-w-0 flex-col gap-3 @xl/picker:flex-row @xl/picker:items-center @xl/picker:justify-between">
                                    <div className="min-w-0">
                                        <CardTitle className="text-lg leading-normal font-bold tracking-tight">
                                            Add Items, Services, or Existing Records
                                        </CardTitle>
                                        <CardDescription className="text-sm leading-6">
                                            Pick parts, workshop services, or load an Order / Rent / Job Card into the bill.
                                        </CardDescription>
                                    </div>
                                    <div className="relative w-full @xl/picker:w-64 @xl/picker:shrink-0">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            density="comfortable"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder={
                                                activeTab === 'parts'
                                                    ? 'Search name, SKU, brand...'
                                                    : activeTab === 'services'
                                                      ? 'Search services...'
                                                      : 'Filter by ID, name, phone...'
                                            }
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                {/* Category Tabs */}
                                <div className="flex flex-wrap gap-1.5">
                                    {pickerTabs.map((tab) => {
                                        const Icon = tab.icon;
                                        const active = activeTab === tab.id;
                                        return (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() => {
                                                    setActiveTab(tab.id);
                                                    setSearch('');
                                                }}
                                                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                                                    active
                                                        ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                                                        : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                                                }`}
                                            >
                                                <Icon className="h-3.5 w-3.5" />
                                                <span>{tab.label}</span>
                                                <span
                                                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-extrabold ${
                                                        active ? 'bg-white/20 text-white' : 'bg-muted text-foreground'
                                                    }`}
                                                >
                                                    {tab.count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Quick Custom / Labor Item */}
                                {(activeTab === 'parts' || activeTab === 'services') && (
                                    <div className="border-border bg-muted/30 flex min-w-0 flex-col gap-2 rounded-xl border p-3 @lg/picker:flex-row @lg/picker:items-center">
                                        <Input
                                            density="comfortable"
                                            value={customName}
                                            onChange={(e) => setCustomName(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    addCustomItemToCart();
                                                }
                                            }}
                                            placeholder="Custom service / labor (e.g. Oil Change Labor, Scanning)"
                                            className="min-w-0 flex-1"
                                        />
                                        <Input
                                            density="comfortable"
                                            type="number"
                                            min={0}
                                            value={customPrice}
                                            onChange={(e) => setCustomPrice(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    addCustomItemToCart();
                                                }
                                            }}
                                            placeholder="৳ Price"
                                            className="w-full font-mono @lg/picker:w-28 @lg/picker:shrink-0"
                                        />
                                        <Button type="button" size="comfortable" variant="secondary" onClick={addCustomItemToCart} className="gap-1">
                                            <Plus className="h-3.5 w-3.5" />
                                            Add
                                        </Button>
                                    </div>
                                )}
                            </CardHeader>
                            <Separator />
                            <CardContent className="p-5">
                                {activeTab === 'parts' &&
                                    (filteredProducts.length === 0 ? (
                                        <DataListEmpty>No parts match your search.</DataListEmpty>
                                    ) : (
                                        <div className="grid max-h-[430px] min-w-0 gap-2.5 overflow-y-auto @xl/picker:grid-cols-2">
                                            {filteredProducts.map((product) => {
                                                const stock = product.stockQty ?? 0;
                                                return (
                                                    <Button
                                                        data-product-option="true"
                                                        variant="outline"
                                                        key={product.slug}
                                                        type="button"
                                                        disabled={submitting || stock <= 0}
                                                        onClick={() => addProductToCart(product)}
                                                        className="border-border bg-background hover:border-primary/40 hover:bg-muted/20 h-auto min-h-16 w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-xl p-3 text-left whitespace-normal shadow-none transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <div className="min-w-0 space-y-0.5">
                                                            <p className="text-foreground truncate text-sm font-bold">{product.name}</p>
                                                            <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                                                                <span className="font-mono break-all">{product.sku}</span>
                                                                <span>•</span>
                                                                <span className={stock <= 5 ? 'font-bold text-amber-600' : ''}>Stock: {stock}</span>
                                                            </div>
                                                        </div>
                                                        <span className="text-primary shrink-0 text-right font-mono text-sm font-extrabold tabular-nums">
                                                            {product.price}
                                                        </span>
                                                    </Button>
                                                );
                                            })}
                                        </div>
                                    ))}

                                {activeTab === 'services' &&
                                    (filteredServices.length === 0 ? (
                                        <DataListEmpty>No active workshop services found.</DataListEmpty>
                                    ) : (
                                        <div className="grid max-h-[430px] min-w-0 gap-2.5 overflow-y-auto @xl/picker:grid-cols-2">
                                            {filteredServices.map((service) => (
                                                <Button
                                                    variant="outline"
                                                    key={service.slug}
                                                    type="button"
                                                    disabled={submitting}
                                                    onClick={() => addServiceToCart(service)}
                                                    className="border-border bg-background hover:border-primary/40 hover:bg-muted/20 h-auto min-h-16 w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-xl p-3.5 text-left whitespace-normal shadow-none transition-colors"
                                                >
                                                    <div className="min-w-0 space-y-0.5">
                                                        <p className="text-foreground flex items-center gap-1.5 truncate text-sm font-bold">
                                                            <Wrench className="text-primary h-3.5 w-3.5 shrink-0" />
                                                            {service.title}
                                                        </p>
                                                        <p className="text-muted-foreground truncate text-xs">{service.subtitle}</p>
                                                    </div>
                                                    <span className="text-primary inline-flex shrink-0 items-center gap-1 text-xs font-bold">
                                                        <Plus className="h-3.5 w-3.5" />
                                                        Add
                                                    </span>
                                                </Button>
                                            ))}
                                        </div>
                                    ))}

                                {activeTab === 'orders' &&
                                    renderBillableList(filteredOrders, 'No active product orders found to bill.')}

                                {activeTab === 'rentals' &&
                                    renderBillableList(filteredRentals, 'No active Sky Net Rent A Car trips found to bill.')}

                                {activeTab === 'workshop' &&
                                    renderBillableList(filteredWorkshop, 'No active workshop job cards or bookings found to bill.')}
                            </CardContent>
                        </Card>

                        {/* Right: Active Cart & Smart Checkout */}
                        <Card variant="panel" className="@container/checkout overflow-hidden @5xl/pos:col-span-5">
                            <CardHeader className="gap-2 space-y-0 p-5 sm:p-6">
                                <div className="flex items-center justify-between gap-2">
                                    <CardTitle className="flex items-center gap-2 text-lg leading-normal font-bold tracking-tight">
                                        <ShoppingCart className="text-primary h-4 w-4" />
                                        Counter Bill ({cart.length})
                                    </CardTitle>
                                    {(cart.length > 0 || linkedSource) && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="comfortable"
                                            disabled={submitting}
                                            onClick={unlinkSource}
                                            className="text-destructive"
                                        >
                                            Clear
                                        </Button>
                                    )}
                                </div>

                                {linkedSource && (
                                    <div className="border-primary/25 bg-primary/[0.05] mt-2 rounded-xl border p-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                                <Badge
                                                    variant="outline"
                                                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${sourceBadgeMeta(linkedSource.sourceType).className}`}
                                                >
                                                    {sourceBadgeMeta(linkedSource.sourceType).label}
                                                </Badge>
                                                <span className="text-primary font-mono text-xs font-extrabold">{linkedSource.referenceCode}</span>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={unlinkSource}
                                                className="text-muted-foreground hover:text-destructive h-7 gap-1 px-2 text-xs"
                                            >
                                                <Unlink className="h-3 w-3" />
                                                Unlink
                                            </Button>
                                        </div>
                                        <p className="text-muted-foreground mt-1 text-xs leading-5">
                                            Payment &amp; status will sync automatically back to <strong>{linkedSource.referenceCode}</strong>.
                                            {(linkedSource.sourceType === 'product_order' || linkedSource.sourceType === 'job_card') &&
                                                ' Existing items will not double-deduct stock.'}
                                        </p>
                                    </div>
                                )}
                            </CardHeader>
                            <Separator />
                            <CardContent className="p-0">
                                <form onSubmit={completeSale} aria-busy={submitting}>
                                    <fieldset disabled={submitting} className="min-w-0">
                                        {cart.length === 0 ? (
                                            <DataListEmpty>
                                                Cart is empty. Pick parts/services on the left, or load an Order, Rental, or Job Card.
                                            </DataListEmpty>
                                        ) : (
                                            <DataList className="max-h-56 overflow-y-auto">
                                                {cart.map((item) => (
                                                    <DataListRow key={item.key} className="space-y-2.5">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="min-w-0">
                                                                <p className="text-foreground text-sm leading-5 font-bold break-words">
                                                                    {item.itemName}
                                                                </p>
                                                                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                                                                    <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 font-semibold capitalize">
                                                                        {item.itemType}
                                                                    </span>
                                                                    {item.productId && !item.deductStock && (
                                                                        <span className="rounded bg-sky-500/10 px-1.5 py-0.5 font-semibold text-sky-700 dark:text-sky-300">
                                                                            Stock already deducted
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                aria-label={`Remove ${item.itemName}`}
                                                                onClick={() => setCart((prev) => prev.filter((i) => i.key !== item.key))}
                                                                className="text-muted-foreground hover:text-destructive shrink-0 rounded-md p-1 transition-colors"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                                                            <div className="flex shrink-0 items-center gap-1.5">
                                                                <span className="text-muted-foreground text-sm">৳</span>
                                                                <Input
                                                                    density="comfortable"
                                                                    type="number"
                                                                    min={0}
                                                                    value={item.unitPrice}
                                                                    onChange={(e) => updateCartPrice(item.key, Number(e.target.value) || 0)}
                                                                    className="w-24 font-mono"
                                                                />
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Button
                                                                    aria-label="Decrease quantity"
                                                                    type="button"
                                                                    size="icon-lg"
                                                                    variant="outline"
                                                                    onClick={() => updateCartQty(item.key, -1)}
                                                                >
                                                                    <Minus className="h-3 w-3" />
                                                                </Button>
                                                                <span className="w-6 text-center font-mono text-sm font-bold">{item.quantity}</span>
                                                                <Button
                                                                    aria-label="Increase quantity"
                                                                    type="button"
                                                                    size="icon-lg"
                                                                    variant="outline"
                                                                    onClick={() => updateCartQty(item.key, 1)}
                                                                >
                                                                    <Plus className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                            <span className="text-primary ml-auto text-right font-mono text-sm font-extrabold tabular-nums">
                                                                ৳{(item.unitPrice * item.quantity).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </DataListRow>
                                                ))}
                                            </DataList>
                                        )}

                                        <DataListFooter className="space-y-4">
                                            {/* Customer Info + Email for Confirmation & Billing */}
                                            <div className="space-y-3">
                                                <div className="grid min-w-0 gap-3 @sm/checkout:grid-cols-2">
                                                    <div className="space-y-1">
                                                        <Label htmlFor="pos-customer-name" className="text-sm leading-6 font-semibold">
                                                            Customer Name
                                                        </Label>
                                                        <Input
                                                            id="pos-customer-name"
                                                            density="comfortable"
                                                            value={customerName}
                                                            onChange={(e) => setCustomerName(e.target.value)}
                                                            placeholder="Walk-in Customer"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label htmlFor="pos-customer-phone" className="text-sm leading-6 font-semibold">
                                                            Phone (Optional)
                                                        </Label>
                                                        <Input
                                                            id="pos-customer-phone"
                                                            density="comfortable"
                                                            value={customerPhone}
                                                            onChange={(e) => setCustomerPhone(e.target.value)}
                                                            placeholder="01XXXXXXXXX"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="border-border/70 bg-muted/25 space-y-2 rounded-xl border p-3">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <Label
                                                            htmlFor="pos-customer-email"
                                                            className="flex items-center gap-1.5 text-sm leading-6 font-semibold"
                                                        >
                                                            <Mail className="text-primary h-3.5 w-3.5" />
                                                            Customer Email (Confirmation &amp; Bill)
                                                        </Label>
                                                        {emailAutoFilled && trimmedEmail && (
                                                            <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                                                Auto-filled
                                                            </span>
                                                        )}
                                                    </div>
                                                    <Input
                                                        id="pos-customer-email"
                                                        density="comfortable"
                                                        type="email"
                                                        value={customerEmail}
                                                        onChange={(e) => {
                                                            setCustomerEmail(e.target.value);
                                                            setEmailAutoFilled(false);
                                                        }}
                                                        placeholder="customer@example.com"
                                                        className="bg-background"
                                                    />
                                                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                                                        <Checkbox
                                                            checked={Boolean(trimmedEmail) && sendEmail}
                                                            disabled={!trimmedEmail}
                                                            onCheckedChange={(checked) => setSendEmail(Boolean(checked))}
                                                        />
                                                        <span className={trimmedEmail ? 'text-foreground' : 'text-muted-foreground'}>
                                                            {trimmedEmail
                                                                ? `Email official confirmation & billing receipt to ${trimmedEmail}`
                                                                : 'Enter customer email above to automatically send confirmation & billing receipt'}
                                                        </span>
                                                    </label>
                                                </div>
                                            </div>

                                            <div className="border-border/70 bg-muted/30 space-y-3 rounded-2xl border p-3 @sm/checkout:p-4">
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <Label htmlFor="pos-discount" className="text-sm leading-6 font-semibold">
                                                        Discount
                                                    </Label>
                                                    <ToggleGroup
                                                        type="single"
                                                        value={discountType}
                                                        onValueChange={(value) => {
                                                            if (value === 'fixed' || value === 'percentage') setDiscountType(value);
                                                        }}
                                                        disabled={submitting}
                                                        aria-label="Discount type"
                                                        className="bg-muted/80 gap-1 rounded-xl p-1"
                                                    >
                                                        <ToggleGroupItem
                                                            value="fixed"
                                                            aria-label="Discount in taka"
                                                            className="data-[state=on]:bg-card data-[state=on]:text-primary h-11 rounded-lg px-3 text-sm font-semibold data-[state=on]:shadow-xs"
                                                        >
                                                            <span aria-hidden="true">৳</span>Amount
                                                        </ToggleGroupItem>
                                                        <ToggleGroupItem
                                                            value="percentage"
                                                            aria-label="Discount in percent"
                                                            className="data-[state=on]:bg-card data-[state=on]:text-primary h-11 rounded-lg px-3 text-sm font-semibold data-[state=on]:shadow-xs"
                                                        >
                                                            <span aria-hidden="true">%</span>Percent
                                                        </ToggleGroupItem>
                                                    </ToggleGroup>
                                                </div>
                                                <div className="relative">
                                                    <span
                                                        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base font-semibold"
                                                        aria-hidden="true"
                                                    >
                                                        {discountType === 'percentage' ? '%' : '৳'}
                                                    </span>
                                                    <Input
                                                        id="pos-discount"
                                                        density="comfortable"
                                                        type="number"
                                                        inputMode={discountType === 'percentage' ? 'decimal' : 'numeric'}
                                                        min={0}
                                                        max={discountType === 'percentage' ? 100 : undefined}
                                                        step={discountType === 'percentage' ? '0.01' : '1'}
                                                        value={discountInput}
                                                        onChange={(event) =>
                                                            discountType === 'percentage'
                                                                ? setDiscountPercent(event.target.value)
                                                                : setDiscount(event.target.value)
                                                        }
                                                        aria-label={discountType === 'percentage' ? 'Discount percentage' : 'Discount amount'}
                                                        aria-invalid={Boolean(discountResult.error)}
                                                        aria-describedby={discountResult.error ? 'pos-discount-error' : 'pos-discount-help'}
                                                        className="pl-9 text-base font-semibold tabular-nums"
                                                    />
                                                </div>
                                                <InputError id="pos-discount-error" role="alert" message={discountResult.error} />
                                                {!discountResult.error && (
                                                    <p id="pos-discount-help" className="text-muted-foreground text-sm leading-6" aria-live="polite">
                                                        {discountType === 'percentage'
                                                            ? `${discountResult.value.toLocaleString()}% of ৳${subtotal.toLocaleString()} = ৳${discountNum.toLocaleString()} off`
                                                            : discountResult.value > subtotal
                                                              ? 'Discount is capped at the subtotal.'
                                                              : `৳${discountNum.toLocaleString()} off this bill`}
                                                        {discountResult.rounded && <span className="block">Rounded to the nearest taka.</span>}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="grid min-w-0 gap-3 @sm/checkout:grid-cols-2">
                                                <div className="space-y-1">
                                                    <Label className="text-sm leading-6 font-semibold">Payment</Label>
                                                    <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as typeof paymentMethod)}>
                                                        <SelectTrigger density="comfortable">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                            <SelectItem value="cash">Cash</SelectItem>
                                                            <SelectItem value="bkash">bKash</SelectItem>
                                                            <SelectItem value="nagad">Nagad</SelectItem>
                                                            <SelectItem value="bank">Bank</SelectItem>
                                                            <SelectItem value="due">Full Due</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-sm leading-6 font-semibold">Paid (৳)</Label>
                                                    <Input
                                                        density="comfortable"
                                                        type="number"
                                                        min={0}
                                                        max={totalAmount}
                                                        disabled={paymentMethod === 'due'}
                                                        value={paymentMethod === 'due' ? '0' : paidAmount}
                                                        onChange={(e) => setPaidAmount(e.target.value)}
                                                        placeholder={String(totalAmount)}
                                                        className="font-mono"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1">
                                                <Label htmlFor="pos-notes" className="text-sm leading-6 font-semibold">
                                                    Bill Notes (Optional)
                                                </Label>
                                                <Input
                                                    id="pos-notes"
                                                    density="comfortable"
                                                    value={notes}
                                                    onChange={(e) => setNotes(e.target.value)}
                                                    placeholder="Vehicle plate, warranty note, or reference..."
                                                />
                                            </div>

                                            <div className="border-border bg-muted/30 space-y-1.5 rounded-xl border p-3 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">Subtotal</span>
                                                    <span className="font-mono font-semibold">৳{subtotal.toLocaleString()}</span>
                                                </div>
                                                {discountNum > 0 && (
                                                    <div className="flex justify-between text-emerald-600">
                                                        <span>
                                                            {discountType === 'percentage'
                                                                ? `Discount (${discountResult.value.toLocaleString()}%)`
                                                                : 'Discount'}
                                                        </span>
                                                        <span className="font-mono font-semibold">-৳{discountNum.toLocaleString()}</span>
                                                    </div>
                                                )}
                                                <Separator />
                                                <div className="flex justify-between text-sm font-extrabold">
                                                    <span>Net Payable</span>
                                                    <span className="text-primary font-mono">৳{totalAmount.toLocaleString()}</span>
                                                </div>
                                                {liveDue > 0 && (
                                                    <div className="text-destructive flex justify-between text-xs font-bold">
                                                        <span>Remaining Due</span>
                                                        <span className="font-mono">৳{liveDue.toLocaleString()}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <Button
                                                size="comfortable"
                                                type="submit"
                                                disabled={submitting || cart.length === 0 || Boolean(discountResult.error)}
                                                className="w-full gap-2"
                                            >
                                                {submitting ? (
                                                    <Spinner className="motion-reduce:animate-none" />
                                                ) : trimmedEmail && sendEmail ? (
                                                    <Send className="h-4 w-4" />
                                                ) : (
                                                    <Receipt className="h-4 w-4" />
                                                )}
                                                <span>
                                                    {submitting
                                                        ? 'Processing...'
                                                        : trimmedEmail && sendEmail
                                                          ? `Complete & Email Bill (৳${totalAmount.toLocaleString()})`
                                                          : `Complete Sale (৳${totalAmount.toLocaleString()})`}
                                                </span>
                                            </Button>
                                        </DataListFooter>
                                    </fieldset>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {/* Recent POS Invoices */}
                <Card variant="panel" className="overflow-hidden">
                    <CardHeader className="gap-2 space-y-0 p-6">
                        <CardTitle className="text-lg leading-normal font-bold tracking-tight">
                            Recent POS Invoices ({recentInvoices.length})
                        </CardTitle>
                    </CardHeader>
                    <Separator />
                    <CardContent className="p-0">
                        {recentInvoices.length === 0 ? (
                            <DataListEmpty>No POS invoices recorded yet.</DataListEmpty>
                        ) : (
                            <DataList>
                                {recentInvoices.map((inv) => {
                                    const badge = sourceBadgeMeta(inv.sourceType);
                                    return (
                                        <DataListRow key={inv.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-primary font-mono text-sm font-bold">{inv.invoiceCode}</span>
                                                    {inv.sourceReference && (
                                                        <Badge
                                                            variant="outline"
                                                            className={`rounded-lg px-2 py-0.5 font-mono text-xs font-semibold ${badge.className}`}
                                                        >
                                                            {badge.label}: {inv.sourceReference}
                                                        </Badge>
                                                    )}
                                                    <span className="text-foreground font-bold">{inv.customerName}</span>
                                                    {inv.customerPhone && (
                                                        <span className="text-muted-foreground text-sm">({inv.customerPhone})</span>
                                                    )}
                                                    <Badge
                                                        variant={
                                                            inv.paymentStatus === 'paid'
                                                                ? 'soft'
                                                                : inv.paymentStatus === 'partial'
                                                                  ? 'secondary'
                                                                  : 'destructive'
                                                        }
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                    >
                                                        {inv.paymentStatus}
                                                    </Badge>
                                                    <Badge
                                                        variant="outline"
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold uppercase"
                                                    >
                                                        {inv.paymentMethod}
                                                    </Badge>
                                                    {inv.emailSentAt && (
                                                        <Badge
                                                            variant="outline"
                                                            className="gap-1 rounded-lg border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                                                        >
                                                            <MailCheck className="h-3 w-3" />
                                                            Emailed
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-muted-foreground text-sm">
                                                    {inv.items.length} item(s) • Total:{' '}
                                                    <strong className="text-foreground">৳{inv.totalAmount.toLocaleString()}</strong> • Paid:{' '}
                                                    <strong className="text-emerald-600">৳{inv.paidAmount.toLocaleString()}</strong>
                                                    {inv.dueAmount > 0 && (
                                                        <>
                                                            {' '}
                                                            • Due: <strong className="text-destructive">৳{inv.dueAmount.toLocaleString()}</strong>
                                                        </>
                                                    )}
                                                    {inv.customerEmail && <> • {inv.customerEmail}</>} • {inv.createdAt}
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                                                {inv.dueAmount > 0 && (
                                                    <Button
                                                        type="button"
                                                        size="comfortable"
                                                        variant="outline"
                                                        onClick={() =>
                                                            router.patch(
                                                                `/admin/pos/${inv.id}/payment`,
                                                                { paid_amount: inv.totalAmount },
                                                                { preserveScroll: true },
                                                            )
                                                        }
                                                        className="gap-1"
                                                    >
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                                        Mark Paid
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    size="comfortable"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setEmailDialogInvoice(inv);
                                                        setEmailDialogAddress(inv.customerEmail ?? '');
                                                    }}
                                                    className="gap-1"
                                                >
                                                    <Mail className="h-3.5 w-3.5" />
                                                    {inv.emailSentAt ? 'Resend' : 'Email'}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="comfortable"
                                                    variant="secondary"
                                                    onClick={() => setReceiptInvoice(inv)}
                                                    className="gap-1"
                                                >
                                                    <Printer className="h-3.5 w-3.5" />
                                                    Receipt
                                                </Button>
                                                <Button
                                                    aria-label="Delete item"
                                                    type="button"
                                                    size="icon-lg"
                                                    variant="destructive"
                                                    onClick={() => setDeleteTarget(inv)}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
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

            {/* Printable Receipt Modal */}
            <PosReceiptModal invoice={receiptInvoice} onClose={() => setReceiptInvoice(null)} />

            {/* Send / Resend Email Receipt Modal */}
            <Dialog open={Boolean(emailDialogInvoice)} onOpenChange={(open) => !open && setEmailDialogInvoice(null)}>
                <DialogContent variant="panel" className="sm:max-w-lg">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            Email Invoice {emailDialogInvoice?.invoiceCode}
                        </DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Send the official itemized confirmation &amp; billing receipt to the customer&apos;s email address.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitSendEmail} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="resend-invoice-email" className="text-sm font-semibold">
                                Customer Email Address
                            </Label>
                            <Input
                                id="resend-invoice-email"
                                density="comfortable"
                                type="email"
                                required
                                value={emailDialogAddress}
                                onChange={(e) => setEmailDialogAddress(e.target.value)}
                                placeholder="customer@example.com"
                            />
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setEmailDialogInvoice(null)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={sendingEmail} className="gap-1.5">
                                {sendingEmail ? <Spinner className="motion-reduce:animate-none" /> : <Send className="h-4 w-4" />}
                                {sendingEmail ? 'Sending...' : 'Send Billing Email'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete POS Invoice</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Delete <strong>{deleteTarget?.invoiceCode}</strong>? Stock quantities for counter-deducted items will be restored
                            automatically.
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
                                if (!deleteTarget) return;
                                router.delete(`/admin/pos/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete Invoice
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
