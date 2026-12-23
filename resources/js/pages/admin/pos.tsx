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
import { Spinner } from '@/components/ui/spinner';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { calculatePosDiscount, type PosDiscountType } from '@/lib/pos-discount';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Car,
    CheckCircle2,
    ClipboardList,
    Eye,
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
    linkedInvoiceId?: number | null;
    linkedInvoiceCode: string;
    linkedInvoiceStatus?: string;
    linkedInvoiceTotal?: number;
    linkedInvoiceDue?: number;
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
    linkedInvoicesMap?: Record<number, PosInvoiceRecord>;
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
    linkedInvoicesMap = {},
    initialSource = null,
    recentInvoices,
    todayStats,
    overallStats,
}: AdminPosProps) {
    const pageProps = usePage<{ flash?: { posInvoice?: PosInvoiceRecord } }>().props;
    const totals = overallStats ?? todayStats;

    const [activeTab, setActiveTab] = useState<PickerTab>('parts');
    const [queueFilter, setQueueFilter] = useState<'pending' | 'settled'>('pending');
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
    const lastFlashInvoiceIdRef = useRef<number | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
    const [paidAmount, setPaidAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Custom service/labor item
    const [customName, setCustomName] = useState('');
    const [customPrice, setCustomPrice] = useState('');

    // Preview, Receipt, Email resend & Delete dialogs
    const [previewOpen, setPreviewOpen] = useState(false);
    const [receiptInvoice, setReceiptInvoice] = useState<PosInvoiceRecord | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<PosInvoiceRecord | null>(null);
    const [emailDialogInvoice, setEmailDialogInvoice] = useState<PosInvoiceRecord | null>(null);
    const [emailDialogAddress, setEmailDialogAddress] = useState('');
    const [sendingEmail, setSendingEmail] = useState(false);

    useEffect(() => {
        const flashed = pageProps.flash?.posInvoice;
        if (flashed && flashed.id !== lastFlashInvoiceIdRef.current) {
            lastFlashInvoiceIdRef.current = flashed.id;
            setReceiptInvoice(flashed);
        }
    }, [pageProps.flash?.posInvoice]);

    const isPendingBilling = useCallback((rec: BillableRecord): boolean => {
        return !rec.linkedInvoiceCode && rec.paymentStatus !== 'paid';
    }, []);

    const openLinkedReceipt = useCallback(
        (rec: BillableRecord) => {
            const fromMap = rec.linkedInvoiceId ? linkedInvoicesMap[rec.linkedInvoiceId] : undefined;
            const found =
                fromMap ??
                recentInvoices.find(
                    (inv) => (rec.linkedInvoiceId && inv.id === rec.linkedInvoiceId) || (rec.linkedInvoiceCode && inv.invoiceCode === rec.linkedInvoiceCode),
                );
            if (found) {
                setReceiptInvoice(found);
            } else {
                toast.info(`Billed under ${rec.linkedInvoiceCode}. Find it in Recent Invoices below.`);
            }
        },
        [linkedInvoicesMap, recentInvoices],
    );

    const collectLinkedDue = useCallback((rec: BillableRecord) => {
        if (!rec.linkedInvoiceId || !rec.linkedInvoiceTotal) return;
        router.patch(
            `/admin/pos/${rec.linkedInvoiceId}/payment`,
            { paid_amount: rec.linkedInvoiceTotal },
            { preserveScroll: true },
        );
    }, []);

    const loadSourceIntoBill = useCallback(
        (record: BillableRecord, allowAlreadyPaidWithoutInvoice = false) => {
            if (saleRequestRef.current) return;

            if (record.linkedInvoiceCode) {
                openLinkedReceipt(record);
                toast.info(`${record.referenceCode} is already billed under ${record.linkedInvoiceCode}.`);
                return;
            }

            if (record.paymentStatus === 'paid' && !allowAlreadyPaidWithoutInvoice) {
                toast.info(`${record.referenceCode} is already marked Paid.`);
                return;
            }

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
        },
        [openLinkedReceipt],
    );

    useEffect(() => {
        if (initialSourceLoadedRef.current || !initialSource || pageProps.flash?.posInvoice) return;
        const found = billableRecords.find(
            (r) => r.sourceType === initialSource.sourceType && r.sourceId === initialSource.sourceId,
        );
        if (found) {
            initialSourceLoadedRef.current = true;
            loadSourceIntoBill(found, true);
        }
    }, [initialSource, billableRecords, loadSourceIntoBill, pageProps.flash?.posInvoice]);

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

    const pendingOrderCount = useMemo(() => orderRecords.filter(isPendingBilling).length, [orderRecords, isPendingBilling]);
    const pendingRentCount = useMemo(() => rentRecords.filter(isPendingBilling).length, [rentRecords, isPendingBilling]);
    const pendingWorkshopCount = useMemo(() => workshopRecords.filter(isPendingBilling).length, [workshopRecords, isPendingBilling]);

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
    const zeroPriceCount = cart.filter((item) => item.unitPrice === 0).length;
    const previewPaymentStatus: 'paid' | 'partial' | 'unpaid' =
        effectivePaid >= totalAmount ? 'paid' : effectivePaid > 0 ? 'partial' : 'unpaid';

    const openBillPreview = (e: React.FormEvent) => {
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
        setPreviewOpen(true);
    };

    const confirmCompleteSale = () => {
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
                    setPreviewOpen(false);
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

    const renderBillableAction = (rec: BillableRecord, compact = false) => {
        const pending = isPendingBilling(rec);
        const isSelected = linkedSource?.sourceType === rec.sourceType && linkedSource?.sourceId === rec.sourceId;

        if (pending) {
            return (
                <Button
                    type="button"
                    size="sm"
                    variant={isSelected ? 'secondary' : 'default'}
                    disabled={submitting}
                    onClick={() => loadSourceIntoBill(rec)}
                    className={compact ? 'h-7 gap-1 rounded-lg px-2.5 text-xs font-bold' : 'h-8 gap-1 rounded-lg px-3 text-xs font-bold'}
                >
                    <Link2 className="h-3 w-3" />
                    {isSelected ? 'Loaded' : 'Load'}
                </Button>
            );
        }

        if (rec.linkedInvoiceId) {
            const hasDue = (rec.linkedInvoiceDue ?? 0) > 0;
            return (
                <div className="flex items-center gap-1.5">
                    {hasDue && (
                        <Button
                            type="button"
                            size="sm"
                            variant="default"
                            disabled={submitting}
                            onClick={() => collectLinkedDue(rec)}
                            className={compact ? 'h-7 gap-1 rounded-lg px-2 text-xs font-bold' : 'h-8 gap-1 rounded-lg px-2.5 text-xs font-bold'}
                        >
                            <CheckCircle2 className="h-3 w-3" />
                            Collect ৳{(rec.linkedInvoiceDue ?? 0).toLocaleString()}
                        </Button>
                    )}
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => openLinkedReceipt(rec)}
                        className={compact ? 'h-7 gap-1 rounded-lg px-2.5 text-xs font-bold' : 'h-8 gap-1 rounded-lg px-3 text-xs font-bold'}
                    >
                        <Printer className="h-3 w-3" />
                        Receipt
                    </Button>
                </div>
            );
        }

        return (
            <div className="flex items-center gap-1.5">
                <Badge
                    variant="outline"
                    className="rounded-lg border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400"
                >
                    <CheckCircle2 className="mr-1 h-3 w-3" />
                    Paid
                </Badge>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => loadSourceIntoBill(rec, true)}
                    className={compact ? 'h-7 gap-1 rounded-lg px-2 text-xs font-bold' : 'h-8 gap-1 rounded-lg px-2.5 text-xs font-bold'}
                    title="Load into central POS to issue an official printable & emailable receipt"
                >
                    <Receipt className="text-primary h-3 w-3" />
                    Receipt
                </Button>
            </div>
        );
    };

    const renderBillableList = (allRecords: BillableRecord[], label: string) => {
        const pendingList = allRecords.filter(isPendingBilling);
        const settledList = allRecords.filter((r) => !isPendingBilling(r));
        const isSearching = search.trim() !== '';
        const visibleRecords = isSearching ? allRecords : queueFilter === 'pending' ? pendingList : settledList;

        return (
            <div className="space-y-3">
                {!isSearching && settledList.length > 0 && (
                    <div className="flex items-center justify-between gap-2">
                        <div className="bg-secondary/85 border-border/70 inline-flex rounded-xl border p-1 text-xs">
                            <button
                                type="button"
                                onClick={() => setQueueFilter('pending')}
                                className={`rounded-lg px-3 py-1.5 font-bold transition-all ${queueFilter === 'pending'
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'text-foreground/75 hover:bg-card hover:text-foreground'
                                    }`}
                            >
                                Pending ({pendingList.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setQueueFilter('settled')}
                                className={`rounded-lg px-3 py-1.5 font-bold transition-all ${queueFilter === 'settled'
                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                    : 'text-foreground/75 hover:bg-card hover:text-foreground'
                                    }`}
                            >
                                Billed / Paid ({settledList.length})
                            </button>
                        </div>
                    </div>
                )}

                {visibleRecords.length === 0 ? (
                    <DataListEmpty>
                        {isSearching
                            ? `No ${label} match your search.`
                            : queueFilter === 'pending'
                                ? `All ${label} are billed & settled.`
                                : `No billed or paid ${label} yet.`}
                    </DataListEmpty>
                ) : (
                    <div className="max-h-[440px] space-y-2 overflow-y-auto pr-0.5">
                        {visibleRecords.map((rec) => {
                            const isSelected = linkedSource?.sourceType === rec.sourceType && linkedSource?.sourceId === rec.sourceId;
                            const badge = sourceBadgeMeta(rec.sourceType);
                            return (
                                <div
                                    key={`${rec.sourceType}-${rec.sourceId}`}
                                    className={`flex flex-col justify-between gap-2.5 rounded-xl border px-3.5 py-3 transition-colors @lg/picker:flex-row @lg/picker:items-center ${isSelected ? 'border-primary bg-primary/[0.04]' : 'border-border bg-background hover:border-primary/40'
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
                                        {renderBillableAction(rec)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    const pickerTabs: { id: PickerTab; label: string; count: number; icon: typeof Package }[] = [
        { id: 'parts', label: 'Parts', count: products.length, icon: Package },
        { id: 'services', label: 'Services', count: services.length, icon: Wrench },
        { id: 'orders', label: 'Orders', count: pendingOrderCount, icon: ShoppingBag },
        { id: 'rentals', label: 'Rentals', count: pendingRentCount, icon: Car },
        { id: 'workshop', label: 'Workshop', count: pendingWorkshopCount, icon: ClipboardList },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="POS Counter" />

            <DashboardPage className="gap-4">
                {/* Clean Minimal Header: Title + Compact Total Sales Strip */}
                <DashboardPageHeader className="items-start gap-3 sm:items-center">
                    <DashboardPageTitle>POS Counter</DashboardPageTitle>

                    <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/70 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border bg-gradient-to-r px-4 py-2.5 text-xs shadow-2xs">
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-semibold">Total Sold</span>
                            <span className="text-primary font-mono text-sm font-extrabold tabular-nums">
                                ৳{totals.salesTotal.toLocaleString()}
                            </span>
                            <span className="bg-primary/12 text-primary rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold">
                                {totals.count} {totals.count === 1 ? 'bill' : 'bills'}
                            </span>
                        </div>
                        <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-semibold">Today</span>
                            <span className="text-foreground font-mono text-sm font-bold tabular-nums">
                                ৳{todayStats.salesTotal.toLocaleString()}
                            </span>
                        </div>
                        <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-semibold">Collected</span>
                            <span className="font-mono text-sm font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                                ৳{totals.collectedTotal.toLocaleString()}
                            </span>
                        </div>
                        {totals.dueTotal > 0 && (
                            <>
                                <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-muted-foreground font-semibold">Due</span>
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
                        <Card variant="panel" className="@container/picker border-border overflow-hidden @5xl/pos:col-span-7">
                            {/* Theme-Matched Tinted Header Band */}
                            <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 space-y-3 border-b bg-gradient-to-r px-4 py-4 sm:px-5">
                                {/* Full-width Crisp Search Bar */}
                                <div className="relative w-full">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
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
                                        placeholder="Search parts, services, or pull Order (ORD-), Rent (SKY-), Job Card (JC-), phone..."
                                        className="bg-card border-border/90 focus-visible:border-primary/50 h-10.5 w-full rounded-xl pl-10 pr-9 text-sm shadow-2xs"
                                    />
                                    {search && (
                                        <button
                                            type="button"
                                            aria-label="Clear search"
                                            onClick={() => setSearch('')}
                                            className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 transition-colors"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </div>

                                {/* Theme-Matched High-Clarity Category Tabs */}
                                <div className="bg-card/85 border-border/80 flex flex-wrap gap-1 rounded-xl border p-1 shadow-2xs">
                                    {pickerTabs.map((tab) => {
                                        const Icon = tab.icon;
                                        const active = activeTab === tab.id;
                                        const isPendingQueueTab = tab.id === 'orders' || tab.id === 'rentals' || tab.id === 'workshop';
                                        const hasPendingAlert = isPendingQueueTab && tab.count > 0;
                                        return (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() => {
                                                    setActiveTab(tab.id);
                                                    setQueueFilter('pending');
                                                    setSearch('');
                                                }}
                                                className={`inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-bold whitespace-nowrap transition-all sm:flex-none sm:px-3 ${active
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-foreground/75 hover:bg-primary/[0.07] hover:text-primary'
                                                    }`}
                                            >
                                                <Icon className="h-3.5 w-3.5 shrink-0" />
                                                <span>{tab.label}</span>
                                                <span
                                                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-extrabold ${active
                                                        ? 'bg-white/25 text-white'
                                                        : hasPendingAlert
                                                            ? 'bg-primary/12 text-primary'
                                                            : 'bg-secondary text-muted-foreground'
                                                        }`}
                                                >
                                                    {tab.count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Instant Cross-Tab Match Banner when typing an Order/Rent/JobCard/Booking ID or phone */}
                                {instantIdMatches.length > 0 && (
                                    <div className="bg-card border-primary/20 divide-border/70 divide-y rounded-xl border shadow-2xs">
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
                                                        {match.linkedInvoiceCode && (
                                                            <Badge variant="secondary" className="rounded-md px-1.5 py-0 font-mono text-[10px]">
                                                                {match.linkedInvoiceCode}
                                                            </Badge>
                                                        )}
                                                        <span className="text-foreground font-semibold">{match.customerName}</span>
                                                        <span className="text-muted-foreground truncate">· {match.title}</span>
                                                    </div>
                                                    {renderBillableAction(match, true)}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Anchored Custom Service / Labor Quick-Add Bar */}
                            {(activeTab === 'parts' || activeTab === 'services') && (
                                <div className="border-border bg-secondary/45 flex min-w-0 flex-col gap-2 border-b px-4 py-3 sm:px-5 @lg/picker:flex-row @lg/picker:items-center">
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
                                        placeholder="+ Custom service or labor (e.g. Oil Change Labor, Scanning)..."
                                        className="bg-card border-border h-9.5 min-w-0 flex-1 text-sm"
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
                                            className="bg-card border-border h-9.5 w-28 font-mono text-sm"
                                        />
                                        <Button
                                            type="button"
                                            variant="default"
                                            onClick={addCustomItemToCart}
                                            className="h-9.5 gap-1 rounded-xl px-4 text-xs font-bold"
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            Add
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <CardContent className="p-4 sm:p-5">
                                {activeTab === 'parts' &&
                                    (filteredProducts.length === 0 ? (
                                        <DataListEmpty>No parts match your search.</DataListEmpty>
                                    ) : (
                                        <div className="grid max-h-[460px] min-w-0 gap-2.5 overflow-y-auto pr-0.5 @xl/picker:grid-cols-2">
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
                                                        className={`h-auto min-h-16 w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-left whitespace-normal shadow-none transition-all disabled:cursor-not-allowed disabled:opacity-50 ${inCart > 0
                                                            ? 'border-primary bg-primary/[0.05] ring-primary/20 ring-1'
                                                            : 'border-slate-200/90 bg-background hover:border-primary/50 hover:bg-slate-50/80 dark:border-border dark:hover:bg-muted/30'
                                                            }`}
                                                    >
                                                        <div className="min-w-0 space-y-1">
                                                            <p className="text-foreground truncate text-sm font-bold">{product.name}</p>
                                                            <div className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-xs">
                                                                <span className="bg-muted rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold">
                                                                    {product.sku}
                                                                </span>
                                                                <span
                                                                    className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${stock <= 0
                                                                        ? 'bg-rose-500/10 text-rose-600'
                                                                        : stock <= 5
                                                                            ? 'bg-amber-500/12 text-amber-700 dark:text-amber-400'
                                                                            : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                                                        }`}
                                                                >
                                                                    Stock: {stock}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                                            <span className="text-primary font-mono text-sm font-extrabold tabular-nums">
                                                                {product.price}
                                                            </span>
                                                            {inCart > 0 && (
                                                                <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 font-mono text-[10px] leading-none font-extrabold">
                                                                    ×{inCart} in bill
                                                                </span>
                                                            )}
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
                                        <div className="grid max-h-[460px] min-w-0 gap-2.5 overflow-y-auto pr-0.5 @xl/picker:grid-cols-2">
                                            {filteredServices.map((service) => (
                                                <Button
                                                    variant="outline"
                                                    key={service.slug}
                                                    type="button"
                                                    disabled={submitting}
                                                    onClick={() => addServiceToCart(service)}
                                                    className="border-slate-200/90 bg-background hover:border-primary/50 hover:bg-slate-50/80 dark:border-border dark:hover:bg-muted/30 h-auto min-h-16 w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-left whitespace-normal shadow-none transition-all"
                                                >
                                                    <div className="flex min-w-0 items-center gap-2.5">
                                                        <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                                                            <Wrench className="h-4 w-4" />
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="text-foreground truncate text-sm font-bold">{service.title}</p>
                                                            <p className="text-muted-foreground truncate text-xs">{service.subtitle}</p>
                                                        </div>
                                                    </div>
                                                    <span className="bg-primary/10 text-primary inline-flex shrink-0 items-center gap-0.5 rounded-lg px-2.5 py-1 text-xs font-bold">
                                                        <Plus className="h-3.5 w-3.5" />
                                                        Add
                                                    </span>
                                                </Button>
                                            ))}
                                        </div>
                                    ))}

                                {activeTab === 'orders' && renderBillableList(filteredOrders, 'product orders')}

                                {activeTab === 'rentals' && renderBillableList(filteredRentals, 'rent bookings')}

                                {activeTab === 'workshop' && renderBillableList(filteredWorkshop, 'job cards or workshop bookings')}
                            </CardContent>
                        </Card>

                        {/* Right: Clean Counter Bill & Checkout */}
                        <Card variant="panel" className="@container/checkout border-border overflow-hidden @5xl/pos:col-span-5">
                            {/* Matching Theme-Tinted Header Band */}
                            <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex items-center justify-between gap-2 border-b bg-gradient-to-r px-5 py-3.5">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <span className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg shadow-xs">
                                        <ShoppingCart className="h-4 w-4" />
                                    </span>
                                    <h2 className="text-foreground text-base font-extrabold tracking-tight">Counter Bill</h2>
                                    {cart.length > 0 && (
                                        <span className="bg-primary/12 text-primary rounded-full px-2 py-0.5 font-mono text-xs font-extrabold">
                                            {cart.length}
                                        </span>
                                    )}
                                </div>
                                {(cart.length > 0 || linkedSource) && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        disabled={submitting}
                                        onClick={resetBill}
                                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive h-8 rounded-lg px-2.5 text-xs font-bold"
                                    >
                                        Clear
                                    </Button>
                                )}
                            </div>

                            {linkedSource && (
                                <div className="border-primary/20 bg-primary/[0.06] flex items-center justify-between gap-2 border-b px-5 py-2.5 text-xs">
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

                            <CardContent className="p-0">
                                <form onSubmit={openBillPreview} aria-busy={submitting}>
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
                                                        className="bg-secondary/90 border-border/70 gap-0.5 rounded-lg border p-0.5"
                                                    >
                                                        <ToggleGroupItem
                                                            value="fixed"
                                                            aria-label="Discount in taka"
                                                            className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-7 rounded-md px-2.5 text-xs font-bold data-[state=on]:shadow-2xs"
                                                        >
                                                            ৳
                                                        </ToggleGroupItem>
                                                        <ToggleGroupItem
                                                            value="percentage"
                                                            aria-label="Discount in percent"
                                                            className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-7 rounded-md px-2.5 text-xs font-bold data-[state=on]:shadow-2xs"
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
                                                <div className="bg-secondary/85 border-border/70 grid grid-cols-5 gap-1 rounded-xl border p-1">
                                                    {PAYMENT_OPTIONS.map((opt) => {
                                                        const active = paymentMethod === opt.value;
                                                        return (
                                                            <button
                                                                key={opt.value}
                                                                type="button"
                                                                onClick={() => setPaymentMethod(opt.value)}
                                                                className={`h-8.5 rounded-lg text-xs font-bold transition-all ${active
                                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                                    : 'text-foreground/75 hover:bg-card hover:text-foreground'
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

                                            {/* Theme-Matched Totals Summary */}
                                            <div className="border-primary/20 from-primary/[0.08] via-primary/[0.04] to-secondary/60 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/40 space-y-1.5 rounded-xl border bg-gradient-to-br px-4 py-3 text-sm">
                                                <div className="text-muted-foreground flex justify-between text-xs font-medium">
                                                    <span>Subtotal</span>
                                                    <span className="text-foreground font-mono font-semibold">৳{subtotal.toLocaleString()}</span>
                                                </div>
                                                {discountNum > 0 && (
                                                    <div className="flex justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                        <span>Discount</span>
                                                        <span className="font-mono">-৳{discountNum.toLocaleString()}</span>
                                                    </div>
                                                )}
                                                <div className="bg-primary/15 my-1.5 h-px" />
                                                <div className="flex items-baseline justify-between text-base font-extrabold">
                                                    <span className="text-foreground">Net Payable</span>
                                                    <span className="text-primary font-mono text-lg tabular-nums">
                                                        ৳{totalAmount.toLocaleString()}
                                                    </span>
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
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                                <span>
                                                    {submitting
                                                        ? 'Processing...'
                                                        : `Preview & Complete · ৳${totalAmount.toLocaleString()}`}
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
                <Card variant="panel" className="border-border overflow-hidden">
                    <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex flex-col gap-3 border-b bg-gradient-to-r px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5">
                            <span className="bg-primary/12 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
                                <Receipt className="h-4 w-4" />
                            </span>
                            <h2 className="text-foreground text-base font-extrabold tracking-tight">
                                Recent Invoices ({filteredInvoices.length})
                            </h2>
                        </div>
                        <div className="relative w-full sm:w-72">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                value={invoiceSearch}
                                onChange={(e) => setInvoiceSearch(e.target.value)}
                                placeholder="Search invoice, ref, customer..."
                                className="bg-card border-border/90 h-9 rounded-xl pl-9 text-sm shadow-2xs"
                            />
                        </div>
                    </div>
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

            {/* Compact Pre-Bill Preview & Confirm Modal */}
            <Dialog open={previewOpen} onOpenChange={(open) => !submitting && setPreviewOpen(open)}>
                <DialogContent
                    closeDisabled={submitting}
                    className="border-border bg-card max-h-[90dvh] w-[calc(100vw-1.5rem)] gap-0 overflow-hidden rounded-2xl p-0 shadow-xl sm:max-w-lg sm:rounded-2xl"
                >
                    {/* Compact Header Band */}
                    <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex items-center justify-between gap-2 border-b bg-gradient-to-r px-4 py-3 pr-11">
                        <div className="flex min-w-0 items-center gap-2">
                            <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-lg">
                                <Receipt className="h-3.5 w-3.5" />
                            </span>
                            <div className="min-w-0">
                                <DialogTitle className="text-foreground text-sm font-extrabold tracking-tight">Bill Preview</DialogTitle>
                                <DialogDescription className="sr-only">
                                    Review customer, items, totals, and payment details before completing this sale.
                                </DialogDescription>
                            </div>
                        </div>
                        <Badge
                            variant={
                                previewPaymentStatus === 'paid' ? 'soft' : previewPaymentStatus === 'partial' ? 'secondary' : 'destructive'
                            }
                            className="rounded-md px-2 py-0.5 text-[11px] font-bold uppercase"
                        >
                            {previewPaymentStatus === 'paid'
                                ? 'Paid in Full'
                                : previewPaymentStatus === 'partial'
                                    ? 'Partial'
                                    : 'Full Due'}
                        </Badge>
                    </div>

                    {/* Compact Scrollable Body */}
                    <div className="max-h-[65dvh] space-y-2.5 overflow-y-auto px-4 py-3 text-xs">
                        {zeroPriceCount > 0 && (
                            <div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-amber-800 dark:text-amber-300">
                                <AlertTriangle className="h-4 w-4 shrink-0" />
                                <span className="font-semibold">
                                    {zeroPriceCount} {zeroPriceCount === 1 ? 'item has' : 'items have'} ৳0 price — please verify before confirming.
                                </span>
                            </div>
                        )}

                        {/* Customer & Payment Meta */}
                        <div className="border-border bg-secondary/40 grid gap-2 rounded-xl border px-3 py-2.5 sm:grid-cols-2">
                            <div className="min-w-0 space-y-0.5">
                                <p className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase">Customer</p>
                                <p className="text-foreground truncate text-sm font-bold">{customerName.trim() || 'Walk-in Customer'}</p>
                                {customerPhone.trim() && <p className="text-muted-foreground font-mono">{customerPhone.trim()}</p>}
                                {trimmedEmail ? (
                                    <p className="flex items-center gap-1 truncate text-emerald-700 dark:text-emerald-400">
                                        <Mail className="h-3 w-3 shrink-0" />
                                        <span className="truncate">{trimmedEmail}</span>
                                        {sendEmail && <span className="shrink-0 font-bold">(Email ON)</span>}
                                    </p>
                                ) : (
                                    <p className="text-muted-foreground">No email receipt</p>
                                )}
                            </div>
                            <div className="min-w-0 space-y-0.5 sm:text-right">
                                <p className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase">Billing Info</p>
                                <p className="text-foreground font-semibold">
                                    Method: <span className="uppercase">{paymentMethod}</span>
                                </p>
                                {linkedSource ? (
                                    <p className="text-primary font-mono font-bold">
                                        {sourceBadgeMeta(linkedSource.sourceType).label}: {linkedSource.referenceCode}
                                    </p>
                                ) : (
                                    <p className="text-muted-foreground">Walk-in Counter Sale</p>
                                )}
                                {notes.trim() && <p className="text-muted-foreground truncate">Note: {notes.trim()}</p>}
                            </div>
                        </div>

                        {/* Compact Itemized Breakdown */}
                        <div className="border-border overflow-hidden rounded-xl border">
                            <div className="bg-secondary/60 text-muted-foreground grid grid-cols-[1fr_auto_auto_auto] gap-2 border-b px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase">
                                <span>Item</span>
                                <span className="text-center">Qty</span>
                                <span className="text-right">Rate</span>
                                <span className="text-right">Total</span>
                            </div>
                            <div className="divide-border/70 divide-y">
                                {cart.map((item) => (
                                    <div
                                        key={item.key}
                                        className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-2 px-3 py-2"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-foreground truncate font-semibold">{item.itemName}</p>
                                            {item.productId && !item.deductStock && (
                                                <span className="text-[10px] text-sky-700 dark:text-sky-400">Linked · stock deducted</span>
                                            )}
                                        </div>
                                        <span className="text-muted-foreground w-7 text-center font-mono">{item.quantity}</span>
                                        <span
                                            className={`w-16 text-right font-mono ${item.unitPrice === 0 ? 'font-bold text-amber-600' : 'text-muted-foreground'
                                                }`}
                                        >
                                            ৳{item.unitPrice.toLocaleString()}
                                        </span>
                                        <span className="text-foreground w-18 text-right font-mono font-bold">
                                            ৳{(item.unitPrice * item.quantity).toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Compact Totals */}
                        <div className="border-primary/20 from-primary/[0.07] via-primary/[0.03] to-secondary/50 space-y-1 rounded-xl border bg-gradient-to-br px-3.5 py-2.5">
                            <div className="text-muted-foreground flex justify-between">
                                <span>Subtotal</span>
                                <span className="text-foreground font-mono font-semibold">৳{subtotal.toLocaleString()}</span>
                            </div>
                            {discountNum > 0 && (
                                <div className="flex justify-between font-semibold text-emerald-600 dark:text-emerald-400">
                                    <span>
                                        Discount
                                        {discountType === 'percentage' ? ` (${discountResult.value.toLocaleString()}%)` : ''}
                                    </span>
                                    <span className="font-mono">-৳{discountNum.toLocaleString()}</span>
                                </div>
                            )}
                            <div className="bg-primary/15 my-1 h-px" />
                            <div className="flex items-baseline justify-between text-sm font-extrabold">
                                <span className="text-foreground">Net Payable</span>
                                <span className="text-primary font-mono text-base tabular-nums">৳{totalAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400">
                                <span>Paid ({paymentMethod.toUpperCase()})</span>
                                <span className="font-mono">৳{effectivePaid.toLocaleString()}</span>
                            </div>
                            {liveDue > 0 && (
                                <div className="text-destructive flex justify-between font-bold">
                                    <span>Balance Due</span>
                                    <span className="font-mono">৳{liveDue.toLocaleString()}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Compact Footer Actions */}
                    <div className="border-border bg-secondary/35 flex items-center justify-end gap-2 border-t px-4 py-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={submitting}
                            onClick={() => setPreviewOpen(false)}
                            className="h-9 rounded-xl px-3.5 text-xs font-bold"
                        >
                            Edit Bill
                        </Button>
                        <Button
                            type="button"
                            disabled={submitting}
                            onClick={confirmCompleteSale}
                            className="h-9 gap-1.5 rounded-xl px-4 text-xs font-extrabold"
                        >
                            {submitting ? (
                                <Spinner className="motion-reduce:animate-none" />
                            ) : trimmedEmail && sendEmail ? (
                                <Send className="h-3.5 w-3.5" />
                            ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            <span>
                                {submitting
                                    ? 'Processing...'
                                    : trimmedEmail && sendEmail
                                        ? `Confirm & Email · ৳${totalAmount.toLocaleString()}`
                                        : `Confirm Sale · ৳${totalAmount.toLocaleString()}`}
                            </span>
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Printable Receipt Modal */}
            <PosReceiptModal
                invoice={receiptInvoice}
                onClose={() => setReceiptInvoice(null)}
                onEmail={(inv) => {
                    if (inv.id) {
                        const found = recentInvoices.find((r) => r.id === inv.id) ?? (inv as PosInvoiceRecord);
                        setEmailDialogInvoice(found);
                        setEmailDialogAddress(found.customerEmail ?? '');
                    }
                }}
            />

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
