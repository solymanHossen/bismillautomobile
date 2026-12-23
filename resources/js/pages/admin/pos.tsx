import { PosReceiptModal } from '@/components/admin/pos-receipt-modal';
import { DataList, DataListEmpty, DataListFooter, DataListRow } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    FileText,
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
    Wrench,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

type SourceType = 'product_order' | 'rent_booking' | 'job_card' | 'booking';
type PickerTab = 'parts' | 'services' | 'orders' | 'rentals' | 'workshop';
type PaymentMethod = 'cash' | 'bkash' | 'nagad' | 'bank' | 'due';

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
    priceInput: string;
    quantity: number;
    maxStock: number | null;
    deductStock: boolean;
}

interface PosStats {
    count: number;
    salesTotal: number;
    collectedTotal: number;
    dueTotal: number;
}

interface AdminPosProps {
    products: AutoProduct[];
    services?: PosServiceOption[];
    billableRecords?: BillableRecord[];
    initialSource?: { sourceType: string; sourceId: number } | null;
    recentInvoices: PosInvoiceRecord[];
    todayStats: PosStats;
    overallStats?: PosStats;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'POS (Counter Sale)', href: '/admin/pos' },
];

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: 'Cash' },
    { value: 'bkash', label: 'bKash' },
    { value: 'nagad', label: 'Nagad' },
    { value: 'bank', label: 'Bank' },
    { value: 'due', label: 'Due' },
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
                label: 'Rent',
                className: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
            };
        case 'job_card':
            return {
                label: 'Job Card',
                className: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
            };
        case 'booking':
            return {
                label: 'Booking',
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
    overallStats,
}: AdminPosProps) {
    const pageProps = usePage<{ flash?: { posInvoice?: PosInvoiceRecord } }>().props;
    const totals = overallStats ?? todayStats;

    const [activeTab, setActiveTab] = useState<PickerTab>('parts');
    const [search, setSearch] = useState('');
    const [invoiceSearch, setInvoiceSearch] = useState('');
    const [linkedSource, setLinkedSource] = useState<BillableRecord | null>(null);
    const [emailAutoFilled, setEmailAutoFilled] = useState(false);

    const [cart, setCart] = useState<CartItem[]>([]);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [sendEmail, setSendEmail] = useState(true);
    const [showNotes, setShowNotes] = useState(false);
    const [notes, setNotes] = useState('');
    const [discount, setDiscount] = useState('');
    const [discountPercent, setDiscountPercent] = useState('');
    const [discountType, setDiscountType] = useState<PosDiscountType>('fixed');
    const saleRequestRef = useRef(false);
    const initialSourceLoadedRef = useRef(false);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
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
        setDiscount(record.discount > 0 ? String(record.discount) : '');
        setDiscountPercent('');
        setPaidAmount('');
        setPaymentMethod('cash');
        setNotes(`Billed against ${record.referenceCode}`);
        setShowNotes(false);
        setSearch('');

        setCart(
            record.items.map((item, idx) => ({
                key: `src-${record.sourceType}-${record.sourceId}-${idx}-${Date.now()}`,
                productId: item.productId,
                itemType: item.itemType,
                itemName: item.itemName,
                sku: item.sku,
                unitPrice: item.unitPrice,
                priceInput: item.unitPrice > 0 ? String(item.unitPrice) : '',
                quantity: Math.max(1, item.quantity),
                maxStock: null,
                deductStock: item.deductStock,
            })),
        );

        toast.success(`Loaded ${record.referenceCode} into bill.`);
    }, []);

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

    const resetBill = () => {
        setLinkedSource(null);
        setEmailAutoFilled(false);
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        setCustomerEmail('');
        setDiscount('');
        setDiscountPercent('');
        setDiscountType('fixed');
        setPaidAmount('');
        setNotes('');
        setShowNotes(false);
    };

    const orderRecords = useMemo(() => billableRecords.filter((r) => r.sourceType === 'product_order'), [billableRecords]);
    const rentRecords = useMemo(() => billableRecords.filter((r) => r.sourceType === 'rent_booking'), [billableRecords]);
    const workshopRecords = useMemo(
        () => billableRecords.filter((r) => r.sourceType === 'job_card' || r.sourceType === 'booking'),
        [billableRecords],
    );

    // Smart cross-tab match when typing an Order/Rent/JobCard/Booking ID or phone inside the single search box
    const instantIdMatches = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (q.length < 2 || (activeTab !== 'parts' && activeTab !== 'services')) return [];
        return billableRecords
            .filter(
                (r) =>
                    r.referenceCode.toLowerCase().includes(q) ||
                    r.customerPhone.toLowerCase().includes(q) ||
                    r.customerName.toLowerCase().includes(q),
            )
            .slice(0, 4);
    }, [activeTab, billableRecords, search]);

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

    const filteredInvoices = useMemo(() => {
        const q = invoiceSearch.trim().toLowerCase();
        if (!q) return recentInvoices;
        return recentInvoices.filter(
            (inv) =>
                inv.invoiceCode.toLowerCase().includes(q) ||
                (inv.sourceReference ?? '').toLowerCase().includes(q) ||
                inv.customerName.toLowerCase().includes(q) ||
                inv.customerPhone.toLowerCase().includes(q) ||
                (inv.customerEmail ?? '').toLowerCase().includes(q),
        );
    }, [recentInvoices, invoiceSearch]);

    const productQtyInCart = useMemo(() => {
        const map = new Map<number, number>();
        for (const item of cart) {
            if (item.productId && item.deductStock) {
                map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
            }
        }
        return map;
    }, [cart]);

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
                    priceInput: (product.priceNumeric ?? 0) > 0 ? String(product.priceNumeric) : '',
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
                priceInput: '',
                quantity: 1,
                maxStock: null,
                deductStock: false,
            },
        ]);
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
                priceInput: price > 0 ? String(price) : '',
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

    const updateCartPrice = (key: string, rawValue: string) => {
        const cleaned = rawValue === '' ? '' : rawValue.replace(/^0+(?=\d)/, '');
        const numeric = cleaned === '' ? 0 : Math.max(0, Math.floor(Number(cleaned) || 0));
        setCart((prev) => prev.map((item) => (item.key === key ? { ...item, priceInput: cleaned, unitPrice: numeric } : item)));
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
            toast.error('Add at least one item to the bill.');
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
                    resetBill();
                    setSendEmail(true);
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
            <div className="max-h-[460px] space-y-2 overflow-y-auto pr-0.5">
                {records.map((rec) => {
                    const isSelected = linkedSource?.sourceType === rec.sourceType && linkedSource?.sourceId === rec.sourceId;
                    const badge = sourceBadgeMeta(rec.sourceType);
                    return (
                        <div
                            key={`${rec.sourceType}-${rec.sourceId}`}
                            className={`flex flex-col justify-between gap-2.5 rounded-xl border px-3.5 py-3 transition-colors @lg/picker:flex-row @lg/picker:items-center ${
                                isSelected ? 'border-primary bg-primary/[0.04]' : 'border-border bg-background hover:border-primary/40'
                            }`}
                        >
                            <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-primary font-mono text-xs font-extrabold">{rec.referenceCode}</span>
                                    <Badge variant="outline" className={`rounded-md px-1.5 py-0 text-[10px] font-semibold ${badge.className}`}>
                                        {badge.label}
                                    </Badge>
                                    <Badge
                                        variant={rec.paymentStatus === 'paid' ? 'soft' : rec.paymentStatus === 'partial' ? 'secondary' : 'outline'}
                                        className="rounded-md px-1.5 py-0 text-[10px] font-semibold capitalize"
                                    >
                                        {rec.paymentStatus.replace('_', ' ')}
                                    </Badge>
                                    {rec.linkedInvoiceCode && (
                                        <Badge variant="secondary" className="rounded-md px-1.5 py-0 font-mono text-[10px] font-semibold">
                                            {rec.linkedInvoiceCode}
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-foreground truncate text-sm font-bold">{rec.title}</p>
                                <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 text-xs">
                                    <span className="text-foreground/90 font-medium">{rec.customerName}</span>
                                    {rec.customerPhone && <span className="font-mono">{rec.customerPhone}</span>}
                                    {rec.customerEmail && (
                                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                            <Mail className="h-3 w-3" />
                                            {rec.customerEmail}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center justify-between gap-3 @lg/picker:justify-end">
                                <div className="text-left @lg/picker:text-right">
                                    <p className="text-primary font-mono text-sm font-extrabold tabular-nums">
                                        {rec.totalAmount > 0 ? `৳${rec.totalAmount.toLocaleString()}` : 'Custom'}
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
                                    className="h-8 gap-1 rounded-lg px-3 text-xs font-bold"
                                >
                                    <Link2 className="h-3.5 w-3.5" />
                                    {isSelected ? 'Loaded' : 'Load'}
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
        { id: 'workshop', label: 'Workshop', count: workshopRecords.length, icon: ClipboardList },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="POS Counter" />

            <DashboardPage className="gap-4">
                {/* Clean Minimal Header: Title + Compact Total Sales Strip */}
                <DashboardPageHeader className="items-start gap-3 sm:items-center">
                    <DashboardPageTitle>POS Counter</DashboardPageTitle>

                    <div className="bg-card border-border/80 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border px-4 py-2 text-xs shadow-2xs">
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-medium">Total Sold</span>
                            <span className="text-primary font-mono text-sm font-extrabold tabular-nums">
                                ৳{totals.salesTotal.toLocaleString()}
                            </span>
                            <span className="text-muted-foreground font-mono text-[11px]">({totals.count})</span>
                        </div>
                        <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-medium">Today</span>
                            <span className="text-foreground font-mono text-sm font-bold tabular-nums">
                                ৳{todayStats.salesTotal.toLocaleString()}
                            </span>
                        </div>
                        <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-medium">Collected</span>
                            <span className="font-mono text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                                ৳{totals.collectedTotal.toLocaleString()}
                            </span>
                        </div>
                        {totals.dueTotal > 0 && (
                            <>
                                <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-muted-foreground font-medium">Due</span>
                                    <span className="text-destructive font-mono text-sm font-bold tabular-nums">
                                        ৳{totals.dueTotal.toLocaleString()}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                </DashboardPageHeader>

                {/* Main 2-Column POS Workspace */}
                <section aria-label="Counter sale workspace" className="@container/pos min-w-0">
                    <div className="grid min-w-0 items-start gap-4 @5xl/pos:grid-cols-12">
                        {/* Left: Unified Catalog & Reference Picker */}
                        <Card variant="panel" className="@container/picker overflow-hidden @5xl/pos:col-span-7">
                            <div className="space-y-3 p-4 sm:p-5">
                                {/* Top Row: Tabs + Unified Search (searches catalog AND pulls ORD-/SKY-/JC-/BA- IDs) */}
                                <div className="flex flex-col gap-2.5 @2xl/picker:flex-row @2xl/picker:items-center @2xl/picker:justify-between">
                                    <div className="bg-muted/60 inline-flex flex-wrap gap-1 rounded-xl p-1">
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
                                                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-all ${
                                                        active
                                                            ? 'bg-card text-primary shadow-xs'
                                                            : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    <Icon className="h-3.5 w-3.5" />
                                                    <span>{tab.label}</span>
                                                    <span className="font-mono text-[10px] opacity-70">{tab.count}</span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="relative w-full @2xl/picker:w-64 @2xl/picker:shrink-0">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            density="comfortable"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && instantIdMatches.length > 0) {
                                                    e.preventDefault();
                                                    loadSourceIntoBill(instantIdMatches[0]);
                                                }
                                            }}
                                            placeholder="Search item or ORD- / SKY- / JC- ID..."
                                            className="h-10 pl-9 pr-8 text-sm"
                                        />
                                        {search && (
                                            <button
                                                type="button"
                                                aria-label="Clear search"
                                                onClick={() => setSearch('')}
                                                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Instant Cross-Tab Match Banner when typing an Order/Rent/JobCard/Booking ID or phone */}
                                {instantIdMatches.length > 0 && (
                                    <div className="border-primary/25 bg-primary/[0.04] divide-border/60 divide-y rounded-xl border">
                                        {instantIdMatches.map((match) => {
                                            const badge = sourceBadgeMeta(match.sourceType);
                                            return (
                                                <div
                                                    key={`${match.sourceType}-${match.sourceId}`}
                                                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                                                >
                                                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs">
                                                        <span className="text-primary font-mono font-extrabold">{match.referenceCode}</span>
                                                        <Badge
                                                            variant="outline"
                                                            className={`rounded-md px-1.5 py-0 text-[10px] font-semibold ${badge.className}`}
                                                        >
                                                            {badge.label}
                                                        </Badge>
                                                        <span className="text-foreground font-semibold">{match.customerName}</span>
                                                        <span className="text-muted-foreground truncate">· {match.title}</span>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={() => loadSourceIntoBill(match)}
                                                        className="h-7 gap-1 rounded-lg px-2.5 text-xs font-bold"
                                                    >
                                                        <Link2 className="h-3 w-3" />
                                                        Load
                                                    </Button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Compact Quick Custom Service / Labor Row */}
                                {(activeTab === 'parts' || activeTab === 'services') && (
                                    <div className="flex min-w-0 flex-col gap-2 @lg/picker:flex-row @lg/picker:items-center">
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
                                            placeholder="+ Quick custom service or labor..."
                                            className="bg-muted/30 h-10 min-w-0 flex-1 text-sm"
                                        />
                                        <div className="flex gap-2">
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
                                                className="bg-muted/30 h-10 w-28 font-mono text-sm"
                                            />
                                            <Button type="button" variant="secondary" onClick={addCustomItemToCart} className="h-10 gap-1 px-3.5 text-xs font-bold">
                                                <Plus className="h-3.5 w-3.5" />
                                                Add
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <Separator />
                            <CardContent className="p-4 sm:p-5">
                                {activeTab === 'parts' &&
                                    (filteredProducts.length === 0 ? (
                                        <DataListEmpty>No parts match your search.</DataListEmpty>
                                    ) : (
                                        <div className="grid max-h-[460px] min-w-0 gap-2 overflow-y-auto pr-0.5 @xl/picker:grid-cols-2">
                                            {filteredProducts.map((product) => {
                                                const stock = product.stockQty ?? 0;
                                                const inCart = product.id ? (productQtyInCart.get(product.id) ?? 0) : 0;
                                                return (
                                                    <Button
                                                        data-product-option="true"
                                                        variant="outline"
                                                        key={product.slug}
                                                        type="button"
                                                        disabled={submitting || stock <= 0}
                                                        onClick={() => addProductToCart(product)}
                                                        className={`h-auto min-h-15 w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left whitespace-normal shadow-none transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                                            inCart > 0
                                                                ? 'border-primary/50 bg-primary/[0.03]'
                                                                : 'border-border bg-background hover:border-primary/40 hover:bg-muted/20'
                                                        }`}
                                                    >
                                                        <div className="min-w-0 space-y-0.5">
                                                            <p className="text-foreground truncate text-sm font-bold">{product.name}</p>
                                                            <div className="text-muted-foreground flex flex-wrap items-center gap-x-1.5 text-xs">
                                                                <span className="font-mono">{product.sku}</span>
                                                                <span>·</span>
                                                                <span className={stock <= 5 ? 'font-bold text-amber-600' : ''}>Stock {stock}</span>
                                                            </div>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-1.5">
                                                            {inCart > 0 && (
                                                                <span className="bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-extrabold">
                                                                    ×{inCart}
                                                                </span>
                                                            )}
                                                            <span className="text-primary font-mono text-sm font-extrabold tabular-nums">
                                                                {product.price}
                                                            </span>
                                                        </div>
                                                    </Button>
                                                );
                                            })}
                                        </div>
                                    ))}

                                {activeTab === 'services' &&
                                    (filteredServices.length === 0 ? (
                                        <DataListEmpty>No active workshop services found.</DataListEmpty>
                                    ) : (
                                        <div className="grid max-h-[460px] min-w-0 gap-2 overflow-y-auto pr-0.5 @xl/picker:grid-cols-2">
                                            {filteredServices.map((service) => (
                                                <Button
                                                    variant="outline"
                                                    key={service.slug}
                                                    type="button"
                                                    disabled={submitting}
                                                    onClick={() => addServiceToCart(service)}
                                                    className="border-border bg-background hover:border-primary/40 hover:bg-muted/20 h-auto min-h-15 w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left whitespace-normal shadow-none transition-colors"
                                                >
                                                    <div className="min-w-0 space-y-0.5">
                                                        <p className="text-foreground flex items-center gap-1.5 truncate text-sm font-bold">
                                                            <Wrench className="text-primary h-3.5 w-3.5 shrink-0" />
                                                            {service.title}
                                                        </p>
                                                        <p className="text-muted-foreground truncate text-xs">{service.subtitle}</p>
                                                    </div>
                                                    <span className="text-primary inline-flex shrink-0 items-center gap-0.5 text-xs font-bold">
                                                        <Plus className="h-3.5 w-3.5" />
                                                        Add
                                                    </span>
                                                </Button>
                                            ))}
                                        </div>
                                    ))}

                                {activeTab === 'orders' && renderBillableList(filteredOrders, 'No active product orders found.')}

                                {activeTab === 'rentals' && renderBillableList(filteredRentals, 'No active rent bookings found.')}

                                {activeTab === 'workshop' &&
                                    renderBillableList(filteredWorkshop, 'No active job cards or workshop bookings found.')}
                            </CardContent>
                        </Card>

                        {/* Right: Clean Counter Bill & Checkout */}
                        <Card variant="panel" className="@container/checkout overflow-hidden @5xl/pos:col-span-5">
                            <div className="flex items-center justify-between gap-2 px-5 py-3.5">
                                <div className="flex min-w-0 items-center gap-2">
                                    <ShoppingCart className="text-primary h-4 w-4 shrink-0" />
                                    <h2 className="text-base font-extrabold tracking-tight">Counter Bill</h2>
                                    {cart.length > 0 && (
                                        <Badge variant="secondary" className="rounded-full px-2 py-0 font-mono text-xs font-bold">
                                            {cart.length}
                                        </Badge>
                                    )}
                                </div>
                                {(cart.length > 0 || linkedSource) && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        disabled={submitting}
                                        onClick={resetBill}
                                        className="text-muted-foreground hover:text-destructive h-8 px-2 text-xs font-semibold"
                                    >
                                        Clear
                                    </Button>
                                )}
                            </div>

                            {linkedSource && (
                                <div className="border-border bg-primary/[0.04] flex items-center justify-between gap-2 border-t px-5 py-2 text-xs">
                                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                        <Link2 className="text-primary h-3.5 w-3.5 shrink-0" />
                                        <Badge
                                            variant="outline"
                                            className={`rounded-md px-1.5 py-0 text-[10px] font-bold ${sourceBadgeMeta(linkedSource.sourceType).className}`}
                                        >
                                            {sourceBadgeMeta(linkedSource.sourceType).label}
                                        </Badge>
                                        <span className="text-primary font-mono font-extrabold">{linkedSource.referenceCode}</span>
                                        <span className="text-muted-foreground hidden sm:inline">· Auto-syncs payment</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={resetBill}
                                        className="text-muted-foreground hover:text-destructive shrink-0 rounded p-0.5"
                                        aria-label="Unlink source"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            )}

                            <Separator />
                            <CardContent className="p-0">
                                <form onSubmit={completeSale} aria-busy={submitting}>
                                    <fieldset disabled={submitting} className="min-w-0">
                                        {cart.length === 0 ? (
                                            <div className="text-muted-foreground px-5 py-8 text-center text-sm">
                                                Click parts/services or load an Order, Rental, or Job Card on the left.
                                            </div>
                                        ) : (
                                            <DataList className="max-h-52 overflow-y-auto">
                                                {cart.map((item) => (
                                                    <DataListRow key={item.key} className="space-y-2 px-5 py-3">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="min-w-0">
                                                                <p className="text-foreground text-sm leading-snug font-bold break-words">
                                                                    {item.itemName}
                                                                </p>
                                                                {item.productId && !item.deductStock && (
                                                                    <span className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                                                                        Linked item · stock already deducted
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                aria-label={`Remove ${item.itemName}`}
                                                                onClick={() => setCart((prev) => prev.filter((i) => i.key !== item.key))}
                                                                className="text-muted-foreground hover:text-destructive shrink-0 rounded p-0.5 transition-colors"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                                                            <div className="flex shrink-0 items-center gap-1">
                                                                <span className="text-muted-foreground text-xs font-semibold">৳</span>
                                                                <Input
                                                                    type="number"
                                                                    inputMode="numeric"
                                                                    min={0}
                                                                    value={item.priceInput}
                                                                    placeholder="0"
                                                                    onChange={(e) => updateCartPrice(item.key, e.target.value)}
                                                                    className="h-8 w-24 px-2 font-mono text-sm"
                                                                />
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Button
                                                                    aria-label="Decrease quantity"
                                                                    type="button"
                                                                    size="icon"
                                                                    variant="outline"
                                                                    className="h-8 w-8 rounded-lg"
                                                                    onClick={() => updateCartQty(item.key, -1)}
                                                                >
                                                                    <Minus className="h-3 w-3" />
                                                                </Button>
                                                                <span className="w-6 text-center font-mono text-xs font-bold">{item.quantity}</span>
                                                                <Button
                                                                    aria-label="Increase quantity"
                                                                    type="button"
                                                                    size="icon"
                                                                    variant="outline"
                                                                    className="h-8 w-8 rounded-lg"
                                                                    onClick={() => updateCartQty(item.key, 1)}
                                                                >
                                                                    <Plus className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                            <span className="text-primary ml-auto font-mono text-sm font-extrabold tabular-nums">
                                                                ৳{(item.unitPrice * item.quantity).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </DataListRow>
                                                ))}
                                            </DataList>
                                        )}

                                        <DataListFooter className="space-y-3.5 p-5">
                                            {/* Customer Info + Email */}
                                            <div className="space-y-2.5">
                                                <div className="grid min-w-0 gap-2.5 @sm/checkout:grid-cols-2">
                                                    <div className="space-y-1">
                                                        <Label htmlFor="pos-customer-name" className="text-xs font-semibold">
                                                            Customer Name
                                                        </Label>
                                                        <Input
                                                            id="pos-customer-name"
                                                            value={customerName}
                                                            onChange={(e) => setCustomerName(e.target.value)}
                                                            placeholder="Walk-in Customer"
                                                            className="h-10 text-sm"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label htmlFor="pos-customer-phone" className="text-xs font-semibold">
                                                            Phone
                                                        </Label>
                                                        <Input
                                                            id="pos-customer-phone"
                                                            value={customerPhone}
                                                            onChange={(e) => setCustomerPhone(e.target.value)}
                                                            placeholder="01XXXXXXXXX"
                                                            className="h-10 text-sm"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <Label
                                                            htmlFor="pos-customer-email"
                                                            className="flex items-center gap-1.5 text-xs font-semibold"
                                                        >
                                                            <Mail className="text-primary h-3.5 w-3.5" />
                                                            Email (Confirmation &amp; Bill)
                                                        </Label>
                                                        {emailAutoFilled && trimmedEmail && (
                                                            <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                                                Auto-filled
                                                            </span>
                                                        )}
                                                    </div>
                                                    <Input
                                                        id="pos-customer-email"
                                                        type="email"
                                                        value={customerEmail}
                                                        onChange={(e) => {
                                                            setCustomerEmail(e.target.value);
                                                            setEmailAutoFilled(false);
                                                        }}
                                                        placeholder="customer@example.com"
                                                        className="h-10 text-sm"
                                                    />
                                                    {trimmedEmail && (
                                                        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                                            <Checkbox
                                                                checked={sendEmail}
                                                                onCheckedChange={(checked) => setSendEmail(Boolean(checked))}
                                                            />
                                                            <span>Send receipt &amp; confirmation email automatically</span>
                                                        </label>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Compact Discount Row */}
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <Label htmlFor="pos-discount" className="text-xs font-semibold">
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
                                                        className="bg-muted/80 gap-0.5 rounded-lg p-0.5"
                                                    >
                                                        <ToggleGroupItem
                                                            value="fixed"
                                                            aria-label="Discount in taka"
                                                            className="data-[state=on]:bg-card data-[state=on]:text-primary h-7 rounded-md px-2.5 text-xs font-bold data-[state=on]:shadow-2xs"
                                                        >
                                                            ৳
                                                        </ToggleGroupItem>
                                                        <ToggleGroupItem
                                                            value="percentage"
                                                            aria-label="Discount in percent"
                                                            className="data-[state=on]:bg-card data-[state=on]:text-primary h-7 rounded-md px-2.5 text-xs font-bold data-[state=on]:shadow-2xs"
                                                        >
                                                            %
                                                        </ToggleGroupItem>
                                                    </ToggleGroup>
                                                </div>
                                                <div className="relative">
                                                    <span
                                                        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold"
                                                        aria-hidden="true"
                                                    >
                                                        {discountType === 'percentage' ? '%' : '৳'}
                                                    </span>
                                                    <Input
                                                        id="pos-discount"
                                                        type="number"
                                                        inputMode={discountType === 'percentage' ? 'decimal' : 'numeric'}
                                                        min={0}
                                                        max={discountType === 'percentage' ? 100 : undefined}
                                                        step={discountType === 'percentage' ? '0.01' : '1'}
                                                        value={discountInput}
                                                        placeholder="0"
                                                        onChange={(event) => {
                                                            const raw = event.target.value;
                                                            if (discountType === 'percentage') {
                                                                setDiscountPercent(raw === '' ? '' : raw.replace(/^0+(?=\d)/, ''));
                                                            } else {
                                                                setDiscount(raw === '' ? '' : raw.replace(/^0+(?=\d)/, ''));
                                                            }
                                                        }}
                                                        aria-label={discountType === 'percentage' ? 'Discount percentage' : 'Discount amount'}
                                                        aria-invalid={Boolean(discountResult.error)}
                                                        aria-describedby={discountResult.error ? 'pos-discount-error' : 'pos-discount-help'}
                                                        className="h-10 pl-8 font-mono text-sm font-semibold tabular-nums"
                                                    />
                                                </div>
                                                <InputError id="pos-discount-error" role="alert" message={discountResult.error} />
                                                {!discountResult.error && discountNum > 0 && (
                                                    <p id="pos-discount-help" className="text-xs text-emerald-600 dark:text-emerald-400" aria-live="polite">
                                                        {discountType === 'percentage'
                                                            ? `${discountResult.value.toLocaleString()}% = ৳${discountNum.toLocaleString()} off`
                                                            : `৳${discountNum.toLocaleString()} off`}
                                                        {discountResult.rounded ? ' (rounded)' : ''}
                                                    </p>
                                                )}
                                            </div>

                                            {/* 1-Tap Payment Method Pills + Paid Input */}
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold">Payment</Label>
                                                <div className="grid grid-cols-5 gap-1">
                                                    {PAYMENT_OPTIONS.map((opt) => {
                                                        const active = paymentMethod === opt.value;
                                                        return (
                                                            <button
                                                                key={opt.value}
                                                                type="button"
                                                                onClick={() => setPaymentMethod(opt.value)}
                                                                className={`h-9 rounded-lg border text-xs font-bold transition-colors ${
                                                                    active
                                                                        ? 'border-primary bg-primary text-primary-foreground shadow-2xs'
                                                                        : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                                                                }`}
                                                            >
                                                                {opt.label}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="relative flex-1">
                                                        <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold">
                                                            Paid ৳
                                                        </span>
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            max={totalAmount}
                                                            disabled={paymentMethod === 'due'}
                                                            value={paymentMethod === 'due' ? '0' : paidAmount}
                                                            onChange={(e) => setPaidAmount(e.target.value)}
                                                            placeholder={String(totalAmount)}
                                                            className="h-10 pl-14 font-mono text-sm font-bold"
                                                        />
                                                    </div>
                                                    {!showNotes ? (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() => setShowNotes(true)}
                                                            className="h-10 shrink-0 gap-1 px-3 text-xs font-semibold"
                                                        >
                                                            <FileText className="h-3.5 w-3.5" />
                                                            Note
                                                        </Button>
                                                    ) : null}
                                                </div>
                                                {showNotes && (
                                                    <Input
                                                        value={notes}
                                                        onChange={(e) => setNotes(e.target.value)}
                                                        placeholder="Bill note (vehicle plate, warranty, reference...)"
                                                        className="h-9 text-xs"
                                                    />
                                                )}
                                            </div>

                                            {/* Totals & Action */}
                                            <div className="border-border bg-muted/30 space-y-1 rounded-xl border px-3.5 py-2.5 text-sm">
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-muted-foreground">Subtotal</span>
                                                    <span className="font-mono font-semibold">৳{subtotal.toLocaleString()}</span>
                                                </div>
                                                {discountNum > 0 && (
                                                    <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                                                        <span>Discount</span>
                                                        <span className="font-mono font-semibold">-৳{discountNum.toLocaleString()}</span>
                                                    </div>
                                                )}
                                                <Separator className="my-1" />
                                                <div className="flex justify-between text-base font-extrabold">
                                                    <span>Net Payable</span>
                                                    <span className="text-primary font-mono tabular-nums">৳{totalAmount.toLocaleString()}</span>
                                                </div>
                                                {liveDue > 0 && (
                                                    <div className="text-destructive flex justify-between text-xs font-bold">
                                                        <span>Balance Due</span>
                                                        <span className="font-mono tabular-nums">৳{liveDue.toLocaleString()}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <Button
                                                size="comfortable"
                                                type="submit"
                                                disabled={submitting || cart.length === 0 || Boolean(discountResult.error)}
                                                className="h-11 w-full gap-2 text-sm font-extrabold"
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
                                                          ? `Complete & Email · ৳${totalAmount.toLocaleString()}`
                                                          : `Complete Sale · ৳${totalAmount.toLocaleString()}`}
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
                    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-base font-extrabold tracking-tight">Recent Invoices ({filteredInvoices.length})</h2>
                        <div className="relative w-full sm:w-64">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                value={invoiceSearch}
                                onChange={(e) => setInvoiceSearch(e.target.value)}
                                placeholder="Search invoice, ref, customer..."
                                className="h-9 pl-9 text-sm"
                            />
                        </div>
                    </div>
                    <Separator />
                    <CardContent className="p-0">
                        {filteredInvoices.length === 0 ? (
                            <DataListEmpty>No POS invoices found.</DataListEmpty>
                        ) : (
                            <DataList>
                                {filteredInvoices.map((inv) => {
                                    const badge = sourceBadgeMeta(inv.sourceType);
                                    return (
                                        <DataListRow key={inv.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="text-primary font-mono text-sm font-extrabold">{inv.invoiceCode}</span>
                                                    {inv.sourceReference && (
                                                        <Badge
                                                            variant="outline"
                                                            className={`rounded-md px-1.5 py-0 font-mono text-[11px] font-semibold ${badge.className}`}
                                                        >
                                                            {badge.label}: {inv.sourceReference}
                                                        </Badge>
                                                    )}
                                                    <span className="text-foreground text-sm font-bold">{inv.customerName}</span>
                                                    {inv.customerPhone && (
                                                        <span className="text-muted-foreground font-mono text-xs">{inv.customerPhone}</span>
                                                    )}
                                                    <Badge
                                                        variant={
                                                            inv.paymentStatus === 'paid'
                                                                ? 'soft'
                                                                : inv.paymentStatus === 'partial'
                                                                  ? 'secondary'
                                                                  : 'destructive'
                                                        }
                                                        className="rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize"
                                                    >
                                                        {inv.paymentStatus}
                                                    </Badge>
                                                    <Badge variant="outline" className="rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase">
                                                        {inv.paymentMethod}
                                                    </Badge>
                                                    {inv.emailSentAt && (
                                                        <Badge
                                                            variant="outline"
                                                            className="gap-1 rounded-md border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400"
                                                        >
                                                            <MailCheck className="h-3 w-3" />
                                                            Emailed
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-muted-foreground text-xs">
                                                    {inv.items.length} item(s) · Total:{' '}
                                                    <strong className="text-foreground font-mono">৳{inv.totalAmount.toLocaleString()}</strong> · Paid:{' '}
                                                    <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                                                        ৳{inv.paidAmount.toLocaleString()}
                                                    </strong>
                                                    {inv.dueAmount > 0 && (
                                                        <>
                                                            {' '}
                                                            · Due:{' '}
                                                            <strong className="text-destructive font-mono">৳{inv.dueAmount.toLocaleString()}</strong>
                                                        </>
                                                    )}
                                                    {inv.customerEmail && <> · {inv.customerEmail}</>} · {inv.createdAt}
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                                                {inv.dueAmount > 0 && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            router.patch(
                                                                `/admin/pos/${inv.id}/payment`,
                                                                { paid_amount: inv.totalAmount },
                                                                { preserveScroll: true },
                                                            )
                                                        }
                                                        className="h-8 gap-1 rounded-lg px-2.5 text-xs font-semibold"
                                                    >
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                                        Mark Paid
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setEmailDialogInvoice(inv);
                                                        setEmailDialogAddress(inv.customerEmail ?? '');
                                                    }}
                                                    className="h-8 gap-1 rounded-lg px-2.5 text-xs font-semibold"
                                                >
                                                    <Mail className="h-3.5 w-3.5" />
                                                    {inv.emailSentAt ? 'Resend' : 'Email'}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={() => setReceiptInvoice(inv)}
                                                    className="h-8 gap-1 rounded-lg px-2.5 text-xs font-semibold"
                                                >
                                                    <Printer className="h-3.5 w-3.5" />
                                                    Receipt
                                                </Button>
                                                <Button
                                                    aria-label="Delete item"
                                                    type="button"
                                                    size="icon"
                                                    variant="destructive"
                                                    className="h-8 w-8 rounded-lg"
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
