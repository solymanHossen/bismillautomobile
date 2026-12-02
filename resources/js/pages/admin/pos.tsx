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
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { CheckCircle2, Minus, Plus, Printer, Receipt, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

interface PosInvoiceItem {
    id: number;
    productId: number | null;
    itemName: string;
    itemSku: string;
    unitCost: number;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
}

interface PosInvoiceRecord {
    id: number;
    invoiceCode: string;
    customerName: string;
    customerPhone: string;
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
    items: PosInvoiceItem[];
    createdAt: string;
}

interface CartItem {
    key: string;
    productId: number | null;
    itemName: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    maxStock: number | null;
}

interface AdminPosProps {
    products: AutoProduct[];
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

export default function AdminPos({ products, recentInvoices, todayStats }: AdminPosProps) {
    const pageProps = usePage<{ flash?: { posInvoice?: PosInvoiceRecord } }>().props;

    const [search, setSearch] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [discount, setDiscount] = useState('0');
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bkash' | 'nagad' | 'bank' | 'due'>('cash');
    const [paidAmount, setPaidAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Custom service/labor item
    const [customName, setCustomName] = useState('');
    const [customPrice, setCustomPrice] = useState('');

    // Receipt & due collection
    const [receiptInvoice, setReceiptInvoice] = useState<PosInvoiceRecord | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<PosInvoiceRecord | null>(null);

    useEffect(() => {
        if (pageProps.flash?.posInvoice) {
            setReceiptInvoice(pageProps.flash.posInvoice);
        }
    }, [pageProps.flash?.posInvoice]);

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

    const addProductToCart = (product: AutoProduct) => {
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
                    itemName: product.name,
                    sku: product.sku,
                    unitPrice: product.priceNumeric ?? 0,
                    quantity: 1,
                    maxStock,
                },
            ];
        });
    };

    const addCustomItemToCart = () => {
        const name = customName.trim();
        const price = Math.max(0, Number(customPrice) || 0);
        if (!name) return;
        setCart((prev) => [
            ...prev,
            {
                key: `c-${Date.now()}`,
                productId: null,
                itemName: name,
                sku: 'SERVICE',
                unitPrice: price,
                quantity: 1,
                maxStock: null,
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
                    if (item.maxStock !== null && nextQty > item.maxStock) {
                        toast.error(`Max stock available: ${item.maxStock}`);
                        return item;
                    }
                    return { ...item, quantity: nextQty };
                })
                .filter((x): x is CartItem => x !== null),
        );
    };

    const updateCartPrice = (key: string, newPrice: number) => {
        setCart((prev) =>
            prev.map((item) => (item.key === key ? { ...item, unitPrice: Math.max(0, newPrice) } : item)),
        );
    };

    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const discountNum = Math.min(subtotal, Math.max(0, Number(discount) || 0));
    const totalAmount = Math.max(0, subtotal - discountNum);
    const effectivePaid =
        paymentMethod === 'due'
            ? 0
            : paidAmount === ''
              ? totalAmount
              : Math.min(totalAmount, Math.max(0, Number(paidAmount) || 0));

    const completeSale = (e: React.FormEvent) => {
        e.preventDefault();
        if (cart.length === 0) {
            toast.error('Add at least one item to the cart.');
            return;
        }
        setSubmitting(true);
        router.post(
            '/admin/pos',
            {
                customer_name: customerName.trim() || 'Walk-in Customer',
                customer_phone: customerPhone.trim() || null,
                discount: discountNum,
                paid_amount: effectivePaid,
                payment_method: paymentMethod,
                items: cart.map((i) => ({
                    product_id: i.productId,
                    item_name: i.itemName,
                    unit_price: i.unitPrice,
                    quantity: i.quantity,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCart([]);
                    setCustomerName('');
                    setCustomerPhone('');
                    setDiscount('0');
                    setPaidAmount('');
                    setPaymentMethod('cash');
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
            <Head title="POS (Counter Sale)" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                {/* Today's POS Strip */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <div className="rounded-2xl border border-border bg-card p-4">
                        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Today&apos;s Bills</p>
                        <p className="mt-1 font-mono text-2xl font-extrabold">{todayStats.count}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4">
                        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Today&apos;s Sales</p>
                        <p className="mt-1 font-mono text-2xl font-extrabold text-primary">৳{todayStats.salesTotal.toLocaleString()}</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4">
                        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Collected</p>
                        <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                            ৳{todayStats.collectedTotal.toLocaleString()}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-border bg-card p-4">
                        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Today&apos;s Due</p>
                        <p className="mt-1 font-mono text-2xl font-extrabold text-destructive">৳{todayStats.dueTotal.toLocaleString()}</p>
                    </div>
                </div>

                {/* POS Workspace */}
                <div className="grid gap-5 lg:grid-cols-12">
                    {/* Left: Product Picker */}
                    <Card className="border-border bg-card shadow-xs lg:col-span-7">
                        <CardHeader className="space-y-3 p-5">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <CardTitle className="text-lg font-extrabold">Select Parts / Items</CardTitle>
                                    <CardDescription className="text-xs">Click any item to add to counter bill.</CardDescription>
                                </div>
                                <div className="relative w-full sm:w-64">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search name, SKU, brand..."
                                        className="h-9 pl-9 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Quick Custom / Labor Item */}
                            <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-3 sm:flex-row">
                                <Input
                                    value={customName}
                                    onChange={(e) => setCustomName(e.target.value)}
                                    placeholder="Custom service / labor (e.g. Oil Change Labor)"
                                    className="h-8 flex-1 bg-background text-xs"
                                />
                                <Input
                                    type="number"
                                    min={0}
                                    value={customPrice}
                                    onChange={(e) => setCustomPrice(e.target.value)}
                                    placeholder="৳ Price"
                                    className="h-8 w-full bg-background font-mono text-xs sm:w-28"
                                />
                                <Button type="button" size="sm" variant="secondary" onClick={addCustomItemToCart} className="h-8 gap-1 px-3 text-xs">
                                    <Plus className="h-3.5 w-3.5" />
                                    Add
                                </Button>
                            </div>
                        </CardHeader>
                        <Separator />
                        <CardContent className="p-5">
                            <div className="grid max-h-[430px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
                                {filteredProducts.map((product) => {
                                    const stock = product.stockQty ?? 0;
                                    return (
                                        <button
                                            key={product.slug}
                                            type="button"
                                            disabled={stock <= 0}
                                            onClick={() => addProductToCart(product)}
                                            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 text-left transition-all hover:border-primary/40 hover:bg-muted/20 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <div className="min-w-0 space-y-0.5">
                                                <p className="truncate text-sm font-bold text-foreground">{product.name}</p>
                                                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                                    <span className="font-mono">{product.sku}</span>
                                                    <span>•</span>
                                                    <span className={stock <= 5 ? 'font-bold text-amber-600' : ''}>
                                                        Stock: {stock}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="shrink-0 font-mono text-sm font-extrabold text-primary">{product.price}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Right: Active Cart & Checkout */}
                    <Card className="border-border bg-card shadow-xs lg:col-span-5">
                        <CardHeader className="p-5 pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2 text-lg font-extrabold">
                                    <ShoppingCart className="h-4 w-4 text-primary" />
                                    Counter Bill ({cart.length})
                                </CardTitle>
                                {cart.length > 0 && (
                                    <Button type="button" variant="ghost" size="sm" onClick={() => setCart([])} className="h-7 px-2 text-xs text-destructive">
                                        Clear
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <Separator />
                        <CardContent className="p-5">
                            <form onSubmit={completeSale} className="space-y-4">
                                {cart.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-border py-10 text-center text-xs text-muted-foreground">
                                        Cart is empty. Click products on the left to start billing.
                                    </div>
                                ) : (
                                    <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                                        {cart.map((item) => (
                                            <div key={item.key} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/20 p-2.5">
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-xs font-bold text-foreground">{item.itemName}</p>
                                                    <div className="mt-1 flex items-center gap-1.5">
                                                        <span className="text-[11px] text-muted-foreground">৳</span>
                                                        <Input
                                                            type="number"
                                                            min={0}
                                                            value={item.unitPrice}
                                                            onChange={(e) => updateCartPrice(item.key, Number(e.target.value) || 0)}
                                                            className="h-6 w-20 bg-background px-1.5 font-mono text-xs"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button type="button" size="icon" variant="outline" className="h-7 w-7" onClick={() => updateCartQty(item.key, -1)}>
                                                        <Minus className="h-3 w-3" />
                                                    </Button>
                                                    <span className="w-6 text-center font-mono text-xs font-bold">{item.quantity}</span>
                                                    <Button type="button" size="icon" variant="outline" className="h-7 w-7" onClick={() => updateCartQty(item.key, 1)}>
                                                        <Plus className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                                <span className="w-16 text-right font-mono text-xs font-extrabold text-primary">
                                                    ৳{(item.unitPrice * item.quantity).toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Customer Name</Label>
                                        <Input
                                            value={customerName}
                                            onChange={(e) => setCustomerName(e.target.value)}
                                            placeholder="Walk-in Customer"
                                            className="h-9 text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Phone (Optional)</Label>
                                        <Input
                                            value={customerPhone}
                                            onChange={(e) => setCustomerPhone(e.target.value)}
                                            placeholder="01XXXXXXXXX"
                                            className="h-9 text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-3">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Discount (৳)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={discount}
                                            onChange={(e) => setDiscount(e.target.value)}
                                            className="h-9 font-mono text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Payment</Label>
                                        <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as typeof paymentMethod)}>
                                            <SelectTrigger className="h-9 text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="cash">Cash</SelectItem>
                                                <SelectItem value="bkash">bKash</SelectItem>
                                                <SelectItem value="nagad">Nagad</SelectItem>
                                                <SelectItem value="bank">Bank</SelectItem>
                                                <SelectItem value="due">Full Due</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Paid (৳)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={totalAmount}
                                            disabled={paymentMethod === 'due'}
                                            value={paymentMethod === 'due' ? '0' : paidAmount}
                                            onChange={(e) => setPaidAmount(e.target.value)}
                                            placeholder={String(totalAmount)}
                                            className="h-9 font-mono text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 rounded-xl border border-border bg-muted/30 p-3 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span className="font-mono font-semibold">৳{subtotal.toLocaleString()}</span>
                                    </div>
                                    {discountNum > 0 && (
                                        <div className="flex justify-between text-emerald-600">
                                            <span>Discount</span>
                                            <span className="font-mono font-semibold">-৳{discountNum.toLocaleString()}</span>
                                        </div>
                                    )}
                                    <Separator />
                                    <div className="flex justify-between text-sm font-extrabold">
                                        <span>Net Payable</span>
                                        <span className="font-mono text-primary">৳{totalAmount.toLocaleString()}</span>
                                    </div>
                                </div>

                                <Button type="submit" disabled={submitting || cart.length === 0} className="h-10 w-full gap-2 rounded-full font-bold">
                                    <Receipt className="h-4 w-4" />
                                    <span>{submitting ? 'Processing...' : `Complete Sale (৳${totalAmount.toLocaleString()})`}</span>
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent POS Invoices */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="p-5 pb-3">
                        <CardTitle className="text-lg font-extrabold">Recent POS Invoices ({recentInvoices.length})</CardTitle>
                    </CardHeader>
                    <Separator />
                    <CardContent className="p-5">
                        {recentInvoices.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">No POS invoices recorded yet.</p>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {recentInvoices.map((inv) => (
                                    <div key={inv.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs font-bold text-primary">{inv.invoiceCode}</span>
                                                <span className="font-bold text-foreground">{inv.customerName}</span>
                                                {inv.customerPhone && <span className="text-xs text-muted-foreground">({inv.customerPhone})</span>}
                                                <Badge variant={inv.paymentStatus === 'paid' ? 'default' : inv.paymentStatus === 'partial' ? 'secondary' : 'destructive'} className="text-[10px] capitalize">
                                                    {inv.paymentStatus}
                                                </Badge>
                                                <Badge variant="outline" className="text-[10px] uppercase">
                                                    {inv.paymentMethod}
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {inv.items.length} item(s) • Total: <strong className="text-foreground">৳{inv.totalAmount.toLocaleString()}</strong> • Paid:{' '}
                                                <strong className="text-emerald-600">৳{inv.paidAmount.toLocaleString()}</strong>
                                                {inv.dueAmount > 0 && (
                                                    <>
                                                        {' '}• Due: <strong className="text-destructive">৳{inv.dueAmount.toLocaleString()}</strong>
                                                    </>
                                                )}
                                                {' '}• {inv.createdAt}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            {inv.dueAmount > 0 && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        router.patch(`/admin/pos/${inv.id}/payment`, { paid_amount: inv.totalAmount }, { preserveScroll: true })
                                                    }
                                                    className="h-8 gap-1 text-xs"
                                                >
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                                    Mark Paid
                                                </Button>
                                            )}
                                            <Button type="button" size="sm" variant="secondary" onClick={() => setReceiptInvoice(inv)} className="h-8 gap-1 text-xs">
                                                <Printer className="h-3.5 w-3.5" />
                                                Receipt
                                            </Button>
                                            <Button type="button" size="icon" variant="destructive" className="h-8 w-8" onClick={() => setDeleteTarget(inv)}>
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Printable Receipt Modal */}
            <Dialog open={Boolean(receiptInvoice)} onOpenChange={(open) => !open && setReceiptInvoice(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Invoice {receiptInvoice?.invoiceCode}</DialogTitle>
                        <DialogDescription>Bismillah Automobile — Porabari Bazar, Gazipur</DialogDescription>
                    </DialogHeader>
                    {receiptInvoice && (
                        <div className="space-y-3 rounded-xl border border-border p-4 text-xs">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Customer:</span>
                                <span className="font-bold">{receiptInvoice.customerName}</span>
                            </div>
                            {receiptInvoice.customerPhone && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Phone:</span>
                                    <span className="font-mono">{receiptInvoice.customerPhone}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Date:</span>
                                <span>{receiptInvoice.createdAt}</span>
                            </div>
                            <Separator />
                            <div className="space-y-1.5">
                                {receiptInvoice.items.map((item) => (
                                    <div key={item.id} className="flex justify-between">
                                        <span>
                                            {item.itemName} × {item.quantity}
                                        </span>
                                        <span className="font-mono font-semibold">৳{item.lineTotal.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                            <Separator />
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-mono">৳{receiptInvoice.subtotal.toLocaleString()}</span>
                            </div>
                            {receiptInvoice.discount > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <span>Discount</span>
                                    <span className="font-mono">-৳{receiptInvoice.discount.toLocaleString()}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-sm font-extrabold">
                                <span>Total</span>
                                <span className="font-mono text-primary">৳{receiptInvoice.totalAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Paid ({receiptInvoice.paymentMethod.toUpperCase()})</span>
                                <span className="font-mono font-semibold">৳{receiptInvoice.paidAmount.toLocaleString()}</span>
                            </div>
                            {receiptInvoice.dueAmount > 0 && (
                                <div className="flex justify-between font-bold text-destructive">
                                    <span>Due</span>
                                    <span className="font-mono">৳{receiptInvoice.dueAmount.toLocaleString()}</span>
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setReceiptInvoice(null)}>
                            Close
                        </Button>
                        <Button type="button" onClick={() => window.print()} className="gap-1.5">
                            <Printer className="h-4 w-4" />
                            Print Receipt
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete POS Invoice</DialogTitle>
                        <DialogDescription>
                            Delete <strong>{deleteTarget?.invoiceCode}</strong>? Stock quantities will be restored automatically.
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
                                router.delete(`/admin/pos/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete &amp; Restore Stock
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
