import { BookingProcessStepper } from '@/components/booking/booking-process-stepper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { clearBookingIntent, matchesCurrentPath, readBookingIntent, redirectToBookingAuth } from '@/lib/booking-draft';
import {
    OPEN_CART_DRAWER_EVENT,
    clearCart,
    removeFromCart,
    updateCartQuantity,
    useCart,
    type CartItem,
} from '@/lib/cart-store';
import { type SharedData } from '@/types';
import { Link, useForm, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Banknote,
    Check,
    CheckCircle2,
    Copy,
    Loader2,
    Minus,
    Package,
    Plus,
    ShoppingBag,
    ShoppingCart,
    Smartphone,
    Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';

interface PaymentConfig {
    codEnabled: boolean;
    codLabel: string;
    codInstructions: string;
    bkashEnabled: boolean;
    bkashNumber: string;
    bkashAccountType: string;
    bkashInstructions: string;
    nagadEnabled: boolean;
    nagadNumber: string;
    nagadAccountType: string;
    nagadInstructions: string;
    deliveryFee: number;
}

interface OrderConfirmationLine {
    id?: number;
    productId?: number | null;
    productName: string;
    productSku?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
}

interface OrderConfirmation {
    orderCode: string;
    productName: string;
    quantity: number;
    itemCount?: number;
    items?: OrderConfirmationLine[];
    deliveryFee: number;
    totalAmount: number;
    orderStatus?: string;
    paymentMethod: 'cod' | 'bkash' | 'nagad';
    paymentStatus: string;
    paymentTrxId?: string | null;
    trackUrl?: string;
}

interface CartDrawerPageProps extends SharedData {
    paymentConfig?: PaymentConfig;
}

const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
    codEnabled: true,
    codLabel: 'Cash on Delivery',
    codInstructions: 'Pay in cash when our rider delivers or when you pick up at our Porabari Bazar workshop.',
    bkashEnabled: true,
    bkashNumber: '01723-955460',
    bkashAccountType: 'Merchant',
    bkashInstructions: 'Send Money or Make Payment to our bKash number, then enter your bKash number and TrxID below.',
    nagadEnabled: false,
    nagadNumber: '01723-955460',
    nagadAccountType: 'Personal',
    nagadInstructions: 'Send Money to our Nagad number, then enter your Nagad number and TrxID below.',
    deliveryFee: 0,
};

function CartThumb({ item }: { item: CartItem }) {
    const [failed, setFailed] = useState(false);

    if (!item.image || failed) {
        return (
            <div className="bg-muted text-muted-foreground flex size-16 shrink-0 items-center justify-center rounded-xl">
                <Package className="size-6" aria-hidden="true" />
            </div>
        );
    }

    return (
        <img
            src={item.image}
            alt={item.name}
            onError={() => setFailed(true)}
            className="bg-muted size-16 shrink-0 rounded-xl object-cover"
        />
    );
}

