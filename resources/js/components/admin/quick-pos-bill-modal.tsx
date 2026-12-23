import { type PosReceiptData } from '@/components/admin/pos-receipt-modal';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { calculatePosDiscount, type PosDiscountType } from '@/lib/pos-discount';
import { Link, router } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, ExternalLink, FileText, Mail, Minus, Plus, Receipt, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export type QuickPosSourceType = 'job_card' | 'product_order' | 'rent_booking' | 'booking';
type PaymentMethod = 'cash' | 'bkash' | 'nagad' | 'bank' | 'due';

export interface LinkedPosInvoice extends PosReceiptData {
    id: number;
}

export interface QuickPosLineItem {
    productId: number | null;
    itemType: 'product' | 'service' | 'rental' | 'custom';
    itemName: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    deductStock: boolean;
}

export interface QuickPosBillSource {
    sourceType: QuickPosSourceType;
    sourceId: number;
    referenceCode: string;
    sourceLabel: string;
    subtitle?: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    discount: number;
    alreadyPaid?: boolean;
    items: QuickPosLineItem[];
}

interface EditableLineItem extends QuickPosLineItem {
    key: string;
    priceInput: string;
}

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: 'Cash' },
    { value: 'bkash', label: 'bKash' },
    { value: 'nagad', label: 'Nagad' },
    { value: 'bank', label: 'Bank' },
    { value: 'due', label: 'Due' },
];

interface QuickPosBillModalProps {
    source: QuickPosBillSource | null;
    onClose: () => void;
}

