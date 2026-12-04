import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import InputError from '@/components/input-error';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, PackagePlus, Plus, Trash2, Truck } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

interface SupplierRecord {
    id: number;
    name: string;
    phone: string;
    company: string;
    address: string;
    purchasesCount: number;
}

interface StockPurchaseRecord {
    id: number;
    purchaseCode: string;
    supplierId: number | null;
    supplierName: string;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;
    paymentStatus: 'paid' | 'partial' | 'unpaid';
    purchaseDate: string;
    notes: string;
    items: { id: number; itemName: string; quantity: number; unitCost: number; lineTotal: number }[];
}

interface AdminSuppliersProps {
    suppliers: SupplierRecord[];
    purchases: StockPurchaseRecord[];
    products: AutoProduct[];
    lowStockProducts: AutoProduct[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Suppliers & Purchases', href: '/admin/suppliers' },
];

export default function AdminSuppliers({ suppliers, purchases, products, lowStockProducts }: AdminSuppliersProps) {
    const [supplierOpen, setSupplierOpen] = useState(false);
    const supplierForm = useForm({ name: '', phone: '', company: '', address: '' });
    const deleteForm = useForm({});
    const [deleteTarget, setDeleteTarget] = useState<SupplierRecord | null>(null);
    const [deleteError, setDeleteError] = useState('');
    const [paymentPendingId, setPaymentPendingId] = useState<number | null>(null);
    const actionRef = useRef<'supplier' | 'purchase' | 'payment' | 'delete' | null>(null);
    const supplierTriggerRef = useRef<HTMLButtonElement>(null);
    const purchaseTriggerRef = useRef<HTMLButtonElement | null>(null);
    const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);