export function CartDrawer() {
    const { props } = usePage<CartDrawerPageProps>();
    const user = props.auth?.user;
    const needsEmailVerification = Boolean(user && props.auth?.emailVerificationRequired && !user.email_verified_at);
    const paymentConfig = props.paymentConfig ?? DEFAULT_PAYMENT_CONFIG;

    const { items, itemCount, totalUnits, subtotal } = useCart();

    const [open, setOpen] = useState(false);
    const [step, setStep] = useState<'cart' | 'checkout'>('cart');
    const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
    const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
    const [copiedOrderCode, setCopiedOrderCode] = useState(false);

    const defaultPaymentMethod: 'cod' | 'bkash' | 'nagad' = paymentConfig.codEnabled
        ? 'cod'
        : paymentConfig.bkashEnabled
          ? 'bkash'
          : 'nagad';

    const orderForm = useForm({
        items: [] as Array<{ product_id: number; quantity: number }>,
        customer_name: user?.name ?? '',
        customer_phone: user?.phone ?? '',
        delivery_address: '',
        payment_method: defaultPaymentMethod,
        payment_sender_number: '',
        payment_trx_id: '',
        notes: '',
    });

    const syncUserDefaults = useCallback(() => {
        if (!user) return;
        orderForm.setData((prev) => ({
            ...prev,
            customer_name: prev.customer_name || user.name || '',
            customer_phone: prev.customer_phone || user.phone || '',
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.name, user?.phone]);

    const goToCheckoutStep = useCallback(() => {
        if (items.length === 0) return;

        const cartLabel = itemCount === 1 ? items[0].name : `${itemCount} items in your cart`;

        if (!user) {
            setOpen(false);
            redirectToBookingAuth({ kind: 'cart_checkout', label: cartLabel }, 'login');
            return;
        }

        if (needsEmailVerification) {
            setOpen(false);
            redirectToBookingAuth({ kind: 'cart_checkout', label: cartLabel }, 'verify-email');
            return;
        }

        syncUserDefaults();
        setStep('checkout');
        setOpen(true);
    }, [items, itemCount, user, needsEmailVerification, syncUserDefaults]);

    // Listen for global open-cart-drawer events
    useEffect(() => {
        const handleOpen = (event: Event) => {
            const custom = event as CustomEvent<{ step?: 'cart' | 'checkout' }>;
            const requestedStep = custom.detail?.step ?? 'cart';
            if (requestedStep === 'checkout') {
                goToCheckoutStep();
            } else {
                setStep('cart');
                setOpen(true);
            }
        };

        window.addEventListener(OPEN_CART_DRAWER_EVENT, handleOpen);
        return () => window.removeEventListener(OPEN_CART_DRAWER_EVENT, handleOpen);
    }, [goToCheckoutStep]);

    // Auto-open Cart Checkout right after returning from Login / Register / Google
    useEffect(() => {
        if (!user || needsEmailVerification || items.length === 0) return;
        const intent = readBookingIntent();
        if (intent?.kind === 'cart_checkout' && matchesCurrentPath(intent.returnPath)) {
            clearBookingIntent();
            syncUserDefaults();
            setStep('checkout');
            setOpen(true);
        }
    }, [user, needsEmailVerification, items.length, syncUserDefaults]);

    // Keep user defaults pre-filled whenever auth state updates
    useEffect(() => {
        syncUserDefaults();
    }, [syncUserDefaults]);

    // Reset back to cart step if cart becomes empty while in checkout
    useEffect(() => {
        if (items.length === 0 && step === 'checkout') {
            setStep('cart');
        }
    }, [items.length, step]);

    const deliveryFee = items.length > 0 ? (paymentConfig.deliveryFee ?? 0) : 0;
    const grandTotal = subtotal + deliveryFee;

    const paymentMethods = useMemo(
        () =>
            [
                {
                    value: 'cod' as const,
                    label: paymentConfig.codLabel || 'Cash on Delivery',
                    description: 'Pay on delivery',
                    Icon: Banknote,
                    iconClass: 'bg-primary/10 text-primary',
                    enabled: paymentConfig.codEnabled,
                },
                {
                    value: 'bkash' as const,
                    label: 'bKash',
                    description: paymentConfig.bkashAccountType,
                    Icon: Smartphone,
                    iconClass: 'bg-[#E2136E]/10 text-[#E2136E]',
                    enabled: paymentConfig.bkashEnabled,
                },
                {
                    value: 'nagad' as const,
                    label: 'Nagad',
                    description: paymentConfig.nagadAccountType,
                    Icon: Smartphone,
                    iconClass: 'bg-[#F6921E]/10 text-[#F6921E]',
                    enabled: paymentConfig.nagadEnabled,
                },
            ].filter((method) => method.enabled),
        [paymentConfig],
    );

    const copyAccountNumber = (num: string) => {
        if (!num) return;
        navigator.clipboard?.writeText(num);
        setCopiedNumber(num);
        toast.success(`Copied ${num}`);
        window.setTimeout(() => setCopiedNumber(null), 2000);
    };

    const handleCartCheckoutSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (items.length === 0) return;

        orderForm.transform((data) => ({
            ...data,
            items: items.map((item) => ({
                product_id: item.productId,
                quantity: item.quantity,
            })),
        }));

        orderForm.post('/products/orders', {
            preserveScroll: true,
            onSuccess: (page) => {
                clearCart();
                setOpen(false);
                setStep('cart');
                const flash = (page.props as { flash?: { orderSuccess?: OrderConfirmation } }).flash;
                if (flash?.orderSuccess) {
                    setConfirmation(flash.orderSuccess);
                }
                orderForm.reset('delivery_address', 'payment_sender_number', 'payment_trx_id', 'notes');
            },
            onError: () => {
                toast.error('Please check the checkout details and stock availability.');
            },
        });
    };

    return (
        <>
            <Sheet
                open={open}
                onOpenChange={(nextOpen) => {
                    setOpen(nextOpen);
                    if (!nextOpen) {
                        setStep('cart');
                    }
                }}
            >
                <SheetContent
                    side="right"
                    className="bg-background text-foreground flex h-dvh w-full max-w-[460px] flex-col gap-0 p-0 [&>button:last-child]:top-4 [&>button:last-child]:right-4 [&>button:last-child]:flex [&>button:last-child]:h-10 [&>button:last-child]:w-10 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-xl"
                >
                    <SheetHeader className="border-border/70 shrink-0 border-b px-5 py-4 pr-14 text-left">
                        <div className="flex items-center gap-2.5">
                            {step === 'checkout' && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setStep('cart')}
                                    aria-label="Back to cart"
                                    className="h-8 w-8 rounded-lg"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                            )}
                            <SheetTitle className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
                                <ShoppingCart className="text-primary h-5 w-5" aria-hidden="true" />
                                <span>{step === 'checkout' ? 'Cart Checkout' : 'Shopping Cart'}</span>
                                {totalUnits > 0 && (
                                    <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 font-mono text-xs font-bold">
                                        {totalUnits}
                                    </Badge>
                                )}
                            </SheetTitle>
                        </div>
                        <SheetDescription className="text-xs">
                            {step === 'checkout'
                                ? `Complete delivery & payment for ${itemCount} ${itemCount === 1 ? 'product' : 'products'} in one order.`
                                : 'Add multiple genuine parts and check out together with one delivery fee.'}
                        </SheetDescription>
                    </SheetHeader>

                    {items.length === 0 ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                            <div className="bg-muted flex size-16 items-center justify-center rounded-2xl">
                                <ShoppingBag className="text-muted-foreground size-8" aria-hidden="true" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-foreground text-base font-extrabold">Your cart is empty</p>
                                <p className="text-muted-foreground max-w-xs text-sm">
                                    Browse genuine engine oils, brake pads, spark plugs, and filters to add them to your cart.
                                </p>
                            </div>
                            <Button asChild className="h-11 rounded-xl px-6 font-bold" onClick={() => setOpen(false)}>
                                <Link href="/products">
                                    Browse Products
                                    <ArrowRight className="ml-1.5 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    ) : step === 'cart' ? (
                        <>
                            <div className="flex items-center justify-between border-b border-border/50 bg-muted/30 px-5 py-2.5 text-xs">
                                <span className="text-muted-foreground font-semibold">
                                    {itemCount} {itemCount === 1 ? 'product' : 'products'} · {totalUnits} {totalUnits === 1 ? 'unit' : 'units'}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        clearCart();
                                        toast.success('Cart cleared');
                                    }}
                                    className="text-destructive cursor-pointer font-semibold hover:underline"
                                >
                                    Clear cart
                                </button>
                            </div>

                            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                                {items.map((item) => (
                                    <div
                                        key={item.productId}
                                        className="border-border/70 bg-card flex gap-3.5 rounded-2xl border p-3 shadow-2xs"
                                    >
                                        <Link
                                            href={`/products/${item.slug}`}
                                            onClick={() => setOpen(false)}
                                            className="shrink-0"
                                        >
                                            <CartThumb item={item} />
                                        </Link>

                                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <Link
                                                        href={`/products/${item.slug}`}
                                                        onClick={() => setOpen(false)}
                                                        className="text-foreground hover:text-primary line-clamp-2 text-sm leading-snug font-bold"
                                                    >
                                                        {item.name}
                                                    </Link>
                                                    <p className="text-muted-foreground mt-0.5 truncate text-[11px]">
                                                        {item.brand} · ৳{item.priceNumeric.toLocaleString()} each
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFromCart(item.productId)}
                                                    aria-label={`Remove ${item.name} from cart`}
                                                    className="text-muted-foreground hover:text-destructive -mt-1 -mr-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-between gap-2">
                                                <div className="bg-muted inline-flex items-center rounded-lg p-0.5">
                                                    <button
                                                        type="button"
                                                        aria-label={`Decrease quantity of ${item.name}`}
                                                        onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                                                        className="hover:bg-background flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors"
                                                    >
                                                        <Minus className="h-3.5 w-3.5" />
                                                    </button>
                                                    <span className="min-w-8 text-center font-mono text-xs font-bold tabular-nums">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        aria-label={`Increase quantity of ${item.name}`}
                                                        disabled={item.quantity >= item.stockQty}
                                                        onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                                                        className="hover:bg-background flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                                <p className="text-foreground font-mono text-sm font-extrabold tabular-nums">
                                                    ৳{(item.priceNumeric * item.quantity).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="border-border/70 bg-card shrink-0 space-y-3 border-t px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                                <div className="space-y-1.5 text-sm">
                                    <div className="text-muted-foreground flex items-center justify-between">
                                        <span>Subtotal ({totalUnits} {totalUnits === 1 ? 'item' : 'items'})</span>
                                        <span className="font-mono font-semibold tabular-nums">৳{subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="text-muted-foreground flex items-center justify-between">
                                        <span>Delivery charge</span>
                                        <span className="font-mono font-semibold tabular-nums">
                                            {deliveryFee > 0 ? `৳${deliveryFee.toLocaleString()}` : 'Free'}
                                        </span>
                                    </div>
                                    <Separator className="my-1.5" />
                                    <div className="text-foreground flex items-center justify-between text-base font-extrabold">
                                        <span>Total</span>
                                        <span className="text-primary font-mono tabular-nums">৳{grandTotal.toLocaleString()}</span>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    size="lg"
                                    onClick={goToCheckoutStep}
                                    className="h-12 w-full cursor-pointer rounded-xl text-sm font-bold shadow-none"
                                >
                                    <span>{user ? 'Proceed to Checkout' : 'Sign in to Checkout'}</span>
                                    <ArrowRight className="ml-1.5 h-4 w-4" />
                                </Button>
                                {!user && (
                                    <p className="text-muted-foreground text-center text-[11px]">
                                        Your cart stays saved — sign in once to track your order live.
                                    </p>
                                )}
                            </div>
                        </>
                    ) : (
                        <form onSubmit={handleCartCheckoutSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
                            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
                                {user && (
                                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                        <span className="truncate">
                                            Ordering as <strong>{user.name}</strong> · Live tracking enabled in My Account
                                        </span>
                                    </div>
                                )}

                                {orderForm.errors.items && (
                                    <div
                                        role="alert"
                                        className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold"
                                    >
                                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                        <span>{orderForm.errors.items}</span>
                                    </div>
                                )}

                                {/* Compact Itemized Cart Summary */}
                                <div className="bg-muted/45 border-border/60 space-y-2 rounded-2xl border p-3.5">
                                    <div className="flex items-center justify-between text-xs font-bold">
                                        <span className="text-foreground">Order Items ({itemCount})</span>
                                        <button
                                            type="button"
                                            onClick={() => setStep('cart')}
                                            className="text-primary cursor-pointer font-semibold hover:underline"
                                        >
                                            Edit cart
                                        </button>
                                    </div>
                                    <div className="space-y-1.5 text-xs">
                                        {items.map((item) => (
                                            <div key={item.productId} className="flex items-start justify-between gap-2">
                                                <span className="text-muted-foreground min-w-0 truncate">
                                                    {item.name} × <strong className="text-foreground">{item.quantity}</strong>
                                                </span>
                                                <span className="text-foreground shrink-0 font-mono font-semibold tabular-nums">
                                                    ৳{(item.priceNumeric * item.quantity).toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">Delivery</span>
                                        <span className="font-mono font-semibold">
                                            {deliveryFee > 0 ? `৳${deliveryFee.toLocaleString()}` : 'Free'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm font-extrabold">
                                        <span>Total Payable</span>
                                        <span className="text-primary font-mono tabular-nums">৳{grandTotal.toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* Customer & Delivery Details */}
                                <div className="space-y-3">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="cart-customer-name" className="text-xs font-bold">
                                                Full Name *
                                            </Label>
                                            <Input
                                                id="cart-customer-name"
                                                required
                                                autoComplete="name"
                                                placeholder="Your full name"
                                                value={orderForm.data.customer_name}
                                                onChange={(e) => orderForm.setData('customer_name', e.target.value)}
                                                className="h-11 rounded-xl text-sm"
                                            />
                                            {orderForm.errors.customer_name && (
                                                <p className="text-destructive text-xs font-medium">{orderForm.errors.customer_name}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="cart-customer-phone" className="text-xs font-bold">
                                                Phone Number *
                                            </Label>
                                            <Input
                                                id="cart-customer-phone"
                                                type="tel"
                                                required
                                                autoComplete="tel"
                                                placeholder="017XXXXXXXX"
                                                value={orderForm.data.customer_phone}
                                                onChange={(e) => orderForm.setData('customer_phone', e.target.value)}
                                                className="h-11 rounded-xl text-sm"
                                            />
                                            {orderForm.errors.customer_phone && (
                                                <p className="text-destructive text-xs font-medium">{orderForm.errors.customer_phone}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="cart-delivery-address" className="text-xs font-bold">
                                            Delivery Address *
                                        </Label>
                                        <Input
                                            id="cart-delivery-address"
                                            required
                                            autoComplete="street-address"
                                            placeholder="House, road, area (e.g. Joydebpur, Gazipur)"
                                            value={orderForm.data.delivery_address}
                                            onChange={(e) => orderForm.setData('delivery_address', e.target.value)}
                                            className="h-11 rounded-xl text-sm"
                                        />
                                        {orderForm.errors.delivery_address && (
                                            <p className="text-destructive text-xs font-medium">{orderForm.errors.delivery_address}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="cart-notes" className="text-xs font-bold">
                                            Car Model / Notes <span className="text-muted-foreground font-normal">(Optional)</span>
                                        </Label>
                                        <Input
                                            id="cart-notes"
                                            placeholder="e.g. Toyota Premio 2019, need workshop fitting"
                                            value={orderForm.data.notes}
                                            onChange={(e) => orderForm.setData('notes', e.target.value)}
                                            className="h-11 rounded-xl text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <fieldset className="space-y-2.5">
                                    <legend className="text-xs font-bold">Payment Method</legend>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        {paymentMethods.map(({ value, label, description, Icon, iconClass }) => {
                                            const selected = orderForm.data.payment_method === value;
                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    aria-pressed={selected}
                                                    onClick={() => orderForm.setData('payment_method', value)}
                                                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                                                        selected
                                                            ? 'border-primary bg-primary/[0.06] ring-primary/15 ring-2'
                                                            : 'border-border hover:bg-muted/50'
                                                    }`}
                                                >
                                                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
                                                        <Icon className="size-4" aria-hidden="true" />
                                                    </span>
                                                    <span className="min-w-0 flex-1">
                                                        <span className="text-foreground block truncate text-xs font-bold">{label}</span>
                                                        <span className="text-muted-foreground block truncate text-[11px]">{description}</span>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {orderForm.errors.payment_method && (
                                        <p className="text-destructive text-xs font-medium">{orderForm.errors.payment_method}</p>
                                    )}

                                    {orderForm.data.payment_method === 'cod' && paymentConfig.codInstructions && (
                                        <p className="bg-muted/50 text-muted-foreground rounded-xl px-3.5 py-2.5 text-xs leading-relaxed">
                                            {paymentConfig.codInstructions}
                                        </p>
                                    )}

                                    {(orderForm.data.payment_method === 'bkash' || orderForm.data.payment_method === 'nagad') && (
                                        <div
                                            className={`space-y-3 rounded-2xl border p-3.5 ${
                                                orderForm.data.payment_method === 'bkash'
                                                    ? 'border-[#E2136E]/30 bg-[#E2136E]/[0.04]'
                                                    : 'border-[#F6921E]/35 bg-[#F6921E]/[0.05]'
                                            }`}
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <p className="text-muted-foreground text-[11px] font-semibold">
                                                        {orderForm.data.payment_method === 'bkash' ? 'bKash' : 'Nagad'}{' '}
                                                        {orderForm.data.payment_method === 'bkash'
                                                            ? paymentConfig.bkashAccountType
                                                            : paymentConfig.nagadAccountType}
                                                    </p>
                                                    <p className="font-mono text-base font-extrabold tabular-nums">
                                                        {orderForm.data.payment_method === 'bkash'
                                                            ? paymentConfig.bkashNumber
                                                            : paymentConfig.nagadNumber}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-8 rounded-lg px-3 text-xs font-semibold"
                                                    onClick={() =>
                                                        copyAccountNumber(
                                                            orderForm.data.payment_method === 'bkash'
                                                                ? paymentConfig.bkashNumber
                                                                : paymentConfig.nagadNumber,
                                                        )
                                                    }
                                                >
                                                    {copiedNumber ===
                                                    (orderForm.data.payment_method === 'bkash'
                                                        ? paymentConfig.bkashNumber
                                                        : paymentConfig.nagadNumber) ? (
                                                        <>
                                                            <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                                                            Copied
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="mr-1 h-3.5 w-3.5" />
                                                            Copy
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                            <p className="text-muted-foreground text-xs leading-relaxed">
                                                {orderForm.data.payment_method === 'bkash'
                                                    ? paymentConfig.bkashInstructions
                                                    : paymentConfig.nagadInstructions}
                                            </p>
                                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <Label htmlFor="cart-payment-sender" className="text-xs font-bold">
                                                        Sender Number *
                                                    </Label>
                                                    <Input
                                                        id="cart-payment-sender"
                                                        type="tel"
                                                        required
                                                        placeholder="01XXXXXXXXX"
                                                        value={orderForm.data.payment_sender_number}
                                                        onChange={(e) => orderForm.setData('payment_sender_number', e.target.value)}
                                                        className="bg-background h-10 rounded-xl text-xs"
                                                    />
                                                    {orderForm.errors.payment_sender_number && (
                                                        <p className="text-destructive text-[11px] font-medium">
                                                            {orderForm.errors.payment_sender_number}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="space-y-1">
                                                    <Label htmlFor="cart-payment-trx" className="text-xs font-bold">
                                                        Transaction ID (TrxID) *
                                                    </Label>
                                                    <Input
                                                        id="cart-payment-trx"
                                                        required
                                                        placeholder="e.g. BGH7K92M1X"
                                                        value={orderForm.data.payment_trx_id}
                                                        onChange={(e) => orderForm.setData('payment_trx_id', e.target.value)}
                                                        className="bg-background h-10 rounded-xl font-mono text-xs uppercase"
                                                    />
                                                    {orderForm.errors.payment_trx_id && (
                                                        <p className="text-destructive text-[11px] font-medium">
                                                            {orderForm.errors.payment_trx_id}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </fieldset>
                            </div>

                            <div className="border-border/70 bg-card shrink-0 border-t px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={orderForm.processing}
                                    className="h-12 w-full cursor-pointer rounded-xl text-sm font-bold shadow-none"
                                >
                                    {orderForm.processing && <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />}
                                    {orderForm.processing ? 'Placing order…' : `Confirm Order · ৳${grandTotal.toLocaleString()}`}
                                </Button>
                            </div>
                        </form>
                    )}
                </SheetContent>
            </Sheet>

            {/* Multi-Item Order Confirmation Dialog */}
            <Dialog open={Boolean(confirmation)} onOpenChange={(next) => !next && setConfirmation(null)}>
                <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl border-0 sm:max-w-lg">
                    {confirmation && (
                        <div className="space-y-5 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                                <CheckCircle2 className="h-8 w-8" />
                            </div>
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-center gap-2">
                                    <Badge variant="outline" className="font-mono text-xs font-bold">
                                        Order: {confirmation.orderCode}
                                    </Badge>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                            navigator.clipboard?.writeText(confirmation.orderCode);
                                            setCopiedOrderCode(true);
                                            toast.success(`Copied ${confirmation.orderCode}`);
                                            window.setTimeout(() => setCopiedOrderCode(false), 2000);
                                        }}
                                        className="text-muted-foreground hover:text-foreground h-7 gap-1 rounded-full px-2.5 text-xs"
                                    >
                                        {copiedOrderCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                        <span>{copiedOrderCode ? 'Copied' : 'Copy'}</span>
                                    </Button>
                                </div>
                                <DialogTitle className="text-xl font-black">Order Confirmed!</DialogTitle>
                                <DialogDescription>
                                    All {confirmation.itemCount ?? 1}{' '}
                                    {(confirmation.itemCount ?? 1) === 1 ? 'item is' : 'items are'} logged together under one order.
                                </DialogDescription>
                            </div>

                            <div className="border-border/80 bg-muted/30 rounded-2xl border p-4 text-left">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-foreground inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase">
                                        <Activity className="text-primary h-3.5 w-3.5" />
                                        Live Order Progress
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                        Tracking Active
                                    </span>
                                </div>
                                <BookingProcessStepper kind="order" status={confirmation.orderStatus || 'pending'} compact />
                            </div>

                            <div className="border-border bg-muted/35 space-y-2 rounded-2xl border p-4 text-left text-xs">
                                {confirmation.items && confirmation.items.length > 0 ? (
                                    <div className="space-y-1.5">
                                        {confirmation.items.map((line, idx) => (
                                            <div key={`${line.productId ?? idx}-${line.productName}`} className="flex justify-between gap-2">
                                                <span className="text-foreground font-semibold">
                                                    {line.productName} × {line.quantity}
                                                </span>
                                                <span className="text-foreground shrink-0 font-mono font-bold">
                                                    ৳{line.lineTotal.toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Items</span>
                                        <span className="text-foreground font-semibold">
                                            {confirmation.productName} × {confirmation.quantity}
                                        </span>
                                    </div>
                                )}
                                <Separator />
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Payment Method</span>
                                    <span className="text-foreground font-bold uppercase">
                                        {confirmation.paymentMethod === 'cod' ? 'Cash on Delivery' : confirmation.paymentMethod}
                                    </span>
                                </div>
                                {confirmation.paymentTrxId && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Transaction ID</span>
                                        <span className="text-foreground font-mono font-bold">{confirmation.paymentTrxId}</span>
                                    </div>
                                )}
                                <div className="flex justify-between gap-2 text-sm font-extrabold">
                                    <span>Total</span>
                                    <span className="text-primary font-mono">৳{confirmation.totalAmount.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                                <Button asChild className="h-11 gap-2 rounded-full px-6 font-bold">
                                    <Link
                                        href={
                                            confirmation.trackUrl ||
                                            `/my-account?tab=orders&highlight=${encodeURIComponent(confirmation.orderCode)}`
                                        }
                                        onClick={() => setConfirmation(null)}
                                    >
                                        <Activity className="h-4 w-4" />
                                        <span>Track Live Progress</span>
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button variant="outline" onClick={() => setConfirmation(null)} className="h-11 rounded-full px-5 font-semibold">
                                    Continue Shopping
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
