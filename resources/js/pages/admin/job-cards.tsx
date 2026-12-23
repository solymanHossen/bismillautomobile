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
import { Head, router, usePage } from '@inertiajs/react';
import { CheckCircle2, Mail, MailCheck, MessageCircle, Pencil, Plus, Printer, Receipt, Search, Trash2, Wrench } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

interface JobCardItemRecord {
    id: number;
    productId: number | null;
    itemName: string;
    quantity: number;
    unitCost: number;
    unitPrice: number;
    lineTotal: number;
}

interface JobCardRecord {
    id: number;
    jobCode: string;
    bookingId: number | null;
    vehicleNumber: string;
    vehicleModel: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    assignedMechanicId: number | null;
    mechanicName: string;
    stage: 'inspection' | 'working' | 'painting' | 'ready' | 'delivered' | 'cancelled';
    serviceCharge: number;
    partsTotal: number;
    discount: number;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;
    paymentStatus: 'unpaid' | 'partial' | 'paid';
    estimatedDelivery: string;
    notes: string;
    items: JobCardItemRecord[];
    createdAt: string;
}

interface MechanicOption {
    id: number;
    name: string;
}

interface PendingBookingOption {
    id: number;
    reference_code: string;
    full_name: string;
    phone: string;
    email?: string;
    service_or_vehicle: string;
    vehicle_model_or_pickup: string | null;
}

