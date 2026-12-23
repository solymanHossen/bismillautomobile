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
import { Head, Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, Mail, MessageCircle, Plus, Receipt, Search, Trash2, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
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

export default function AdminJobCards({ jobCards, mechanics, products, pendingBookings }: AdminJobCardsProps) {
    const { auth } = usePage<SharedData>().props;
    const currentUserId = auth?.user?.id;
    const canUsePos = auth?.user?.role === 'super-admin' || Boolean(auth?.permissions?.manage_pos_accounts);
    const [search, setSearch] = useState('');
    const [stageFilter, setStageFilter] = useState<'all' | JobCardRecord['stage']>('all');
    const [onlyMine, setOnlyMine] = useState(false);

    const [createOpen, setCreateOpen] = useState(false);
    const [bookingId, setBookingId] = useState('');
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [sendEmail, setSendEmail] = useState(true);
    const [mechanicId, setMechanicId] = useState('');
    const [serviceCharge, setServiceCharge] = useState('0');
    const [discount, setDiscount] = useState('0');
    const [paidAmount, setPaidAmount] = useState('0');
    const [estimatedDelivery, setEstimatedDelivery] = useState('');
    const [notes, setNotes] = useState('');
    const [selectedParts, setSelectedParts] = useState<{ productId: number; itemName: string; unitPrice: number; quantity: number }[]>([]);
    const [partPickerId, setPartPickerId] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<JobCardRecord | null>(null);

    const searchedCards = useMemo(() => {
        const q = search.trim().toLowerCase();
        return jobCards.filter((jc) => {
            if (!q) return true;
            return (
                jc.jobCode.toLowerCase().includes(q) ||
                jc.vehicleNumber.toLowerCase().includes(q) ||
                jc.vehicleModel.toLowerCase().includes(q) ||
                jc.customerName.toLowerCase().includes(q) ||
                jc.customerPhone.toLowerCase().includes(q) ||
                (jc.customerEmail ?? '').toLowerCase().includes(q)
            );
        });
    }, [jobCards, search]);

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
                    setServiceCharge('0');
                    setDiscount('0');
                    setPaidAmount('0');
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Workshop Job Cards" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <Wrench className="text-primary h-5 w-5" />
                            <DashboardPageTitle>Workshop Job Cards ({jobCards.length})</DashboardPageTitle>
                        </div>
                        <DashboardPageDescription>
                            Assign mechanics, auto-deduct spare parts from stock, track repair stages, and search vehicle history by number plate.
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
                                        placeholder="Search plate, job code, customer..."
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
                                {filteredCards.map((jc) => (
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
                                                Service: ৳{jc.serviceCharge.toLocaleString()} + Parts: ৳{jc.partsTotal.toLocaleString()} = Total:{' '}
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

                                            {canUsePos && jc.stage !== 'cancelled' && jc.paymentStatus !== 'paid' && (
                                                <Button
                                                    type="button"
                                                    size="comfortable"
                                                    variant="secondary"
                                                    asChild
                                                    className="gap-1.5"
                                                    title="Open this job card in POS for counter billing & email receipt"
                                                >
                                                    <Link href={`/admin/pos?source_type=job_card&source_id=${jc.id}`}>
                                                        <Receipt className="text-primary h-3.5 w-3.5" />
                                                        Bill in POS
                                                    </Link>
                                                </Button>
                                            )}

                                            {jc.dueAmount > 0 && jc.stage !== 'cancelled' && (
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
                                                size="comfortable"
                                                variant="outline"
                                                asChild
                                                className="gap-1 text-emerald-700 dark:text-emerald-400"
                                            >
                                                <a
                                                    href={toWhatsappUrl(
                                                        jc.customerPhone,
                                                        `Assalamu Alaikum ${jc.customerName}, your vehicle ${jc.vehicleNumber} (${jc.jobCode}) at Bismillah Automobile is currently "${jc.stage.toUpperCase()}". Total Bill: ৳${jc.totalAmount.toLocaleString()}.`,
                                                    )}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    <MessageCircle className="h-3.5 w-3.5" />
                                                    WhatsApp
                                                </a>
                                            </Button>

                                            <Button aria-label="Delete item" variant="destructive" size="icon-lg" onClick={() => setDeleteTarget(jc)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </DataListRow>
                                ))}
                            </DataList>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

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
                                    required
                                    value={serviceCharge}
                                    onChange={(e) => setServiceCharge(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Discount (৳)</Label>
                                <Input density="comfortable" type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Advance Paid (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={paidAmount}
                                    onChange={(e) => setPaidAmount(e.target.value)}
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