    const [purchaseOpen, setPurchaseOpen] = useState(false);
    const [selectedSupplierId, setSelectedSupplierId] = useState('');
    const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [purchaseProductId, setPurchaseProductId] = useState('');
    const [purchaseQty, setPurchaseQty] = useState('10');
    const [purchaseUnitCost, setPurchaseUnitCost] = useState('0');
    const [purchasePaid, setPurchasePaid] = useState('0');
    const [purchaseNotes, setPurchaseNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const isBusy = supplierForm.processing || submitting || deleteForm.processing || paymentPendingId !== null;

    const openQuickRestock = (product: AutoProduct, trigger: HTMLButtonElement) => {
        purchaseTriggerRef.current = trigger;
        setPurchaseProductId(String(product.id ?? ''));
        setPurchaseQty('10');
        setPurchaseUnitCost(String(product.costPriceNumeric ?? 0));
        setPurchasePaid(String((product.costPriceNumeric ?? 0) * 10));
        setPurchaseOpen(true);
    };

    const submitSupplier = (e: React.FormEvent) => {
        e.preventDefault();
        if (actionRef.current) return;
        actionRef.current = 'supplier';
        supplierForm.post('/admin/suppliers', {
            preserveScroll: true,
            onSuccess: () => {
                setSupplierOpen(false);
                supplierForm.reset();
            },
            onFinish: () => {
                actionRef.current = null;
            },
        });
    };

    const deleteSupplier = () => {
        if (!deleteTarget || actionRef.current) return;
        actionRef.current = 'delete';
        setDeleteError('');
        deleteForm.delete(`/admin/suppliers/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onError: (errors) => setDeleteError(String(Object.values(errors)[0] ?? 'Unable to delete this supplier. Please try again.')),
            onFinish: () => {
                actionRef.current = null;
            },
        });
    };

    const markPurchasePaid = (purchase: StockPurchaseRecord) => {
        if (actionRef.current) return;
        actionRef.current = 'payment';
        setPaymentPendingId(purchase.id);
        router.patch(
            `/admin/suppliers/purchases/${purchase.id}/payment`,
            { paid_amount: purchase.totalAmount },
            {
                preserveScroll: true,
                onError: (errors) => toast.error(String(Object.values(errors)[0] ?? 'Unable to update the payment. Please try again.')),
                onFinish: () => {
                    setPaymentPendingId(null);
                    actionRef.current = null;
                },
            },
        );
    };

    const submitPurchase = (e: React.FormEvent) => {
        e.preventDefault();
        if (actionRef.current) return;
        if (!purchaseProductId) {
            toast.error('Please select a product to restock.');
            return;
        }
        actionRef.current = 'purchase';
        setSubmitting(true);
        router.post(
            '/admin/suppliers/purchases',
            {
                supplier_id: selectedSupplierId ? Number(selectedSupplierId) : null,
                purchase_date: purchaseDate,
                paid_amount: Number(purchasePaid || 0),
                notes: purchaseNotes || null,
                items: [
                    {
                        product_id: Number(purchaseProductId),
                        quantity: Number(purchaseQty || 1),
                        unit_cost: Number(purchaseUnitCost || 0),
                    },
                ],
            },
            {
                preserveScroll: true,
                onSuccess: () => setPurchaseOpen(false),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => {
                    setSubmitting(false);
                    actionRef.current = null;
                },
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Suppliers & Purchases" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex items-center gap-2">
                            <Truck className="text-primary h-5 w-5" />
                            <DashboardPageTitle>Suppliers &amp; Stock Purchases</DashboardPageTitle>
                        </div>
                        <DashboardPageDescription>
                            Record parts purchases from suppliers — automatically adds Stock &amp; updates Cost Price.
                        </DashboardPageDescription>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button
                            size="comfortable"
                            variant="outline"
                            ref={supplierTriggerRef}
                            disabled={isBusy}
                            onClick={() => {
                                supplierForm.clearErrors();
                                setSupplierOpen(true);
                            }}
                            className="gap-1.5"
                        >
                            <Plus className="h-4 w-4" />
                            Add Supplier
                        </Button>
                        <Button
                            size="comfortable"
                            disabled={isBusy}
                            onClick={(event) => {
                                purchaseTriggerRef.current = event.currentTarget;
                                setPurchaseOpen(true);
                            }}
                            className="gap-1.5"
                        >
                            <PackagePlus className="h-4 w-4" />
                            Record Purchase
                        </Button>
                    </div>
                </DashboardPageHeader>

                {/* Low Stock Alert Strip */}
                {lowStockProducts.length > 0 && (
                    <Card variant="panel" className="border-amber-500/40 bg-amber-500/5">
                        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2.5 text-sm">
                                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
                                <span>
                                    <strong>{lowStockProducts.length}</strong> product(s) are low or out of stock (≤ 5).
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {lowStockProducts.slice(0, 4).map((p) => (
                                    <Button
                                        key={p.slug}
                                        type="button"
                                        size="comfortable"
                                        variant="outline"
                                        disabled={isBusy}
                                        onClick={(event) => openQuickRestock(p, event.currentTarget)}
                                        className="bg-background gap-1"
                                    >
                                        <PackagePlus className="text-primary h-3.5 w-3.5" />
                                        Restock {p.name.slice(0, 18)} ({p.stockQty ?? 0})
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        {/* Recent Purchases */}
                        <div>
                            <DataListToolbar>
                                <h3 className="text-muted-foreground text-sm font-extrabold tracking-wider uppercase">
                                    Recent Stock Purchases ({purchases.length})
                                </h3>
                            </DataListToolbar>
                            {purchases.length === 0 ? (
                                <DataListEmpty>No purchases recorded yet.</DataListEmpty>
                            ) : (
                                <DataList>
                                    {purchases.map((pur) => (
                                        <DataListRow key={pur.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-primary font-mono text-sm font-bold">{pur.purchaseCode}</span>
                                                    <span className="text-foreground font-bold">{pur.supplierName}</span>
                                                    <Badge
                                                        variant={
                                                            pur.paymentStatus === 'paid'
                                                                ? 'soft'
                                                                : pur.paymentStatus === 'partial'
                                                                  ? 'secondary'
                                                                  : 'destructive'
                                                        }
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                    >
                                                        {pur.paymentStatus}
                                                    </Badge>
                                                    <span className="text-muted-foreground text-sm">• {pur.purchaseDate}</span>
                                                </div>
                                                <p className="text-muted-foreground text-sm">
                                                    {pur.items.map((i) => `${i.itemName} × ${i.quantity}`).join(', ')} • Total:{' '}
                                                    <strong className="text-foreground">৳{pur.totalAmount.toLocaleString()}</strong>
                                                    {pur.dueAmount > 0 && (
                                                        <>
                                                            {' '}
                                                            • Due: <strong className="text-destructive">৳{pur.dueAmount.toLocaleString()}</strong>
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                            {pur.dueAmount > 0 && (
                                                <Button
                                                    type="button"
                                                    size="comfortable"
                                                    variant="outline"
                                                    disabled={isBusy}
                                                    aria-busy={paymentPendingId === pur.id}
                                                    onClick={() => markPurchasePaid(pur)}
                                                    className="gap-1"
                                                >
                                                    {paymentPendingId === pur.id ? (
                                                        <Spinner className="motion-reduce:animate-none" />
                                                    ) : (
                                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                                    )}
                                                    {paymentPendingId === pur.id ? 'Updating...' : 'Mark Paid'}
                                                </Button>
                                            )}
                                        </DataListRow>
                                    ))}
                                </DataList>
                            )}
                        </div>

                        {/* Suppliers Directory */}
                        <div className="border-border border-t">
                            <DataListToolbar>
                                <h3 className="text-muted-foreground text-sm font-extrabold tracking-wider uppercase">
                                    Suppliers ({suppliers.length})
                                </h3>
                            </DataListToolbar>
                            {suppliers.length === 0 ? (
                                <DataListEmpty>No suppliers added yet.</DataListEmpty>
                            ) : (
                                <DataList>
                                    {suppliers.map((sup) => (
                                        <DataListRow key={sup.id} className="flex items-center justify-between">
                                            <div className="min-w-0 space-y-0.5">
                                                <p className="text-foreground truncate font-bold">{sup.name}</p>
                                                <p className="text-muted-foreground truncate text-sm">{sup.company || sup.phone || 'Supplier'}</p>
                                            </div>
                                            <Button
                                                aria-label={`Delete supplier ${sup.name}`}
                                                variant="destructive"
                                                size="icon-lg"
                                                className="shrink-0"
                                                disabled={isBusy}
                                                onClick={(event) => {
                                                    deleteTriggerRef.current = event.currentTarget;
                                                    setDeleteError('');
                                                    setDeleteTarget(sup);
                                                }}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </DataListRow>
                                    ))}
                                </DataList>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </DashboardPage>

            <AlertDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open && !deleteForm.processing) setDeleteTarget(null);
                }}
            >
                <AlertDialogContent
                    className="bg-card max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl p-6 motion-reduce:animate-none sm:rounded-3xl sm:p-8"
                    onEscapeKeyDown={(event) => {
                        if (deleteForm.processing) event.preventDefault();
                    }}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        if (deleteTriggerRef.current?.isConnected) deleteTriggerRef.current.focus();
                        else supplierTriggerRef.current?.focus();
                    }}
                >
                    <AlertDialogHeader className="text-left">
                        <AlertDialogTitle className="text-xl font-extrabold tracking-tight">Delete supplier?</AlertDialogTitle>
                        <AlertDialogDescription className="text-base leading-7 break-words">
                            Remove <span className="text-foreground font-semibold">{deleteTarget?.name}</span> from your supplier directory? Existing
                            purchase records will be kept.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <InputError role="alert" message={deleteError} />
                    <AlertDialogFooter className="gap-3 sm:space-x-0">
                        <AlertDialogCancel className="mt-0 h-11 rounded-xl px-4 font-semibold" disabled={deleteForm.processing}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className={buttonVariants({ variant: 'destructive', size: 'comfortable' })}
                            disabled={deleteForm.processing}
                            aria-busy={deleteForm.processing}
                            onClick={(event) => {
                                event.preventDefault();
                                deleteSupplier();
                            }}
                        >
                            {deleteForm.processing && <Spinner className="motion-reduce:animate-none" />}
                            {deleteForm.processing ? 'Deleting...' : 'Delete Supplier'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Add Supplier Dialog */}
            <Dialog
                open={supplierOpen}
                onOpenChange={(open) => {
                    if (!supplierForm.processing) setSupplierOpen(open);
                }}
            >
                <DialogContent
                    variant="panel"
                    className="sm:max-w-xl"
                    closeDisabled={supplierForm.processing}
                    onEscapeKeyDown={(event) => {
                        if (supplierForm.processing) event.preventDefault();
                    }}
                    onPointerDownOutside={(event) => {
                        if (supplierForm.processing) event.preventDefault();
                    }}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        supplierTriggerRef.current?.focus();
                    }}
                >
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Add Supplier</DialogTitle>
                        <DialogDescription className="text-base leading-7">Save a parts or vehicle supplier contact.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitSupplier} aria-busy={supplierForm.processing}>
                        <fieldset disabled={supplierForm.processing} className="min-w-0 space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="supplier-name" className="text-sm leading-6 font-semibold">
                                    Supplier Name
                                </Label>
                                <Input
                                    density="comfortable"
                                    required
                                    id="supplier-name"
                                    name="name"
                                    maxLength={120}
                                    autoComplete="name"
                                    aria-invalid={Boolean(supplierForm.errors.name)}
                                    aria-describedby={supplierForm.errors.name ? 'supplier-name-error' : undefined}
                                    value={supplierForm.data.name}
                                    onChange={(e) => supplierForm.setData('name', e.target.value)}
                                />
                                <InputError id="supplier-name-error" role="alert" message={supplierForm.errors.name} />
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="supplier-phone" className="text-sm leading-6 font-semibold">
                                        Phone
                                    </Label>
                                    <Input
                                        density="comfortable"
                                        id="supplier-phone"
                                        name="phone"
                                        maxLength={30}
                                        autoComplete="tel"
                                        type="tel"
                                        aria-invalid={Boolean(supplierForm.errors.phone)}
                                        aria-describedby={supplierForm.errors.phone ? 'supplier-phone-error' : undefined}
                                        value={supplierForm.data.phone}
                                        onChange={(e) => supplierForm.setData('phone', e.target.value)}
                                    />
                                    <InputError id="supplier-phone-error" role="alert" message={supplierForm.errors.phone} />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="supplier-company" className="text-sm leading-6 font-semibold">
                                        Company
                                    </Label>
                                    <Input
                                        density="comfortable"
                                        id="supplier-company"
                                        name="company"
                                        maxLength={160}
                                        autoComplete="organization"
                                        aria-invalid={Boolean(supplierForm.errors.company)}
                                        aria-describedby={supplierForm.errors.company ? 'supplier-company-error' : undefined}
                                        value={supplierForm.data.company}
                                        onChange={(e) => supplierForm.setData('company', e.target.value)}
                                    />
                                    <InputError id="supplier-company-error" role="alert" message={supplierForm.errors.company} />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="supplier-address" className="text-sm leading-6 font-semibold">
                                    Address
                                </Label>
                                <Input
                                    density="comfortable"
                                    id="supplier-address"
                                    name="address"
                                    maxLength={255}
                                    autoComplete="street-address"
                                    aria-invalid={Boolean(supplierForm.errors.address)}
                                    aria-describedby={supplierForm.errors.address ? 'supplier-address-error' : undefined}
                                    value={supplierForm.data.address}
                                    onChange={(e) => supplierForm.setData('address', e.target.value)}
                                />
                                <InputError id="supplier-address-error" role="alert" message={supplierForm.errors.address} />
                            </div>
                            <DialogFooter className="gap-3 pt-2">
                                <Button
                                    size="comfortable"
                                    type="button"
                                    variant="outline"
                                    disabled={supplierForm.processing}
                                    onClick={() => setSupplierOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button size="comfortable" type="submit" disabled={supplierForm.processing} aria-busy={supplierForm.processing}>
                                    {supplierForm.processing && <Spinner className="motion-reduce:animate-none" />}
                                    {supplierForm.processing ? 'Saving supplier...' : 'Save Supplier'}
                                </Button>
                            </DialogFooter>
                        </fieldset>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Record Purchase Dialog */}
            <Dialog
                open={purchaseOpen}
                onOpenChange={(open) => {
                    if (!submitting) setPurchaseOpen(open);
                }}
            >
                <DialogContent
                    variant="panel"
                    className="sm:max-w-xl"
                    closeDisabled={submitting}
                    onEscapeKeyDown={(event) => {
                        if (submitting) event.preventDefault();
                    }}
                    onPointerDownOutside={(event) => {
                        if (submitting) event.preventDefault();
                    }}
                    onCloseAutoFocus={(event) => {
                        if (purchaseTriggerRef.current?.isConnected) {
                            event.preventDefault();
                            purchaseTriggerRef.current.focus();
                        }
                    }}
                >
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Record Stock Purchase</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Automatically adds stock &amp; updates product Cost Price.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPurchase} aria-busy={submitting}>
                        <fieldset disabled={submitting} className="min-w-0 space-y-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="purchase-supplier" className="text-sm leading-6 font-semibold">
                                        Supplier
                                    </Label>
                                    <Select value={selectedSupplierId} onValueChange={setSelectedSupplierId}>
                                        <SelectTrigger id="purchase-supplier" density="comfortable">
                                            <SelectValue placeholder="General Supplier" />
                                        </SelectTrigger>
                                        <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                            {suppliers.map((s) => (
                                                <SelectItem key={s.id} value={String(s.id)}>
                                                    {s.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-sm leading-6 font-semibold">Date</Label>
                                    <DatePicker
                                        density="comfortable"
                                        value={purchaseDate}
                                        onChange={(v) => setPurchaseDate(v || new Date().toISOString().slice(0, 10))}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="purchase-product" className="text-sm leading-6 font-semibold">
                                    Product to Restock
                                </Label>
                                <Select
                                    value={purchaseProductId}
                                    onValueChange={(val) => {
                                        setPurchaseProductId(val);
                                        const found = products.find((p) => String(p.id) === val);
                                        if (found?.costPriceNumeric !== undefined) {
                                            setPurchaseUnitCost(String(found.costPriceNumeric));
                                        }
                                    }}
                                >
                                    <SelectTrigger id="purchase-product" density="comfortable">
                                        <SelectValue placeholder="Select product" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        {products.map((p) => (
                                            <SelectItem key={p.slug} value={String(p.id)}>
                                                {p.name} (Stock: {p.stockQty ?? 0})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="purchase-quantity" className="text-sm leading-6 font-semibold">
                                        Qty
                                    </Label>
                                    <Input
                                        density="comfortable"
                                        type="number"
                                        min={1}
                                        required
                                        id="purchase-quantity"
                                        value={purchaseQty}
                                        onChange={(e) => setPurchaseQty(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="purchase-unit-cost" className="text-sm leading-6 font-semibold">
                                        Unit Cost (৳)
                                    </Label>
                                    <Input
                                        density="comfortable"
                                        type="number"
                                        min={0}
                                        required
                                        id="purchase-unit-cost"
                                        value={purchaseUnitCost}
                                        onChange={(e) => setPurchaseUnitCost(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="purchase-paid" className="text-sm leading-6 font-semibold">
                                        Paid (৳)
                                    </Label>
                                    <Input
                                        density="comfortable"
                                        type="number"
                                        min={0}
                                        required
                                        id="purchase-paid"
                                        value={purchasePaid}
                                        onChange={(e) => setPurchasePaid(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="purchase-notes" className="text-sm leading-6 font-semibold">
                                    Notes (Optional)
                                </Label>
                                <Input
                                    density="comfortable"
                                    id="purchase-notes"
                                    value={purchaseNotes}
                                    onChange={(e) => setPurchaseNotes(e.target.value)}
                                />
                            </div>
                            <DialogFooter className="gap-3 pt-2">
                                <Button
                                    size="comfortable"
                                    type="button"
                                    variant="outline"
                                    disabled={submitting}
                                    onClick={() => setPurchaseOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button size="comfortable" type="submit" disabled={submitting} aria-busy={submitting}>
                                    {submitting && <Spinner className="motion-reduce:animate-none" />}
                                    {submitting ? 'Saving purchase...' : 'Save Purchase & Add Stock'}
                                </Button>
                            </DialogFooter>
                        </fieldset>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
