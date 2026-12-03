import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, PackagePlus, Plus, Trash2, Truck } from 'lucide-react';
import { useState } from 'react';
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
    const [supName, setSupName] = useState('');
    const [supPhone, setSupPhone] = useState('');
    const [supCompany, setSupCompany] = useState('');
    const [supAddress, setSupAddress] = useState('');

    const [purchaseOpen, setPurchaseOpen] = useState(false);
    const [selectedSupplierId, setSelectedSupplierId] = useState('');
    const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [purchaseProductId, setPurchaseProductId] = useState('');
    const [purchaseQty, setPurchaseQty] = useState('10');
    const [purchaseUnitCost, setPurchaseUnitCost] = useState('0');
    const [purchasePaid, setPurchasePaid] = useState('0');
    const [purchaseNotes, setPurchaseNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const openQuickRestock = (product: AutoProduct) => {
        setPurchaseProductId(String(product.id ?? ''));
        setPurchaseQty('10');
        setPurchaseUnitCost(String(product.costPriceNumeric ?? 0));
        setPurchasePaid(String((product.costPriceNumeric ?? 0) * 10));
        setPurchaseOpen(true);
    };

    const submitSupplier = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            '/admin/suppliers',
            { name: supName, phone: supPhone, company: supCompany, address: supAddress },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSupplierOpen(false);
                    setSupName('');
                    setSupPhone('');
                    setSupCompany('');
                    setSupAddress('');
                },
            },
        );
    };

    const submitPurchase = (e: React.FormEvent) => {
        e.preventDefault();
        if (!purchaseProductId) {
            toast.error('Please select a product to restock.');
            return;
        }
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
                onFinish: () => setSubmitting(false),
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
                        <Button size="comfortable" variant="outline" onClick={() => setSupplierOpen(true)} className="gap-1.5">
                            <Plus className="h-4 w-4" />
                            Add Supplier
                        </Button>
                        <Button size="comfortable" onClick={() => setPurchaseOpen(true)} className="gap-1.5">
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
                                        onClick={() => openQuickRestock(p)}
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
                                                    onClick={() =>
                                                        router.patch(
                                                            `/admin/suppliers/purchases/${pur.id}/payment`,
                                                            { paid_amount: pur.totalAmount },
                                                            { preserveScroll: true },
                                                        )
                                                    }
                                                    className="gap-1"
                                                >
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                                    Mark Paid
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
                                                aria-label="Delete item"
                                                variant="destructive"
                                                size="icon-lg"
                                                className="shrink-0"
                                                onClick={() => router.delete(`/admin/suppliers/${sup.id}`, { preserveScroll: true })}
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

            {/* Add Supplier Dialog */}
            <Dialog open={supplierOpen} onOpenChange={setSupplierOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Add Supplier</DialogTitle>
                        <DialogDescription className="text-base leading-7">Save a parts or vehicle supplier contact.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitSupplier} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Supplier Name</Label>
                            <Input density="comfortable" required value={supName} onChange={(e) => setSupName(e.target.value)} />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Phone</Label>
                                <Input density="comfortable" value={supPhone} onChange={(e) => setSupPhone(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Company</Label>
                                <Input density="comfortable" value={supCompany} onChange={(e) => setSupCompany(e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Address</Label>
                            <Input density="comfortable" value={supAddress} onChange={(e) => setSupAddress(e.target.value)} />
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setSupplierOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit">
                                Save Supplier
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Record Purchase Dialog */}
            <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Record Stock Purchase</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Automatically adds stock &amp; updates product Cost Price.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPurchase} className="space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Supplier</Label>
                                <Select value={selectedSupplierId} onValueChange={setSelectedSupplierId}>
                                    <SelectTrigger density="comfortable">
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
                            <Label className="text-sm leading-6 font-semibold">Product to Restock</Label>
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
                                <SelectTrigger density="comfortable">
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
                                <Label className="text-sm leading-6 font-semibold">Qty</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={1}
                                    required
                                    value={purchaseQty}
                                    onChange={(e) => setPurchaseQty(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Unit Cost (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    required
                                    value={purchaseUnitCost}
                                    onChange={(e) => setPurchaseUnitCost(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold">Paid (৳)</Label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    required
                                    value={purchasePaid}
                                    onChange={(e) => setPurchasePaid(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-sm leading-6 font-semibold">Notes (Optional)</Label>
                            <Input density="comfortable" value={purchaseNotes} onChange={(e) => setPurchaseNotes(e.target.value)} />
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setPurchaseOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Purchase & Add Stock'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
