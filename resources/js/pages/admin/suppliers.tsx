import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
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

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                {/* Low Stock Alert Strip */}
                {lowStockProducts.length > 0 && (
                    <Card className="border-amber-500/40 bg-amber-500/5 shadow-xs">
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
                                        size="sm"
                                        variant="outline"
                                        onClick={() => openQuickRestock(p)}
                                        className="h-8 gap-1 rounded-full bg-background text-xs"
                                    >
                                        <PackagePlus className="h-3.5 w-3.5 text-primary" />
                                        Restock {p.name.slice(0, 18)} ({p.stockQty ?? 0})
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <Truck className="h-5 w-5 text-primary" />
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Suppliers &amp; Stock Purchases
                                </CardTitle>
                            </div>
                            <CardDescription className="text-sm">
                                Record parts purchases from suppliers — automatically adds Stock &amp; updates Cost Price.
                            </CardDescription>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button variant="outline" onClick={() => setSupplierOpen(true)} className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold">
                                <Plus className="h-4 w-4" />
                                Add Supplier
                            </Button>
                            <Button onClick={() => setPurchaseOpen(true)} className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold">
                                <PackagePlus className="h-4 w-4" />
                                Record Purchase
                            </Button>
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-6 p-6">
                        {/* Recent Purchases */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
                                Recent Stock Purchases ({purchases.length})
                            </h3>
                            {purchases.length === 0 ? (
                                <p className="py-6 text-center text-sm text-muted-foreground">No purchases recorded yet.</p>
                            ) : (
                                <div className="divide-y divide-border rounded-2xl border border-border">
                                    {purchases.map((pur) => (
                                        <div key={pur.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-mono text-xs font-bold text-primary">{pur.purchaseCode}</span>
                                                    <span className="font-bold text-foreground">{pur.supplierName}</span>
                                                    <Badge variant={pur.paymentStatus === 'paid' ? 'default' : pur.paymentStatus === 'partial' ? 'secondary' : 'destructive'} className="text-[10px] capitalize">
                                                        {pur.paymentStatus}
                                                    </Badge>
                                                    <span className="text-xs text-muted-foreground">• {pur.purchaseDate}</span>
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {pur.items.map((i) => `${i.itemName} × ${i.quantity}`).join(', ')} • Total:{' '}
                                                    <strong className="text-foreground">৳{pur.totalAmount.toLocaleString()}</strong>
                                                    {pur.dueAmount > 0 && (
                                                        <>
                                                            {' '}• Due: <strong className="text-destructive">৳{pur.dueAmount.toLocaleString()}</strong>
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                            {pur.dueAmount > 0 && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        router.patch(`/admin/suppliers/purchases/${pur.id}/payment`, { paid_amount: pur.totalAmount }, { preserveScroll: true })
                                                    }
                                                    className="h-8 gap-1 text-xs"
                                                >
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                                    Mark Paid
                                                </Button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Suppliers Directory */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
                                Suppliers ({suppliers.length})
                            </h3>
                            {suppliers.length === 0 ? (
                                <p className="py-4 text-center text-sm text-muted-foreground">No suppliers added yet.</p>
                            ) : (
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {suppliers.map((sup) => (
                                        <div key={sup.id} className="flex items-center justify-between rounded-2xl border border-border p-4">
                                            <div className="min-w-0 space-y-0.5">
                                                <p className="truncate font-bold text-foreground">{sup.name}</p>
                                                <p className="truncate text-xs text-muted-foreground">{sup.company || sup.phone || 'Supplier'}</p>
                                            </div>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-8 w-8 shrink-0"
                                                onClick={() => router.delete(`/admin/suppliers/${sup.id}`, { preserveScroll: true })}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Add Supplier Dialog */}
            <Dialog open={supplierOpen} onOpenChange={setSupplierOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Supplier</DialogTitle>
                        <DialogDescription>Save a parts or vehicle supplier contact.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitSupplier} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Supplier Name</Label>
                            <Input required value={supName} onChange={(e) => setSupName(e.target.value)} />
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Phone</Label>
                                <Input value={supPhone} onChange={(e) => setSupPhone(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Company</Label>
                                <Input value={supCompany} onChange={(e) => setSupCompany(e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Address</Label>
                            <Input value={supAddress} onChange={(e) => setSupAddress(e.target.value)} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setSupplierOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Save Supplier</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Record Purchase Dialog */}
            <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Record Stock Purchase</DialogTitle>
                        <DialogDescription>Automatically adds stock &amp; updates product Cost Price.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPurchase} className="space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Supplier</Label>
                                <Select value={selectedSupplierId} onValueChange={setSelectedSupplierId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="General Supplier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {suppliers.map((s) => (
                                            <SelectItem key={s.id} value={String(s.id)}>
                                                {s.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Date</Label>
                                <DatePicker value={purchaseDate} onChange={(v) => setPurchaseDate(v || new Date().toISOString().slice(0, 10))} />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Product to Restock</Label>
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
                                <SelectTrigger>
                                    <SelectValue placeholder="Select product" />
                                </SelectTrigger>
                                <SelectContent>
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
                                <Label>Qty</Label>
                                <Input type="number" min={1} required value={purchaseQty} onChange={(e) => setPurchaseQty(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Unit Cost (৳)</Label>
                                <Input type="number" min={0} required value={purchaseUnitCost} onChange={(e) => setPurchaseUnitCost(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Paid (৳)</Label>
                                <Input type="number" min={0} required value={purchasePaid} onChange={(e) => setPurchasePaid(e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Notes (Optional)</Label>
                            <Input value={purchaseNotes} onChange={(e) => setPurchaseNotes(e.target.value)} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setPurchaseOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Purchase & Add Stock'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
