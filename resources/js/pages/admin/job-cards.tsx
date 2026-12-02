import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { CheckCircle2, MessageCircle, Plus, Search, Trash2, Wrench } from 'lucide-react';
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
    const [search, setSearch] = useState('');
    const [stageFilter, setStageFilter] = useState<'all' | JobCardRecord['stage']>('all');
    const [onlyMine, setOnlyMine] = useState(false);

    const [createOpen, setCreateOpen] = useState(false);
    const [bookingId, setBookingId] = useState('');
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [vehicleModel, setVehicleModel] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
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

    const myAssignedCount = useMemo(
        () => (currentUserId ? jobCards.filter((jc) => jc.assignedMechanicId === currentUserId).length : 0),
        [jobCards, currentUserId],
    );

    const filteredCards = useMemo(() => {
        const q = search.trim().toLowerCase();
        return jobCards.filter((jc) => {
            if (onlyMine && currentUserId && jc.assignedMechanicId !== currentUserId) return false;
            if (stageFilter !== 'all' && jc.stage !== stageFilter) return false;
            if (!q) return true;
            return (
                jc.jobCode.toLowerCase().includes(q) ||
                jc.vehicleNumber.toLowerCase().includes(q) ||
                jc.vehicleModel.toLowerCase().includes(q) ||
                jc.customerName.toLowerCase().includes(q) ||
                jc.customerPhone.toLowerCase().includes(q)
            );
        });
    }, [jobCards, search, stageFilter, onlyMine, currentUserId]);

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

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <Wrench className="h-5 w-5 text-primary" />
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Workshop Job Cards ({jobCards.length})
                                </CardTitle>
                            </div>
                            <CardDescription className="text-sm">
                                Assign mechanics, auto-deduct spare parts from stock, track repair stages, and search vehicle history by number plate.
                            </CardDescription>
                        </div>

                        <Button onClick={() => setCreateOpen(true)} className="h-9 gap-1.5 self-start rounded-full px-4 text-xs font-semibold sm:self-center sm:text-sm">
                            <Plus className="h-4 w-4" />
                            <span>New Job Card</span>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-4 p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-xs">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search plate, job code, customer..."
                                    className="h-9 pl-9 text-sm"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {currentUserId && (
                                    <Button
                                        size="sm"
                                        variant={onlyMine ? 'default' : 'outline'}
                                        onClick={() => setOnlyMine((prev) => !prev)}
                                        className="h-8 rounded-full px-3 text-xs font-semibold"
                                    >
                                        My Assigned ({myAssignedCount})
                                    </Button>
                                )}
                                {(['all', 'inspection', 'working', 'painting', 'ready', 'delivered', 'cancelled'] as const).map((st) => (
                                    <Button
                                        key={st}
                                        size="sm"
                                        variant={stageFilter === st ? 'default' : 'outline'}
                                        onClick={() => setStageFilter(st)}
                                        className="h-8 rounded-full px-3 text-xs capitalize"
                                    >
                                        {st}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {filteredCards.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No job cards found. Click <strong>New Job Card</strong> to open one.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {filteredCards.map((jc) => (
                                    <div key={jc.id} className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/20 xl:flex-row xl:items-center xl:justify-between">
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs font-bold text-primary">{jc.jobCode}</span>
                                                <Badge variant="outline" className="font-mono text-xs font-bold">
                                                    {jc.vehicleNumber}
                                                </Badge>
                                                <span className="font-bold text-foreground">{jc.vehicleModel}</span>
                                                <Badge variant={jc.paymentStatus === 'paid' ? 'default' : jc.paymentStatus === 'partial' ? 'secondary' : 'destructive'} className="text-[10px] capitalize">
                                                    {jc.paymentStatus}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Owner: <strong className="text-foreground">{jc.customerName}</strong> ({jc.customerPhone}) • Mechanic:{' '}
                                                <strong className="text-foreground">{jc.mechanicName}</strong> • Parts: {jc.items.length}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Service: ৳{jc.serviceCharge.toLocaleString()} + Parts: ৳{jc.partsTotal.toLocaleString()} = Total:{' '}
                                                <strong className="text-primary">৳{jc.totalAmount.toLocaleString()}</strong> (Paid: ৳{jc.paidAmount.toLocaleString()}
                                                {jc.dueAmount > 0 ? `, Due: ৳${jc.dueAmount.toLocaleString()}` : ''})
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            <Select
                                                value={jc.stage}
                                                onValueChange={(val) =>
                                                    router.put(`/admin/job-cards/${jc.id}`, { stage: val }, { preserveScroll: true })
                                                }
                                            >
                                                <SelectTrigger className="h-9 w-[125px] text-xs capitalize">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="inspection">Inspection</SelectItem>
                                                    <SelectItem value="working">Working</SelectItem>
                                                    <SelectItem value="painting">Painting</SelectItem>
                                                    <SelectItem value="ready">Ready</SelectItem>
                                                    <SelectItem value="delivered">Delivered</SelectItem>
                                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                                </SelectContent>
                                            </Select>

                                            {jc.dueAmount > 0 && jc.stage !== 'cancelled' && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        router.put(`/admin/job-cards/${jc.id}`, { paid_amount: jc.totalAmount }, { preserveScroll: true })
                                                    }
                                                    className="h-9 gap-1 px-3 text-xs"
                                                >
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                                    Mark Paid
                                                </Button>
                                            )}

                                            <Button type="button" size="sm" variant="outline" asChild className="h-9 gap-1 px-3 text-xs text-emerald-700 dark:text-emerald-400">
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

                                            <Button variant="destructive" size="icon" className="h-9 w-9" onClick={() => setDeleteTarget(jc)}>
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

            {/* New Job Card Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>New Workshop Job Card</DialogTitle>
                        <DialogDescription>Open a repair card, assign a mechanic, and attach spare parts from stock.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitJobCard} className="space-y-4">
                        {pendingBookings.length > 0 && (
                            <div className="space-y-1.5">
                                <Label className="text-xs">Convert from Booking (Optional)</Label>
                                <Select
                                    value={bookingId}
                                    onValueChange={(val) => {
                                        setBookingId(val);
                                        const found = pendingBookings.find((b) => String(b.id) === val);
                                        if (found) {
                                            setCustomerName(found.full_name);
                                            setCustomerPhone(found.phone);
                                            setVehicleModel(found.vehicle_model_or_pickup ?? found.service_or_vehicle);
                                        }
                                    }}
                                >
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue placeholder="Optional: pick a workshop booking" />
                                    </SelectTrigger>
                                    <SelectContent>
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
                                <Label>Vehicle Number Plate</Label>
                                <Input required value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="Dhaka Metro-Ga-11-2233" />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Vehicle Model</Label>
                                <Input required value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} placeholder="Toyota Premio 2018" />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label>Customer Name</Label>
                                <Input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Phone</Label>
                                <Input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Assign Mechanic</Label>
                                <Select value={mechanicId} onValueChange={setMechanicId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select staff" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mechanics.map((m) => (
                                            <SelectItem key={m.id} value={String(m.id)}>
                                                {m.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Parts Used (Auto Stock Deduct) */}
                        <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                            <Label className="text-xs font-bold">Parts Used (Auto-deducts from Stock)</Label>
                            <div className="flex gap-2">
                                <Select value={partPickerId} onValueChange={setPartPickerId}>
                                    <SelectTrigger className="h-9 flex-1 bg-background text-xs">
                                        <SelectValue placeholder="Select spare part or fluid..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {products.map((p) => (
                                            <SelectItem key={p.slug} value={String(p.id)}>
                                                {p.name} ({p.price} • Stock: {p.stockQty ?? 0})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button type="button" size="sm" variant="secondary" onClick={addPartToJob} className="h-9 px-3 text-xs">
                                    Add Part
                                </Button>
                            </div>
                            {selectedParts.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                    {selectedParts.map((part) => (
                                        <div key={part.productId} className="flex items-center justify-between rounded-lg bg-background px-3 py-1.5 text-xs">
                                            <span>
                                                {part.itemName} × {part.quantity}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono font-bold text-primary">
                                                    ৳{(part.unitPrice * part.quantity).toLocaleString()}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedParts((prev) => prev.filter((i) => i.productId !== part.productId))
                                                    }
                                                    className="text-destructive hover:underline"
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
                            <div className="space-y-1.5">
                                <Label>Service / Labor (৳)</Label>
                                <Input type="number" min={0} required value={serviceCharge} onChange={(e) => setServiceCharge(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Discount (৳)</Label>
                                <Input type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Advance Paid (৳)</Label>
                                <Input type="number" min={0} value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Est. Delivery</Label>
                                <Input value={estimatedDelivery} onChange={(e) => setEstimatedDelivery(e.target.value)} placeholder="e.g. Tomorrow 5 PM" />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Notes</Label>
                                <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Work details" />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Creating...' : 'Create Job Card'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Job Card</DialogTitle>
                        <DialogDescription>
                            Delete <strong>{deleteTarget?.jobCode}</strong>? Attached parts will be restored to stock.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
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