export function QuickPosBillModal({ source, onClose }: QuickPosBillModalProps) {
    const [items, setItems] = useState<EditableLineItem[]>([]);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [emailAutoFilled, setEmailAutoFilled] = useState(false);
    const [sendEmail, setSendEmail] = useState(true);
    const [discountType, setDiscountType] = useState<PosDiscountType>('fixed');
    const [discount, setDiscount] = useState('');
    const [discountPercent, setDiscountPercent] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
    const [paidAmount, setPaidAmount] = useState('');
    const [showNotes, setShowNotes] = useState(false);
    const [notes, setNotes] = useState('');
    const [extraName, setExtraName] = useState('');
    const [extraPrice, setExtraPrice] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const requestRef = useRef(false);

    useEffect(() => {
        if (!source) return;
        setItems(
            source.items.map((item, idx) => ({
                ...item,
                key: `${source.sourceType}-${source.sourceId}-${idx}`,
                priceInput: item.unitPrice > 0 ? String(item.unitPrice) : '',
            })),
        );
        setCustomerName(source.customerName);
        setCustomerPhone(source.customerPhone);
        setCustomerEmail(source.customerEmail);
        setEmailAutoFilled(Boolean(source.customerEmail));
        setSendEmail(true);
        setDiscountType('fixed');
        setDiscount(source.discount > 0 ? String(source.discount) : '');
        setDiscountPercent('');
        setPaymentMethod('cash');
        setPaidAmount('');
        setShowNotes(false);
        setNotes(`Billed against ${source.referenceCode}`);
        setExtraName('');
        setExtraPrice('');
        setSubmitting(false);
        requestRef.current = false;
    }, [source]);

    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const discountInput = discountType === 'percentage' ? discountPercent : discount;
    const discountResult = calculatePosDiscount(subtotal, discountType, discountInput);
    const discountNum = discountResult.amount;
    const totalAmount = Math.max(0, subtotal - discountNum);
    const effectivePaid =
        paymentMethod === 'due'
            ? 0
            : paidAmount === ''
              ? totalAmount
              : Math.min(totalAmount, Math.max(0, Number(paidAmount) || 0));
    const liveDue = Math.max(0, totalAmount - effectivePaid);
    const paymentStatus: 'paid' | 'partial' | 'unpaid' =
        effectivePaid >= totalAmount ? 'paid' : effectivePaid > 0 ? 'partial' : 'unpaid';
    const trimmedEmail = customerEmail.trim();
    const zeroPriceCount = items.filter((item) => item.unitPrice === 0).length;

    const updatePrice = (key: string, raw: string) => {
        const cleaned = raw === '' ? '' : raw.replace(/^0+(?=\d)/, '');
        const numeric = cleaned === '' ? 0 : Math.max(0, Math.floor(Number(cleaned) || 0));
        setItems((prev) => prev.map((item) => (item.key === key ? { ...item, priceInput: cleaned, unitPrice: numeric } : item)));
    };

    const updateQty = (key: string, delta: number) => {
        setItems((prev) =>
            prev
                .map((item) => {
                    if (item.key !== key) return item;
                    const next = item.quantity + delta;
                    return next <= 0 ? null : { ...item, quantity: next };
                })
                .filter((x): x is EditableLineItem => x !== null),
        );
    };

    const addExtraLine = () => {
        const name = extraName.trim();
        if (!name) return;
        const price = Math.max(0, Math.floor(Number(extraPrice) || 0));
        setItems((prev) => [
            ...prev,
            {
                key: `extra-${Date.now()}`,
                productId: null,
                itemType: 'custom',
                itemName: name,
                sku: 'EXTRA',
                unitPrice: price,
                priceInput: price > 0 ? String(price) : '',
                quantity: 1,
                deductStock: false,
            },
        ]);
        setExtraName('');
        setExtraPrice('');
    };

    const submitQuickBill = () => {
        if (!source || requestRef.current) return;
        if (discountResult.error) {
            toast.error(discountResult.error);
            return;
        }
        if (items.length === 0) {
            toast.error('At least one billable item is required.');
            return;
        }
        requestRef.current = true;
        setSubmitting(true);

        router.post(
            '/admin/pos',
            {
                source_type: source.sourceType,
                source_id: source.sourceId,
                return_back: true,
                customer_name: customerName.trim() || 'Walk-in Customer',
                customer_phone: customerPhone.trim() || null,
                customer_email: trimmedEmail || null,
                send_email: Boolean(trimmedEmail) && sendEmail,
                discount_type: discountType,
                discount_value: discountResult.value,
                paid_amount: effectivePaid,
                payment_method: paymentMethod,
                notes: notes.trim() || null,
                items: items.map((item) => ({
                    product_id: item.productId,
                    item_type: item.itemType,
                    item_name: item.itemName,
                    item_sku: item.sku || null,
                    unit_price: item.unitPrice,
                    quantity: item.quantity,
                    deduct_stock: item.deductStock,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => {
                    setSubmitting(false);
                    requestRef.current = false;
                },
            },
        );
    };

    return (
        <Dialog open={Boolean(source)} onOpenChange={(open) => !open && !submitting && onClose()}>
            <DialogContent
                closeDisabled={submitting}
                className="border-border bg-card max-h-[92dvh] w-[calc(100vw-1.5rem)] gap-0 overflow-hidden rounded-2xl p-0 shadow-xl sm:max-w-xl sm:rounded-2xl"
            >
                {/* Compact Theme-Matched Header */}
                <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex items-center justify-between gap-2 border-b bg-gradient-to-r px-4 py-3 pr-11">
                    <div className="flex min-w-0 items-center gap-2">
                        <span className="bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-lg">
                            <Receipt className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <DialogTitle className="text-foreground text-sm font-extrabold tracking-tight">
                                    {source?.alreadyPaid ? 'Generate Official Receipt' : 'Quick POS Bill'}
                                </DialogTitle>
                                {source && (
                                    <Badge variant="outline" className="border-primary/30 bg-card text-primary rounded-md px-1.5 py-0 font-mono text-[10px] font-bold">
                                        {source.referenceCode}
                                    </Badge>
                                )}
                            </div>
                            <DialogDescription className="sr-only">
                                Review items, discount, payment method, and customer email to issue an official POS receipt.
                            </DialogDescription>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                        <Badge
                            variant={paymentStatus === 'paid' ? 'soft' : paymentStatus === 'partial' ? 'secondary' : 'destructive'}
                            className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
                        >
                            {paymentStatus === 'paid' ? 'Paid' : paymentStatus === 'partial' ? 'Partial' : 'Due'}
                        </Badge>
                        {source && (
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                asChild
                                className="bg-card h-7 gap-1 rounded-lg px-2 text-[11px] font-bold"
                                title="Open in full POS counter screen to add inventory parts"
                            >
                                <Link href={`/admin/pos?source_type=${source.sourceType}&source_id=${source.sourceId}`}>
                                    Full POS
                                    <ExternalLink className="h-3 w-3" />
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Compact Scrollable Body */}
                <div className="max-h-[68dvh] space-y-3 overflow-y-auto px-4 py-3 text-xs">
                    {zeroPriceCount > 0 && (
                        <div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-amber-800 dark:text-amber-300">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span className="font-semibold">
                                {zeroPriceCount === 1 ? '1 item has' : `${zeroPriceCount} items have`} ৳0 price — enter the service/item rate before confirming.
                            </span>
                        </div>
                    )}

                    {/* Customer & Email Receipt */}
                    <div className="border-border bg-secondary/35 space-y-2 rounded-xl border p-3">
                        <div className="grid gap-2 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-[11px] font-semibold">Customer</Label>
                                <Input
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="bg-card h-8.5 text-xs font-medium"
                                    placeholder="Walk-in Customer"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[11px] font-semibold">Phone</Label>
                                <Input
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    className="bg-card h-8.5 font-mono text-xs"
                                    placeholder="01XXXXXXXXX"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                                <Label className="flex items-center gap-1 text-[11px] font-semibold">
                                    <Mail className="text-primary h-3 w-3" />
                                    Email (Confirmation &amp; Receipt)
                                </Label>
                                {emailAutoFilled && trimmedEmail && (
                                    <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                        Auto-filled
                                    </span>
                                )}
                            </div>
                            <Input
                                type="email"
                                value={customerEmail}
                                onChange={(e) => {
                                    setCustomerEmail(e.target.value);
                                    setEmailAutoFilled(false);
                                }}
                                placeholder="customer@example.com"
                                className="bg-card h-8.5 text-xs"
                            />
                            {trimmedEmail && (
                                <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                                    <Checkbox checked={sendEmail} onCheckedChange={(checked) => setSendEmail(Boolean(checked))} />
                                    <span>Email official receipt automatically on confirm</span>
                                </label>
                            )}
                        </div>
                    </div>

                    {/* Editable Bill Items */}
                    <div className="border-border overflow-hidden rounded-xl border">
                        <div className="bg-secondary/55 text-muted-foreground flex items-center justify-between border-b px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase">
                            <span>Bill Items ({items.length})</span>
                            <span>Rate / Qty / Total</span>
                        </div>
                        <div className="divide-border/70 divide-y">
                            {items.map((item) => (
                                <div key={item.key} className="space-y-1.5 px-3 py-2">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-foreground text-xs leading-snug font-bold">{item.itemName}</p>
                                            {item.productId && !item.deductStock && (
                                                <span className="text-[10px] text-sky-700 dark:text-sky-400">Linked · stock already deducted</span>
                                            )}
                                        </div>
                                        {items.length > 1 && (
                                            <button
                                                type="button"
                                                aria-label={`Remove ${item.itemName}`}
                                                onClick={() => setItems((prev) => prev.filter((i) => i.key !== item.key))}
                                                className="text-muted-foreground hover:text-destructive rounded p-0.5"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-1">
                                            <span className="text-muted-foreground font-semibold">৳</span>
                                            <Input
                                                type="number"
                                                inputMode="numeric"
                                                min={0}
                                                value={item.priceInput}
                                                placeholder="0"
                                                onChange={(e) => updatePrice(item.key, e.target.value)}
                                                className="h-7.5 w-24 px-2 font-mono text-xs font-semibold"
                                            />
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="outline"
                                                className="h-7 w-7 rounded-lg"
                                                onClick={() => updateQty(item.key, -1)}
                                                disabled={items.length === 1 && item.quantity === 1}
                                            >
                                                <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="w-6 text-center font-mono text-xs font-bold">{item.quantity}</span>
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="outline"
                                                className="h-7 w-7 rounded-lg"
                                                onClick={() => updateQty(item.key, 1)}
                                            >
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                        </div>
                                        <span className="text-primary ml-auto font-mono text-xs font-extrabold tabular-nums">
                                            ৳{(item.unitPrice * item.quantity).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Quick Extra Labor/Charge Adder */}
                        <div className="border-border bg-secondary/35 flex flex-wrap items-center gap-1.5 border-t px-2.5 py-2">
                            <Input
                                value={extraName}
                                onChange={(e) => setExtraName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addExtraLine();
                                    }
                                }}
                                placeholder="+ Add extra charge / labor..."
                                className="bg-card h-8 min-w-0 flex-1 text-xs"
                            />
                            <Input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                value={extraPrice}
                                onChange={(e) => setExtraPrice(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        addExtraLine();
                                    }
                                }}
                                placeholder="৳ Price"
                                className="bg-card h-8 w-24 font-mono text-xs"
                            />
                            <Button type="button" size="sm" variant="secondary" onClick={addExtraLine} className="h-8 gap-1 rounded-lg px-2.5 text-xs font-bold">
                                <Plus className="h-3 w-3" />
                                Add
                            </Button>
                        </div>
                    </div>

                    {/* Discount & Payment */}
                    <div className="grid gap-2.5 sm:grid-cols-2">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                                <Label className="text-[11px] font-semibold">Discount</Label>
                                <ToggleGroup
                                    type="single"
                                    value={discountType}
                                    onValueChange={(v) => {
                                        if (v === 'fixed' || v === 'percentage') setDiscountType(v);
                                    }}
                                    className="bg-secondary/90 border-border/70 gap-0.5 rounded-lg border p-0.5"
                                >
                                    <ToggleGroupItem
                                        value="fixed"
                                        className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-6 rounded-md px-2 text-[11px] font-bold"
                                    >
                                        ৳
                                    </ToggleGroupItem>
                                    <ToggleGroupItem
                                        value="percentage"
                                        className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-6 rounded-md px-2 text-[11px] font-bold"
                                    >
                                        %
                                    </ToggleGroupItem>
                                </ToggleGroup>
                            </div>
                            <div className="relative">
                                <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 font-semibold">
                                    {discountType === 'percentage' ? '%' : '৳'}
                                </span>
                                <Input
                                    type="number"
                                    inputMode={discountType === 'percentage' ? 'decimal' : 'numeric'}
                                    min={0}
                                    max={discountType === 'percentage' ? 100 : undefined}
                                    step={discountType === 'percentage' ? '0.01' : '1'}
                                    value={discountInput}
                                    placeholder="0"
                                    onChange={(e) => {
                                        const raw = e.target.value;
                                        const cleaned = raw === '' ? '' : raw.replace(/^0+(?=\d)/, '');
                                        if (discountType === 'percentage') setDiscountPercent(cleaned);
                                        else setDiscount(cleaned);
                                    }}
                                    className="h-8.5 pl-7 font-mono text-xs font-semibold"
                                />
                            </div>
                            <InputError message={discountResult.error} />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">Paid Amount (৳)</Label>
                            <div className="flex items-center gap-1.5">
                                <Input
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    max={totalAmount}
                                    disabled={paymentMethod === 'due'}
                                    value={paymentMethod === 'due' ? '0' : paidAmount}
                                    onChange={(e) => setPaidAmount(e.target.value)}
                                    placeholder={String(totalAmount)}
                                    className="h-8.5 flex-1 font-mono text-xs font-bold"
                                />
                                {!showNotes && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setShowNotes(true)}
                                        className="h-8.5 gap-1 rounded-lg px-2.5 text-[11px] font-semibold"
                                    >
                                        <FileText className="h-3 w-3" />
                                        Note
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* 1-Tap Payment Method */}
                    <div className="space-y-1">
                        <Label className="text-[11px] font-semibold">Payment Method</Label>
                        <div className="bg-secondary/85 border-border/70 grid grid-cols-5 gap-1 rounded-xl border p-1">
                            {PAYMENT_OPTIONS.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setPaymentMethod(opt.value)}
                                    className={`h-8 rounded-lg text-xs font-bold transition-all ${
                                        paymentMethod === opt.value
                                            ? 'bg-primary text-primary-foreground shadow-xs'
                                            : 'text-foreground/75 hover:bg-card hover:text-foreground'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {showNotes && (
                        <Input
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Invoice note (warranty, vehicle plate, remark...)"
                            className="h-8.5 text-xs"
                        />
                    )}

                    {/* Theme-Matched Totals Box */}
                    <div className="border-primary/20 from-primary/[0.08] via-primary/[0.04] to-secondary/60 space-y-1 rounded-xl border bg-gradient-to-br px-3.5 py-2.5">
                        <div className="text-muted-foreground flex justify-between">
                            <span>Subtotal</span>
                            <span className="text-foreground font-mono font-semibold">৳{subtotal.toLocaleString()}</span>
                        </div>
                        {discountNum > 0 && (
                            <div className="flex justify-between font-semibold text-emerald-600 dark:text-emerald-400">
                                <span>
                                    Discount{discountType === 'percentage' ? ` (${discountResult.value.toLocaleString()}%)` : ''}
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

                {/* Compact Footer */}
                <div className="border-border bg-secondary/35 flex items-center justify-end gap-2 border-t px-4 py-2.5">
                    <Button type="button" variant="outline" disabled={submitting} onClick={onClose} className="h-9 rounded-xl px-3.5 text-xs font-bold">
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        disabled={submitting || items.length === 0 || Boolean(discountResult.error)}
                        onClick={submitQuickBill}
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
                                ? 'Generating...'
                                : trimmedEmail && sendEmail
                                  ? `Confirm & Email · ৳${totalAmount.toLocaleString()}`
                                  : `Confirm Bill · ৳${totalAmount.toLocaleString()}`}
                        </span>
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

interface PosInvoiceEmailModalProps {
    invoice: LinkedPosInvoice | null;
    onClose: () => void;
}

export function PosInvoiceEmailModal({ invoice, onClose }: PosInvoiceEmailModalProps) {
    const [email, setEmail] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (invoice) {
            setEmail(invoice.customerEmail ?? '');
            setSending(false);
        }
    }, [invoice]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!invoice) return;
        setSending(true);
        router.post(
            `/admin/pos/${invoice.id}/email`,
            { customer_email: email.trim() },
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSending(false),
            },
        );
    };

    return (
        <Dialog open={Boolean(invoice)} onOpenChange={(open) => !open && !sending && onClose()}>
            <DialogContent variant="panel" className="sm:max-w-md">
                <DialogHeader className="gap-1.5 space-y-0 pr-7 text-left">
                    <DialogTitle className="text-lg leading-snug font-extrabold tracking-tight">
                        Email Invoice {invoice?.invoiceCode}
                    </DialogTitle>
                    <DialogDescription className="text-sm">
                        Send the official itemized confirmation &amp; billing receipt to the customer.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="quick-invoice-email" className="text-xs font-semibold">
                            Customer Email Address
                        </Label>
                        <Input
                            id="quick-invoice-email"
                            density="comfortable"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="customer@example.com"
                        />
                    </div>
                    <DialogFooter className="gap-2 pt-1">
                        <Button size="comfortable" type="button" variant="outline" disabled={sending} onClick={onClose}>
                            Cancel
                        </Button>
                        <Button size="comfortable" type="submit" disabled={sending} className="gap-1.5">
                            {sending ? <Spinner className="motion-reduce:animate-none" /> : <Send className="h-4 w-4" />}
                            {sending ? 'Sending...' : 'Send Receipt'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