interface AdminJobCardsProps {
    jobCards: JobCardRecord[];
    linkedInvoices?: Record<number, LinkedPosInvoice>;
    stats?: {
        totalAmount: number;
        paidAmount: number;
        dueAmount: number;
    };
    mechanics: MechanicOption[];
    products: AutoProduct[];
    pendingBookings: PendingBookingOption[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Workshop Job Cards', href: '/admin/job-cards' },
];

function toWhatsappUrl(phone: string, text: string): string {
    const digits = phone.replace(/[^0-9]/g, '');
    const normalized = digits.startsWith('880') ? digits : digits.startsWith('0') ? `88${digits}` : digits;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

function buildQuickBillSource(jc: JobCardRecord): QuickPosBillSource {
    const items: QuickPosLineItem[] = [];

    if (jc.serviceCharge > 0 || jc.items.length === 0) {
        items.push({
            productId: null,
            itemType: 'service',
            itemName: `Workshop Service — ${jc.vehicleModel} (${jc.vehicleNumber})`,
            sku: jc.jobCode,
            unitPrice: jc.serviceCharge,
            quantity: 1,
            deductStock: false,
        });
    }

    for (const part of jc.items) {
        items.push({
            productId: part.productId,
            itemType: 'product',
            itemName: part.itemName,
            sku: jc.jobCode,
            unitPrice: part.unitPrice,
            quantity: part.quantity,
            deductStock: false,
        });
    }

    return {
        sourceType: 'job_card',
        sourceId: jc.id,
        referenceCode: jc.jobCode,
        sourceLabel: 'Job Card',
        subtitle: `${jc.vehicleModel} (${jc.vehicleNumber})`,
        customerName: jc.customerName,
        customerPhone: jc.customerPhone,
        customerEmail: jc.customerEmail ?? '',
        discount: jc.discount,
        alreadyPaid: jc.paymentStatus === 'paid',
        items,
    };
}

export default function AdminJobCards({
    jobCards,
    linkedInvoices = {},
    stats,
    mechanics,
    products,
    pendingBookings,
}: AdminJobCardsProps) {
    const pageProps = usePage<SharedData & { flash?: { posInvoice?: LinkedPosInvoice } }>().props;
    const { auth } = pageProps;
    const currentUserId = auth?.user?.id;
    const canUsePos = auth?.user?.role === 'super-admin' || Boolean(auth?.permissions?.manage_pos_accounts);
    const [search, setSearch] = useState('');
    const [stageFilter, setStageFilter] = useState<'all' | JobCardRecord['stage']>('all');
    const [onlyMine, setOnlyMine] = useState(false);

    // Quick POS Bill, Printable Receipt & Email Invoice modals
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

    // Create Job Card dialog
    const [createOpen, setCreateOpen] = useState(false);
    const [bookingId, setBookingId] = useState('');
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [sendEmail, setSendEmail] = useState(true);
    const [mechanicId, setMechanicId] = useState('');
    const [serviceCharge, setServiceCharge] = useState('');
    const [discount, setDiscount] = useState('');
    const [paidAmount, setPaidAmount] = useState('');
    const [estimatedDelivery, setEstimatedDelivery] = useState('');
    const [notes, setNotes] = useState('');
    const [selectedParts, setSelectedParts] = useState<{ productId: number; itemName: string; unitPrice: number; quantity: number }[]>([]);
    const [partPickerId, setPartPickerId] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Edit Job Card & Parts dialog
    const [editTarget, setEditTarget] = useState<JobCardRecord | null>(null);
    const [editVehicleNumber, setEditVehicleNumber] = useState('');
    const [editVehicleModel, setEditVehicleModel] = useState('');
    const [editCustomerName, setEditCustomerName] = useState('');
    const [editCustomerPhone, setEditCustomerPhone] = useState('');
    const [editCustomerEmail, setEditCustomerEmail] = useState('');
    const [editMechanicId, setEditMechanicId] = useState('');
    const [editServiceCharge, setEditServiceCharge] = useState('');
    const [editDiscount, setEditDiscount] = useState('');
    const [editPaidAmount, setEditPaidAmount] = useState('');
    const [editEstimatedDelivery, setEditEstimatedDelivery] = useState('');
    const [editNotes, setEditNotes] = useState('');
    const [editExistingItems, setEditExistingItems] = useState<JobCardItemRecord[]>([]);
    const [editRemovedIds, setEditRemovedIds] = useState<number[]>([]);
    const [editAddedParts, setEditAddedParts] = useState<{ productId: number; itemName: string; unitPrice: number; quantity: number }[]>([]);
    const [editPartPickerId, setEditPartPickerId] = useState('');
    const [updating, setUpdating] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState<JobCardRecord | null>(null);

    const computedStats = useMemo(() => {
        if (stats) return stats;
        const active = jobCards.filter((jc) => jc.stage !== 'cancelled');
        return {
            totalAmount: active.reduce((sum, jc) => sum + jc.totalAmount, 0),
            paidAmount: active.reduce((sum, jc) => sum + jc.paidAmount, 0),
            dueAmount: active.reduce((sum, jc) => sum + jc.dueAmount, 0),
        };
    }, [jobCards, stats]);

    const searchedCards = useMemo(() => {
        const q = search.trim().toLowerCase();
        return jobCards.filter((jc) => {
            if (!q) return true;
            const linkedCode = linkedInvoices[jc.id]?.invoiceCode ?? '';
            return (
                jc.jobCode.toLowerCase().includes(q) ||
                linkedCode.toLowerCase().includes(q) ||
                jc.vehicleNumber.toLowerCase().includes(q) ||
                jc.vehicleModel.toLowerCase().includes(q) ||
                jc.customerName.toLowerCase().includes(q) ||
                jc.customerPhone.toLowerCase().includes(q) ||
                (jc.customerEmail ?? '').toLowerCase().includes(q)
            );
        });
    }, [jobCards, linkedInvoices, search]);

    const myAssignedCount = searchedCards.filter((jc) => jc.assignedMechanicId === currentUserId).length;
    const scopedCards = searchedCards.filter((jc) => !onlyMine || !currentUserId || jc.assignedMechanicId === currentUserId);
    const stageCounts = countItemsBy(scopedCards, (jc) => jc.stage);
    const filteredCards = scopedCards.filter((jc) => stageFilter === 'all' || jc.stage === stageFilter);

    const addPartToJob = () => {
        const found = products.find((p) => String(p.id) === partPickerId);
        if (!found?.id) return;
        if ((found.stockQty ?? 0) <= 0) {
            toast.error(`${found.name} is out of stock.`);
            return;
        }
        setSelectedParts((prev) => {
            const existing = prev.find((i) => i.productId === found.id);
            if (existing) {
                return prev.map((i) => (i.productId === found.id ? { ...i, quantity: i.quantity + 1 } : i));
            }
            return [
                ...prev,
                {
                    productId: found.id!,
                    itemName: found.name,
                    unitPrice: found.priceNumeric ?? 0,
                    quantity: 1,
                },
            ];
        });
        setPartPickerId('');
    };

    const addPartToEdit = () => {
        const found = products.find((p) => String(p.id) === editPartPickerId);
        if (!found?.id) return;
        if ((found.stockQty ?? 0) <= 0) {
            toast.error(`${found.name} is out of stock.`);
            return;
        }
        setEditAddedParts((prev) => {
            const existing = prev.find((i) => i.productId === found.id);
            if (existing) {
                return prev.map((i) => (i.productId === found.id ? { ...i, quantity: i.quantity + 1 } : i));
            }
            return [
                ...prev,
                {
                    productId: found.id!,
                    itemName: found.name,
                    unitPrice: found.priceNumeric ?? 0,
                    quantity: 1,
                },
            ];
        });
        setEditPartPickerId('');
    };

    const openEditDialog = (jc: JobCardRecord) => {
        setEditTarget(jc);
        setEditVehicleNumber(jc.vehicleNumber);
        setEditVehicleModel(jc.vehicleModel);
        setEditCustomerName(jc.customerName);
        setEditCustomerPhone(jc.customerPhone);
        setEditCustomerEmail(jc.customerEmail ?? '');
        setEditMechanicId(jc.assignedMechanicId ? String(jc.assignedMechanicId) : '');
        setEditServiceCharge(jc.serviceCharge > 0 ? String(jc.serviceCharge) : '');
        setEditDiscount(jc.discount > 0 ? String(jc.discount) : '');
        setEditPaidAmount(jc.paidAmount > 0 ? String(jc.paidAmount) : '');
        setEditEstimatedDelivery(jc.estimatedDelivery ?? '');
        setEditNotes(jc.notes ?? '');
        setEditExistingItems(jc.items);
        setEditRemovedIds([]);
        setEditAddedParts([]);
        setEditPartPickerId('');
    };

    const submitJobCard = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/admin/job-cards',
            {
                booking_id: bookingId ? Number(bookingId) : null,
                vehicle_number: vehicleNumber,
                vehicle_model: vehicleModel,
                customer_name: customerName,
                customer_phone: customerPhone,
                customer_email: customerEmail.trim() || null,
                send_email: Boolean(customerEmail.trim()) && sendEmail,
                assigned_mechanic_id: mechanicId ? Number(mechanicId) : null,
                service_charge: Number(serviceCharge || 0),
                discount: Number(discount || 0),
                paid_amount: Number(paidAmount || 0),
                estimated_delivery: estimatedDelivery || null,
                notes: notes || null,
                items: selectedParts.map((p) => ({
                    product_id: p.productId,
                    item_name: p.itemName,
                    unit_price: p.unitPrice,
                    quantity: p.quantity,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCreateOpen(false);
                    setBookingId('');
                    setVehicleNumber('');
                    setVehicleModel('');
                    setCustomerName('');
                    setCustomerPhone('');
                    setCustomerEmail('');
                    setSendEmail(true);
                    setMechanicId('');
                    setServiceCharge('');
                    setDiscount('');
                    setPaidAmount('');
                    setEstimatedDelivery('');
                    setNotes('');
                    setSelectedParts([]);
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const submitEditJobCard = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editTarget) return;
        setUpdating(true);
        router.put(
            `/admin/job-cards/${editTarget.id}`,
            {
                vehicle_number: editVehicleNumber,
                vehicle_model: editVehicleModel,
                customer_name: editCustomerName,
                customer_phone: editCustomerPhone,
                customer_email: editCustomerEmail.trim() || null,
                assigned_mechanic_id: editMechanicId ? Number(editMechanicId) : null,
                service_charge: Number(editServiceCharge || 0),
                discount: Number(editDiscount || 0),
                paid_amount: Number(editPaidAmount || 0),
                estimated_delivery: editEstimatedDelivery || null,
                notes: editNotes || null,
                remove_item_ids: editRemovedIds,
                add_items: editAddedParts.map((p) => ({
                    product_id: p.productId,
                    item_name: p.itemName,
                    unit_price: p.unitPrice,
                    quantity: p.quantity,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => setEditTarget(null),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setUpdating(false),
            },
        );
    };

    const editPreviewPartsTotal =
        editExistingItems.reduce((sum, i) => sum + i.lineTotal, 0) +
        editAddedParts.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const editPreviewNet = Math.max(0, Number(editServiceCharge || 0) + editPreviewPartsTotal - Number(editDiscount || 0));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Workshop Job Cards" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <Wrench className="text-primary h-5 w-5" />
                            <DashboardPageTitle>Workshop Job Cards ({jobCards.length})</DashboardPageTitle>
                            <Badge
                                variant="secondary"
                                className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                            >
                                Paid ৳{computedStats.paidAmount.toLocaleString()} • Due ৳{computedStats.dueAmount.toLocaleString()}
                            </Badge>
                        </div>
                        <DashboardPageDescription>
                            Assign mechanics, auto-deduct spare parts from stock, track repair stages, bill via POS, and issue printable receipts.
                        </DashboardPageDescription>
                    </div>

                    <Button size="comfortable" onClick={() => setCreateOpen(true)} className="gap-1.5 self-start sm:self-center">
                        <Plus className="h-4 w-4" />
                        <span>New Job Card</span>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        <DataListToolbar>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="relative w-full sm:max-w-xs">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        density="comfortable"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search plate, job code, invoice, customer..."
                                        className="pl-9"
                                    />
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {currentUserId && (
                                        <CountFilterButton
                                            size="comfortable"
                                            active={onlyMine}
                                            count={myAssignedCount}
                                            onClick={() => setOnlyMine((prev) => !prev)}
                                        >
                                            My Assigned
                                        </CountFilterButton>
                                    )}
                                    {(['all', 'inspection', 'working', 'painting', 'ready', 'delivered', 'cancelled'] as const).map((st) => (
                                        <CountFilterButton
                                            key={st}
                                            size="comfortable"
                                            active={stageFilter === st}
                                            count={stageCounts[st] ?? 0}
                                            onClick={() => setStageFilter(st)}
                                            className="capitalize"
                                        >
                                            {st}
                                        </CountFilterButton>
                                    ))}
                                </div>
                            </div>
                        </DataListToolbar>

                        {filteredCards.length === 0 ? (
                            <DataListEmpty>
                                No job cards found. Click <strong>New Job Card</strong> to open one.
                            </DataListEmpty>
                        ) : (
                            <DataList>
                                {filteredCards.map((jc) => {
                                    const linkedInvoice = linkedInvoices[jc.id] ?? null;
                                    const readyForCheckout = (jc.stage === 'ready' || jc.stage === 'delivered') && jc.paymentStatus !== 'paid';

                                    return (
                                        <DataListRow key={jc.id} className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-primary font-mono text-sm font-bold">{jc.jobCode}</span>
                                                    <Badge
                                                        variant="outline"
                                                        className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                                                    >
                                                        {jc.vehicleNumber}
                                                    </Badge>
                                                    <span className="text-foreground font-bold">{jc.vehicleModel}</span>
                                                    <Badge
                                                        variant={
                                                            jc.paymentStatus === 'paid'
                                                                ? 'soft'
                                                                : jc.paymentStatus === 'partial'
                                                                  ? 'secondary'
                                                                  : 'destructive'
                                                        }
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                    >
                                                        {jc.paymentStatus}
                                                    </Badge>
                                                    {linkedInvoice && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setReceiptInvoice(linkedInvoice)}
                                                            className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-xs font-bold transition-colors"
                                                            title="Click to open printable receipt"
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
                                                <p className="text-muted-foreground text-sm">
                                                    Owner: <strong className="text-foreground">{jc.customerName}</strong> ({jc.customerPhone})
                                                    {jc.customerEmail && (
                                                        <>
                                                            {' '}
                                                            •{' '}
                                                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                                                <Mail className="h-3.5 w-3.5" />
                                                                {jc.customerEmail}
                                                            </span>
                                                        </>
                                                    )}{' '}
                                                    • Mechanic: <strong className="text-foreground">{jc.mechanicName}</strong> • Parts:{' '}
                                                    {jc.items.length}
                                                </p>
                                                <p className="text-muted-foreground text-sm">
                                                    Service: ৳{jc.serviceCharge.toLocaleString()} + Parts: ৳{jc.partsTotal.toLocaleString()}
                                                    {jc.discount > 0 ? ` − Discount: ৳${jc.discount.toLocaleString()}` : ''} = Total:{' '}
                                                    <strong className="text-primary">৳{jc.totalAmount.toLocaleString()}</strong> (Paid: ৳
                                                    {jc.paidAmount.toLocaleString()}
                                                    {jc.dueAmount > 0 ? `, Due: ৳${jc.dueAmount.toLocaleString()}` : ''})
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                                                <Select
                                                    value={jc.stage}
                                                    onValueChange={(val) =>
                                                        router.put(`/admin/job-cards/${jc.id}`, { stage: val }, { preserveScroll: true })
                                                    }
                                                >
                                                    <SelectTrigger density="comfortable" className="w-[125px] capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                        <SelectItem value="inspection">Inspection</SelectItem>
                                                        <SelectItem value="working">Working</SelectItem>
                                                        <SelectItem value="painting">Painting</SelectItem>
                                                        <SelectItem value="ready">Ready</SelectItem>
                                                        <SelectItem value="delivered">Delivered</SelectItem>
                                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                {jc.stage !== 'cancelled' && (
                                                    <Button
                                                        type="button"
                                                        size="comfortable"
                                                        variant="outline"
                                                        onClick={() => openEditDialog(jc)}
                                                        className="gap-1.5"
                                                        title="Edit labor charge, parts, mechanic, or customer details"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Edit
                                                    </Button>
                                                )}

                                                {canUsePos && jc.stage !== 'cancelled' && !linkedInvoice && (
                                                    <Button
                                                        type="button"
                                                        size="comfortable"
                                                        variant={readyForCheckout ? 'default' : 'secondary'}
                                                        onClick={() => setBillSource(buildQuickBillSource(jc))}
                                                        className="gap-1.5 font-bold"
                                                        title="Open instant POS billing, payment & printable receipt"
                                                    >
                                                        <Receipt className={readyForCheckout ? 'h-3.5 w-3.5' : 'text-primary h-3.5 w-3.5'} />
                                                        {jc.paymentStatus === 'paid' ? 'Generate Receipt' : 'Bill & Receipt'}
                                                    </Button>
                                                )}

                                                {canUsePos && linkedInvoice && (
                                                    <>
                                                        {linkedInvoice.dueAmount > 0 && jc.stage !== 'cancelled' && (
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
                                                                Collect ৳{linkedInvoice.dueAmount.toLocaleString()}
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
                                                            Receipt
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="comfortable"
                                                            variant="outline"
                                                            onClick={() => setEmailInvoice(linkedInvoice)}
                                                            className="gap-1.5"
                                                            title="Email or resend official billing receipt"
                                                        >
                                                            <Mail className="h-3.5 w-3.5" />
                                                            {linkedInvoice.emailSentAt ? 'Resend' : 'Email'}
                                                        </Button>
                                                    </>
                                                )}

                                                {!canUsePos && jc.dueAmount > 0 && jc.stage !== 'cancelled' && (
                                                    <Button
                                                        type="button"
                                                        size="comfortable"
                                                        variant="outline"
                                                        onClick={() =>
                                                            router.put(
                                                                `/admin/job-cards/${jc.id}`,
                                                                { paid_amount: jc.totalAmount },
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
                                                    size="icon-lg"
                                                    variant="outline"
                                                    asChild
                                                    className="text-emerald-700 dark:text-emerald-400"
                                                    title="Send WhatsApp status update"
                                                >
                                                    <a
                                                        href={toWhatsappUrl(
                                                            jc.customerPhone,
                                                            `Assalamu Alaikum ${jc.customerName}, your vehicle ${jc.vehicleNumber} (${jc.jobCode}) at Bismillah Automobile is currently "${jc.stage.toUpperCase()}". Total Bill: ৳${jc.totalAmount.toLocaleString()}.`,
                                                        )}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        <MessageCircle className="h-4 w-4" />
                                                    </a>
                                                </Button>

                                                <Button aria-label="Delete item" variant="destructive" size="icon-lg" onClick={() => setDeleteTarget(jc)}>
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

            {/* Quick POS Bill Modal */}
            <QuickPosBillModal source={billSource} onClose={() => setBillSource(null)} />

            {/* Official Printable Receipt Modal */}
            <PosReceiptModal
                invoice={receiptInvoice}
                onClose={() => setReceiptInvoice(null)}
                onEmail={
                    canUsePos
                        ? (inv) => {
                              if (inv.id) {
                                  setEmailInvoice(inv as LinkedPosInvoice);
                              }
                          }
                        : undefined
                }
            />

            {/* Email / Resend Official Invoice Modal */}
            <PosInvoiceEmailModal invoice={emailInvoice} onClose={() => setEmailInvoice(null)} />

            {/* New Job Card Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">New Workshop Job Card</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Open a repair card, assign a mechanic, and attach spare parts from stock.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitJobCard} className="space-y-4">
                        {pendingBookings.length > 0 && (
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Convert from Booking (Optional)</Label>
                                <Select
                                    value={bookingId}
                                    onValueChange={(val) => {
                                        setBookingId(val);
                                        const found = pendingBookings.find((b) => String(b.id) === val);
                                        if (found) {
                                            setCustomerName(found.full_name);
                                            setCustomerPhone(found.phone);
                                            setCustomerEmail(found.email ?? '');
                                            setVehicleModel(found.vehicle_model_or_pickup ?? found.service_or_vehicle);
                                        }
                                    }}
                                >
                                    <SelectTrigger density="comfortable">
                                        <SelectValue placeholder="Optional: pick a workshop booking" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        {pendingBookings.map((b) => (
                                            <SelectItem key={b.id} value={String(b.id)}>
                                                {b.reference_code} — {b.full_name} ({b.service_or_vehicle})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Vehicle Number Plate</Label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={vehicleNumber}
                                    onChange={(e) => setVehicleNumber(e.target.value)}
                                    placeholder="Dhaka Metro-Ga-11-2233"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Vehicle Model</Label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={vehicleModel}
                                    onChange={(e) => setVehicleModel(e.target.value)}
                                    placeholder="Toyota Premio 2018"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Customer Name</Label>
                                <Input density="comfortable" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Phone</Label>
                                <Input density="comfortable" required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Assign Mechanic</Label>
                                <Select value={mechanicId} onValueChange={setMechanicId}>
                                    <SelectTrigger density="comfortable">
                                        <SelectValue placeholder="Select staff" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        {mechanics.map((m) => (
                                            <SelectItem key={m.id} value={String(m.id)}>
                                                {m.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="border-border/70 bg-muted/25 space-y-2 rounded-xl border p-3">
                            <Label htmlFor="job-card-customer-email" className="flex items-center gap-1.5 text-sm leading-6 font-semibold">
                                <Mail className="text-primary h-3.5 w-3.5" />
                                Customer Email (Optional — Confirmation &amp; Billing Updates)
                            </Label>
                            <Input
                                id="job-card-customer-email"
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
                                    Email job card confirmation &amp; billing summary automatically
                                </span>
                            </label>
                        </div>

                        {/* Parts Used (Auto Stock Deduct) */}
                        <div className="border-border bg-muted/20 space-y-2 rounded-xl border p-3">
                            <Label className="text-sm leading-6 font-semibold">Parts Used (Auto-deducts from Stock)</Label>
                            <div className="flex gap-2">
                                <Select value={partPickerId} onValueChange={setPartPickerId}>
                                    <SelectTrigger density="comfortable" className="flex-1">
                                        <SelectValue placeholder="Select spare part or fluid..." />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        {products.map((p) => (
                                            <SelectItem key={p.slug} value={String(p.id)}>
                                                {p.name} ({p.price} • Stock: {p.stockQty ?? 0})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button type="button" size="comfortable" variant="secondary" onClick={addPartToJob}>
                                    Add Part
                                </Button>
                            </div>
                            {selectedParts.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                    {selectedParts.map((part) => (
                                        <div
                                            key={part.productId}
                                            className="bg-background flex items-center justify-between rounded-lg px-3 py-1.5 text-sm"
                                        >
                                            <span>
                                                {part.itemName} × {part.quantity}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-primary font-mono font-bold">
                                                    ৳{(part.unitPrice * part.quantity).toLocaleString()}
                                                </span>
                                                <Button
                                                    size="comfortable"
                                                    variant="link"
                                                    type="button"
                                                    onClick={() => setSelectedParts((prev) => prev.filter((i) => i.productId !== part.productId))}
                                                    className="text-destructive hover:underline"
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Service / Labor (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={serviceCharge}
                                    placeholder="0"
                                    onChange={(e) => setServiceCharge(e.target.value.replace(/^0+(?=\d)/, ''))}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Discount (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={discount}
                                    placeholder="0"
                                    onChange={(e) => setDiscount(e.target.value.replace(/^0+(?=\d)/, ''))}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Advance Paid (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={paidAmount}
                                    placeholder="0"
                                    onChange={(e) => setPaidAmount(e.target.value.replace(/^0+(?=\d)/, ''))}
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Est. Delivery</Label>
                                <Input
                                    density="comfortable"
                                    value={estimatedDelivery}
                                    onChange={(e) => setEstimatedDelivery(e.target.value)}
                                    placeholder="e.g. Tomorrow 5 PM"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Notes</Label>
                                <Input density="comfortable" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Work details" />
                            </div>
                        </div>

                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting}>
                                {submitting ? 'Creating...' : 'Create Job Card'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Job Card & Add/Remove Spare Parts Dialog */}
            <Dialog open={Boolean(editTarget)} onOpenChange={(open) => !open && !updating && setEditTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-1.5 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            Edit Job Card — {editTarget?.jobCode}
                        </DialogTitle>
                        <DialogDescription className="text-sm leading-6">
                            Update vehicle, labor charges, parts used (auto stock sync), and customer email.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitEditJobCard} className="space-y-3.5">
                        {editTarget && linkedInvoices[editTarget.id] && (
                            <div className="border-primary/20 bg-primary/[0.06] text-foreground flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs">
                                <span>
                                    Linked POS Invoice:{' '}
                                    <strong className="text-primary font-mono">{linkedInvoices[editTarget.id].invoiceCode}</strong>
                                </span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    className="h-7 gap-1 rounded-lg px-2.5 text-xs font-bold"
                                    onClick={() => {
                                        const inv = linkedInvoices[editTarget.id];
                                        setEditTarget(null);
                                        setReceiptInvoice(inv);
                                    }}
                                >
                                    <Printer className="h-3 w-3" />
                                    View Receipt
                                </Button>
                            </div>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Vehicle Number Plate</Label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={editVehicleNumber}
                                    onChange={(e) => setEditVehicleNumber(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Vehicle Model</Label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={editVehicleModel}
                                    onChange={(e) => setEditVehicleModel(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Customer Name</Label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={editCustomerName}
                                    onChange={(e) => setEditCustomerName(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Phone</Label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={editCustomerPhone}
                                    onChange={(e) => setEditCustomerPhone(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Mechanic</Label>
                                <Select value={editMechanicId} onValueChange={setEditMechanicId}>
                                    <SelectTrigger density="comfortable">
                                        <SelectValue placeholder="Select staff" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        {mechanics.map((m) => (
                                            <SelectItem key={m.id} value={String(m.id)}>
                                                {m.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Customer Email (Receipts &amp; Stage Updates)</Label>
                            <Input
                                density="comfortable"
                                type="email"
                                value={editCustomerEmail}
                                onChange={(e) => setEditCustomerEmail(e.target.value)}
                                placeholder="customer@example.com"
                            />
                        </div>

                        {/* Manage Parts on Existing Job Card */}
                        <div className="border-border bg-muted/20 space-y-2 rounded-xl border p-3">
                            <Label className="text-xs font-semibold">Spare Parts Used (Auto Stock Sync)</Label>
                            <div className="flex gap-2">
                                <Select value={editPartPickerId} onValueChange={setEditPartPickerId}>
                                    <SelectTrigger density="comfortable" className="flex-1">
                                        <SelectValue placeholder="Add spare part or fluid..." />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        {products.map((p) => (
                                            <SelectItem key={p.slug} value={String(p.id)}>
                                                {p.name} ({p.price} • Stock: {p.stockQty ?? 0})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button type="button" size="comfortable" variant="secondary" onClick={addPartToEdit}>
                                    Add Part
                                </Button>
                            </div>
                            {(editExistingItems.length > 0 || editAddedParts.length > 0) && (
                                <div className="space-y-1.5 pt-1">
                                    {editExistingItems.map((item) => (
                                        <div
                                            key={`ex-${item.id}`}
                                            className="bg-background flex items-center justify-between rounded-lg px-3 py-1.5 text-xs"
                                        >
                                            <span className="font-medium">
                                                {item.itemName} × {item.quantity}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-primary font-mono font-bold">৳{item.lineTotal.toLocaleString()}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditExistingItems((prev) => prev.filter((i) => i.id !== item.id));
                                                        setEditRemovedIds((prev) => [...prev, item.id]);
                                                    }}
                                                    className="text-destructive font-semibold hover:underline"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {editAddedParts.map((part) => (
                                        <div
                                            key={`new-${part.productId}`}
                                            className="border-primary/25 bg-primary/[0.04] flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs"
                                        >
                                            <span className="font-medium">
                                                {part.itemName} × {part.quantity}{' '}
                                                <span className="text-primary font-bold">(New)</span>
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-primary font-mono font-bold">
                                                    ৳{(part.unitPrice * part.quantity).toLocaleString()}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditAddedParts((prev) => prev.filter((i) => i.productId !== part.productId))}
                                                    className="text-destructive font-semibold hover:underline"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Service / Labor (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={editServiceCharge}
                                    placeholder="0"
                                    onChange={(e) => setEditServiceCharge(e.target.value.replace(/^0+(?=\d)/, ''))}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Discount (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={editDiscount}
                                    placeholder="0"
                                    onChange={(e) => setEditDiscount(e.target.value.replace(/^0+(?=\d)/, ''))}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Paid Amount (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={editPaidAmount}
                                    placeholder="0"
                                    onChange={(e) => setEditPaidAmount(e.target.value.replace(/^0+(?=\d)/, ''))}
                                />
                            </div>
                        </div>

                        <div className="border-primary/20 bg-primary/[0.05] flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold">
                            <span className="text-muted-foreground">Updated Net Total</span>
                            <span className="text-primary font-mono text-sm">৳{editPreviewNet.toLocaleString()}</span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Est. Delivery</Label>
                                <Input
                                    density="comfortable"
                                    value={editEstimatedDelivery}
                                    onChange={(e) => setEditEstimatedDelivery(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Notes</Label>
                                <Input density="comfortable" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
                            </div>
                        </div>

                        <DialogFooter className="gap-2 pt-1">
                            <Button size="comfortable" type="button" variant="outline" disabled={updating} onClick={() => setEditTarget(null)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={updating}>
                                {updating ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Job Card</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Delete <strong>{deleteTarget?.jobCode}</strong>? Attached parts will be restored to stock.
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
                                router.delete(`/admin/job-cards/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete Job Card
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
