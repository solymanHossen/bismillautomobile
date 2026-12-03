import { PosReceiptModal } from '@/components/admin/pos-receipt-modal';
import { DataList, DataListEmpty, DataListFooter, DataListRow } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { CheckCircle2, Minus, Plus, Printer, Receipt, Search, ShoppingCart, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
    const [discountPercent, setDiscountPercent] = useState('0');
    const [discountType, setDiscountType] = useState<PosDiscountType>('fixed');
    const saleRequestRef = useRef(false);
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
        if (saleRequestRef.current) return;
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
        setCart((prev) => prev.map((item) => (item.key === key ? { ...item, unitPrice: Math.max(0, newPrice) } : item)));
    };

    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const discountInput = discountType === 'percentage' ? discountPercent : discount;
    const discountResult = calculatePosDiscount(subtotal, discountType, discountInput);
    const discountNum = discountResult.amount;
    const totalAmount = Math.max(0, subtotal - discountNum);
    const effectivePaid = paymentMethod === 'due' ? 0 : paidAmount === '' ? totalAmount : Math.min(totalAmount, Math.max(0, Number(paidAmount) || 0));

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
                customer_name: customerName.trim() || 'Walk-in Customer',
                customer_phone: customerPhone.trim() || null,
                discount_type: discountType,
                discount_value: discountResult.value,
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="POS (Counter Sale)" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 sm:flex-1">
                        <DashboardPageTitle>Counter sale</DashboardPageTitle>
                        <DashboardPageDescription>Build a bill, collect payment and keep every sale in one place.</DashboardPageDescription>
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

                {/* POS Workspace */}
                <section aria-label="Counter sale workspace" className="@container/pos min-w-0">
                    <div className="grid min-w-0 items-start gap-5 @5xl/pos:grid-cols-12">
                        {/* Left: Product Picker */}
                        <Card variant="panel" className="@container/picker overflow-hidden @5xl/pos:col-span-7">
                            <CardHeader className="gap-2 space-y-0 p-6">
                                <div className="flex min-w-0 flex-col gap-4 @xl/picker:flex-row @xl/picker:items-center @xl/picker:justify-between">
                                    <div className="min-w-0">
                                        <CardTitle className="text-lg leading-normal font-bold tracking-tight">Select Parts / Items</CardTitle>
                                        <CardDescription className="text-sm leading-7">Click any item to add to counter bill.</CardDescription>
                                    </div>
                                    <div className="relative w-full @xl/picker:w-64 @xl/picker:shrink-0">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            density="comfortable"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder="Search name, SKU, brand..."
                                            className="pl-9"
                                        />
                                    </div>
                                </div>

                                {/* Quick Custom / Labor Item */}
                                <div className="border-border bg-muted/30 flex min-w-0 flex-col gap-2 rounded-xl border p-3 @lg/picker:flex-row @lg/picker:items-center">
                                    <Input
                                        density="comfortable"
                                        value={customName}
                                        onChange={(e) => setCustomName(e.target.value)}
                                        placeholder="Custom service / labor (e.g. Oil Change Labor)"
                                        className="min-w-0 flex-1"
                                    />
                                    <Input
                                        density="comfortable"
                                        type="number"
                                        min={0}
                                        value={customPrice}
                                        onChange={(e) => setCustomPrice(e.target.value)}
                                        placeholder="৳ Price"
                                        className="w-full font-mono @lg/picker:w-28 @lg/picker:shrink-0"
                                    />
                                    <Button type="button" size="comfortable" variant="secondary" onClick={addCustomItemToCart} className="gap-1">
                                        <Plus className="h-3.5 w-3.5" />
                                        Add
                                    </Button>
                                </div>
                            </CardHeader>
                            <Separator />
                            <CardContent className="p-5">
                                {filteredProducts.length === 0 ? (
                                    <DataListEmpty>No items match your search.</DataListEmpty>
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
                                )}
                            </CardContent>
                        </Card>

                        {/* Right: Active Cart & Checkout */}
                        <Card variant="panel" className="@container/checkout overflow-hidden @5xl/pos:col-span-5">
                            <CardHeader className="gap-2 space-y-0 p-6">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2 text-lg leading-normal font-bold tracking-tight">
                                        <ShoppingCart className="text-primary h-4 w-4" />
                                        Counter Bill ({cart.length})
                                    </CardTitle>
                                    {cart.length > 0 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="comfortable"
                                            disabled={submitting}
                                            onClick={() => setCart([])}
                                            className="text-destructive"
                                        >
                                            Clear
                                        </Button>
                                    )}
                                </div>
                            </CardHeader>
                            <Separator />
                            <CardContent className="p-0">
                                <form onSubmit={completeSale} aria-busy={submitting}>
                                    <fieldset disabled={submitting} className="min-w-0">
                                        {cart.length === 0 ? (
                                            <DataListEmpty>Cart is empty. Click products on the left to start billing.</DataListEmpty>
                                        ) : (
                                            <DataList className="max-h-56 overflow-y-auto">
                                                {cart.map((item) => (
                                                    <DataListRow key={item.key} className="space-y-3">
                                                        <p className="text-foreground text-sm leading-6 font-bold break-words">{item.itemName}</p>
                                                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                                                            <div className="flex shrink-0 items-center gap-1.5">
                                                                <span className="text-muted-foreground text-sm">৳</span>
                                                                <Input
                                                                    density="comfortable"
                                                                    type="number"
                                                                    min={0}
                                                                    value={item.unitPrice}
                                                                    onChange={(e) => updateCartPrice(item.key, Number(e.target.value) || 0)}
                                                                    className="w-20 font-mono"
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
                                            <div className="grid min-w-0 gap-3 @sm/checkout:grid-cols-2">
                                                <div className="space-y-1">
                                                    <Label className="text-sm leading-6 font-semibold">Customer Name</Label>
                                                    <Input
                                                        density="comfortable"
                                                        value={customerName}
                                                        onChange={(e) => setCustomerName(e.target.value)}
                                                        placeholder="Walk-in Customer"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-sm leading-6 font-semibold">Phone (Optional)</Label>
                                                    <Input
                                                        density="comfortable"
                                                        value={customerPhone}
                                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                                        placeholder="01XXXXXXXXX"
                                                    />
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
                                            </div>

                                            <Button
                                                size="comfortable"
                                                type="submit"
                                                disabled={submitting || cart.length === 0 || Boolean(discountResult.error)}
                                                className="w-full gap-2"
                                            >
                                                {submitting ? <Spinner className="motion-reduce:animate-none" /> : <Receipt className="h-4 w-4" />}
                                                <span>{submitting ? 'Processing...' : `Complete Sale (৳${totalAmount.toLocaleString()})`}</span>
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
                                {recentInvoices.map((inv) => (
                                    <DataListRow key={inv.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-primary font-mono text-sm font-bold">{inv.invoiceCode}</span>
                                                <span className="text-foreground font-bold">{inv.customerName}</span>
                                                {inv.customerPhone && <span className="text-muted-foreground text-sm">({inv.customerPhone})</span>}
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
                                                )}{' '}
                                                • {inv.createdAt}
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
                                ))}
                            </DataList>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* Printable Receipt Modal */}
            <PosReceiptModal invoice={receiptInvoice} onClose={() => setReceiptInvoice(null)} />

            {/* Delete Confirmation */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete POS Invoice</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Delete <strong>{deleteTarget?.invoiceCode}</strong>? Stock quantities will be restored automatically.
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
                            Delete &amp; Restore Stock
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
