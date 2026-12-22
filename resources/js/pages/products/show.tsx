import { BookingProcessStepper } from '@/components/booking/booking-process-stepper';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
import { ProductCard } from '@/components/products/product-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AUTO_PRODUCTS, getProductBySlug, type AutoProduct } from '@/data/products';
import { clearBookingIntent, matchesCurrentPath, readBookingIntent, redirectToBookingAuth } from '@/lib/booking-draft';
import { addToCart, openCartDrawer, useCart } from '@/lib/cart-store';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Banknote,
    Car,
    Check,
    CheckCircle2,
    Copy,
    Loader2,
    MapPin,
    Minus,
    Package,
    Phone,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Smartphone,
    Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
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

interface OrderConfirmation {
    orderCode: string;
    productName: string;
    quantity: number;
    deliveryFee: number;
    totalAmount: number;
    orderStatus?: string;
    paymentMethod: 'cod' | 'bkash' | 'nagad';
    paymentStatus: string;
    paymentTrxId?: string | null;
    trackUrl?: string;
}

interface ProductShowProps {
    slug?: string;
    product?: AutoProduct & { priceNumeric?: number };
    relatedProducts?: AutoProduct[];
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

function ProductPhoto({ src, name, priority = false }: { src: string; name: string; priority?: boolean }) {
    const [failed, setFailed] = useState(false);
    if (!src || failed) {
        return (
            <div
                role="img"
                aria-label={`${name}: image unavailable`}
                className="text-muted-foreground flex size-full flex-col items-center justify-center gap-3 text-sm"
            >
                <Package className="size-9" aria-hidden="true" />
                <span>Image unavailable</span>
            </div>
        );
    }
    return (
        <img
            src={src}
            alt={name}
            width={960}
            height={720}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            onError={() => setFailed(true)}
            className="size-full object-cover object-center"
        />
    );
}

export default function ProductShow({
    slug,
    product: initialProduct,
    relatedProducts: initialRelated,
    paymentConfig = DEFAULT_PAYMENT_CONFIG,
}: ProductShowProps) {
    const { auth } = usePage<SharedData>().props;
    const { getItemQuantity } = useCart();
    const user = auth?.user;
    const needsEmailVerification = Boolean(user && auth?.emailVerificationRequired && !user.email_verified_at);
    const product = initialProduct ?? getProductBySlug(slug ?? '');
    const inCartQty = getItemQuantity(product.id);
    const [selectedQty, setSelectedQty] = useState(1);
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [orderDialogOpen, setOrderDialogOpen] = useState(false);
    const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
    const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
    const [copiedOrderCode, setCopiedOrderCode] = useState(false);

    const defaultPaymentMethod: 'cod' | 'bkash' | 'nagad' = paymentConfig.codEnabled ? 'cod' : paymentConfig.bkashEnabled ? 'bkash' : 'nagad';

    const unitPriceNumeric =
        typeof (product as AutoProduct & { priceNumeric?: number }).priceNumeric === 'number'
            ? (product as AutoProduct & { priceNumeric?: number }).priceNumeric!
            : Number(String(product.price).replace(/[^0-9]/g, '')) || 0;

    const relatedProducts = initialRelated ?? AUTO_PRODUCTS.filter((p) => p.slug !== product.slug);
    const gallery = product.gallery.length ? product.gallery : [product.image];
    const activeImage = gallery[activeImgIdx] ?? gallery[0];
    const canOrder = Boolean(product.id) && product.stockStatus !== 'Out of Stock';
    const stockColor =
        product.stockStatus === 'Out of Stock'
            ? 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
            : product.stockStatus === 'Limited Stock'
              ? 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
              : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';

    const orderForm = useForm({
        product_id: product.id ?? 0,
        quantity: 1,
        customer_name: user?.name ?? '',
        customer_phone: user?.phone ?? '',
        delivery_address: '',
        payment_method: defaultPaymentMethod,
        payment_sender_number: '',
        payment_trx_id: '',
        notes: '',
    });

    const openAuthenticatedCheckout = useCallback(() => {
        orderForm.setData((prev) => ({
            ...prev,
            quantity: selectedQty,
            customer_name: prev.customer_name || user?.name || '',
            customer_phone: prev.customer_phone || user?.phone || '',
        }));
        setOrderDialogOpen(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedQty, user?.name, user?.phone]);

    const handleAddToCartClick = () => {
        const result = addToCart(product, selectedQty);
        if (!result.added) {
            toast.error(result.reason ?? 'Could not add item to cart.');
            return;
        }
        toast.success(`${product.name} (${selectedQty}) added to cart`, {
            action: {
                label: 'View Cart',
                onClick: () => openCartDrawer('cart'),
            },
        });
    };

    const handleBuyNowClick = () => {
        if (!user) {
            redirectToBookingAuth({ kind: 'product_order', productSlug: product.slug, label: product.name }, 'login');
            return;
        }
        if (needsEmailVerification) {
            redirectToBookingAuth({ kind: 'product_order', productSlug: product.slug, label: product.name }, 'verify-email');
            return;
        }
        openAuthenticatedCheckout();
    };

    // Automatically re-open checkout modal with pre-filled info right after returning from Login / Register / Google
    useEffect(() => {
        if (!user || needsEmailVerification || orderDialogOpen || !canOrder) return;
        const intent = readBookingIntent();
        if (intent?.kind === 'product_order' && matchesCurrentPath(intent.returnPath)) {
            clearBookingIntent();
            openAuthenticatedCheckout();
        }
    }, [user, needsEmailVerification, orderDialogOpen, canOrder, openAuthenticatedCheckout]);

    // Keep logged-in customer details synced by default
    useEffect(() => {
        if (!user) return;
        orderForm.setData((prev) => ({
            ...prev,
            customer_name: prev.customer_name || user.name || '',
            customer_phone: prev.customer_phone || user.phone || '',
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id, user?.name, user?.phone]);

    const subtotal = unitPriceNumeric * orderForm.data.quantity;
    const deliveryFee = paymentConfig.deliveryFee ?? 0;
    const grandTotal = subtotal + deliveryFee;

    const paymentMethods = [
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
    ].filter((method) => method.enabled);

    const copyAccountNumber = (num: string) => {
        if (!num) return;
        navigator.clipboard?.writeText(num);
        setCopiedNumber(num);
        toast.success(`Copied ${num}`);
        setTimeout(() => setCopiedNumber(null), 2000);
    };

    const handleOrderSubmit = (e: FormEvent) => {
        e.preventDefault();
        orderForm.transform((data) => ({
            ...data,
            product_id: product.id ?? 0,
        }));
        orderForm.post('/products/orders', {
            preserveScroll: true,
            onSuccess: (page) => {
                setOrderDialogOpen(false);
                const flash = (page.props as { flash?: { orderSuccess?: OrderConfirmation } }).flash;
                if (flash?.orderSuccess) {
                    setConfirmation(flash.orderSuccess);
                }
                orderForm.reset('delivery_address', 'payment_sender_number', 'payment_trx_id', 'notes');
                orderForm.setData('quantity', 1);
            },
            onError: () => {
                toast.error('Please check the checkout details and try again.');
            },
        });
    };

    const handleSelectBookingMode = (mode: 'workshop' | 'rental' = 'workshop', preset?: string) => {
        openQuickBooking(mode, preset);
    };

    return (
        <>
            <Head>
                <title>{`${product.name} — Bismillah Automobile Genuine Parts`}</title>
                <meta name="description" content={product.shortDesc} />
            </Head>

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main id="product-detail" className="bg-muted/30 pb-12 sm:pb-16">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <nav aria-label="Breadcrumb" className="py-4 sm:py-5">
                            <ol className="text-muted-foreground flex min-w-0 flex-wrap items-center gap-x-2 text-sm leading-6">
                                <li>
                                    <Link
                                        href="/"
                                        className="hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md outline-none focus-visible:ring-2"
                                    >
                                        Home
                                    </Link>
                                </li>
                                <li aria-hidden="true">/</li>
                                <li>
                                    <Link
                                        href="/products"
                                        className="hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-md outline-none focus-visible:ring-2"
                                    >
                                        Products
                                    </Link>
                                </li>
                                <li aria-hidden="true">/</li>
                                <li aria-current="page" className="text-foreground min-w-0 font-semibold break-words">
                                    {product.name}
                                </li>
                            </ol>
                        </nav>

                        <section aria-label="Product overview" className="grid min-w-0 items-start gap-5 lg:grid-cols-2 lg:gap-7">
                            <div className="min-w-0 space-y-3 lg:sticky lg:top-28">
                                <div className="bg-card overflow-hidden rounded-3xl p-3 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] sm:p-4">
                                    <div className="bg-muted relative aspect-[4/3] overflow-hidden rounded-2xl">
                                        <ProductPhoto key={activeImage} src={activeImage} name={product.name} priority />
                                        <Badge className="bg-card/95 text-foreground absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full border-0 px-3 py-1.5 text-xs font-semibold">
                                            {product.brand}
                                        </Badge>
                                    </div>
                                    {gallery.length > 1 && (
                                        <div role="group" aria-label="Product images" className="mt-3 flex gap-3 overflow-x-auto p-1">
                                            {gallery.map((image, index) => (
                                                <button
                                                    key={`${image}-${index}`}
                                                    type="button"
                                                    aria-label={`View product image ${index + 1}`}
                                                    aria-pressed={activeImgIdx === index}
                                                    onClick={() => setActiveImgIdx(index)}
                                                    className={`focus-visible:ring-ring relative aspect-[4/3] w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-24 ${activeImgIdx === index ? 'ring-primary ring-2 ring-offset-2' : 'opacity-65 hover:opacity-100'}`}
                                                >
                                                    <ProductPhoto key={image} src={image} name={`${product.name}, view ${index + 1}`} />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-muted-foreground mt-3 px-1 text-xs leading-5" aria-live="polite">
                                        Product images · {Math.min(activeImgIdx + 1, gallery.length)} / {gallery.length}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-card min-w-0 rounded-3xl p-5 shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] sm:p-7">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-primary text-xs leading-5 font-bold tracking-[0.08em] uppercase">{product.category}</p>
                                    <Badge className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold ${stockColor}`}>
                                        {product.stockStatus}
                                    </Badge>
                                </div>
                                <h1 className="text-foreground mt-4 text-[1.75rem] leading-tight font-extrabold tracking-tight break-words sm:text-4xl">
                                    {product.name}
                                </h1>
                                <p className="text-muted-foreground mt-3 text-sm leading-6 break-words">
                                    {product.brand} <span aria-hidden="true">·</span> SKU: {product.sku}
                                </p>
                                <p className="text-muted-foreground mt-4 text-base leading-7">{product.shortDesc}</p>

                                <div className="border-border/70 mt-6 border-t pt-5">
                                    <p className="text-muted-foreground text-sm">Price</p>
                                    <p className="text-foreground mt-1 text-[2rem] leading-tight font-extrabold tracking-tight tabular-nums">
                                        {product.price}
                                    </p>
                                    <div className="text-muted-foreground mt-3 flex items-start gap-2 text-sm leading-6">
                                        <ShieldCheck className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
                                        <span>{product.warranty}</span>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3">
                                    {canOrder && (
                                        <div className="space-y-3">
                                            <div className="bg-muted/50 flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
                                                <div>
                                                    <p className="text-foreground text-xs font-bold">Quantity</p>
                                                    {typeof product.stockQty === 'number' && (
                                                        <p className="text-muted-foreground text-[11px]">{product.stockQty} available in stock</p>
                                                    )}
                                                </div>
                                                <div className="bg-background inline-flex items-center rounded-xl border border-border/70 p-0.5">
                                                    <button
                                                        type="button"
                                                        aria-label="Decrease quantity"
                                                        disabled={selectedQty <= 1}
                                                        onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                                                        className="hover:bg-muted flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Minus className="size-4" aria-hidden="true" />
                                                    </button>
                                                    <span className="min-w-10 text-center font-mono text-sm font-extrabold tabular-nums">
                                                        {selectedQty}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        aria-label="Increase quantity"
                                                        disabled={selectedQty >= (product.stockQty ?? 100)}
                                                        onClick={() => setSelectedQty((q) => Math.min(product.stockQty ?? 100, q + 1))}
                                                        className="hover:bg-muted flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        <Plus className="size-4" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                                                <Button
                                                    type="button"
                                                    size="lg"
                                                    onClick={handleAddToCartClick}
                                                    className="h-12 w-full cursor-pointer rounded-xl text-sm font-bold shadow-none"
                                                >
                                                    <ShoppingCart className="size-4" aria-hidden="true" />
                                                    {inCartQty > 0 ? `Add to Cart (${inCartQty})` : 'Add to Cart'}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="lg"
                                                    variant="secondary"
                                                    onClick={handleBuyNowClick}
                                                    className="h-12 w-full cursor-pointer rounded-xl text-sm font-bold shadow-none"
                                                >
                                                    Buy Now
                                                    <ArrowRight className="size-4" aria-hidden="true" />
                                                </Button>
                                            </div>

                                            {inCartQty > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => openCartDrawer('cart')}
                                                    className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-500/10 dark:text-emerald-300"
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                                        {inCartQty} {inCartQty === 1 ? 'unit' : 'units'} of this item in your cart
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                                                        View Cart &amp; Checkout
                                                        <ArrowRight className="size-3.5" aria-hidden="true" />
                                                    </span>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
                                        <Button
                                            asChild
                                            size="lg"
                                            variant={canOrder ? 'outline' : 'default'}
                                            className="h-12 rounded-xl text-sm font-semibold shadow-none"
                                        >
                                            <a href="tel:+8801723955460">
                                                <Phone className="size-4" aria-hidden="true" />
                                                Call workshop
                                            </a>
                                        </Button>
                                        <Button
                                            type="button"
                                            size="lg"
                                            variant="outline"
                                            onClick={() => openQuickBooking('workshop')}
                                            className="h-12 cursor-pointer rounded-xl text-sm font-semibold shadow-none"
                                        >
                                            <Wrench className="size-4" aria-hidden="true" />
                                            Book fitment
                                        </Button>
                                    </div>
                                </div>

                                <div className="bg-muted/50 mt-6 rounded-2xl p-4">
                                    <h2 className="flex items-center gap-2 text-sm font-bold">
                                        <Car className="text-primary size-4 shrink-0" aria-hidden="true" />
                                        Compatible vehicles
                                    </h2>
                                    <p className="text-muted-foreground mt-2 text-sm leading-6">{product.compatibility}</p>
                                </div>
                            </div>
                        </section>

                        <section aria-label="Product information" className="mt-6 grid items-start gap-5 lg:grid-cols-2 lg:gap-7">
                            <div className="bg-card min-w-0 rounded-3xl p-5 sm:p-7">
                                <h2 className="text-xl font-extrabold tracking-tight">Product details</h2>
                                <p className="text-muted-foreground mt-4 text-base leading-7">{product.description}</p>
                                {product.specs.length > 0 && (
                                    <dl className="border-border/70 mt-5 divide-y">
                                        {product.specs.map((spec, index) => (
                                            <div key={index} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-2 sm:gap-4">
                                                <dt className="text-muted-foreground text-sm leading-6">{spec.label}</dt>
                                                <dd className="text-sm leading-6 font-semibold break-words">{spec.value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                )}
                            </div>
                            <div className="bg-card min-w-0 rounded-3xl p-5 sm:p-7">
                                <h2 className="text-xl font-extrabold tracking-tight">Highlights &amp; support</h2>
                                <ul className="mt-5 space-y-4">
                                    {product.highlights.map((item, index) => (
                                        <li key={index} className="flex items-start gap-3 text-base leading-7">
                                            <CheckCircle2 className="text-primary mt-1 size-5 shrink-0" aria-hidden="true" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="border-border/70 text-muted-foreground mt-6 flex items-start gap-2 border-t pt-4 text-sm leading-6">
                                    <MapPin className="text-primary mt-1 size-4 shrink-0" aria-hidden="true" />
                                    <span>
                                        Parts counter &amp; installation bay
                                        <br />
                                        <span className="text-foreground font-medium">Porabari Bazar, Gazipur</span>
                                    </span>
                                </div>
                            </div>
                        </section>

                        {relatedProducts.length > 0 && (
                            <section aria-labelledby="related-products-title" className="mt-12 sm:mt-14">
                                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 id="related-products-title" className="text-2xl font-extrabold tracking-tight">
                                            You may also like
                                        </h2>
                                        <p className="text-muted-foreground mt-2 text-base leading-7">Explore more from our catalog.</p>
                                    </div>
                                    <Link
                                        href="/products"
                                        className="bg-card hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold outline-none focus-visible:ring-2"
                                    >
                                        Browse all products
                                    </Link>
                                </div>
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                    {relatedProducts.map((item) => (
                                        <ProductCard key={item.slug} product={item} />
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </main>
                <div id="contact">
                    <Footer />
                </div>

                {/* Product checkout: a wider form with a persistent action bar. */}
                <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                    <DialogContent className="border-border/70 [&>button:last-child]:hover:bg-muted flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl flex-col gap-0 overflow-hidden rounded-3xl p-0 shadow-2xl sm:max-w-5xl sm:rounded-3xl [&>button:last-child]:top-4 [&>button:last-child]:right-4 [&>button:last-child]:flex [&>button:last-child]:size-11 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-full sm:[&>button:last-child]:top-5 sm:[&>button:last-child]:right-5">
                        <DialogHeader className="border-border/70 shrink-0 border-b px-5 py-5 pr-16 text-left sm:px-8 sm:py-6 sm:pr-20">
                            <DialogTitle className="text-2xl leading-tight font-extrabold tracking-[-0.03em] sm:text-[1.75rem]">
                                Complete your order
                            </DialogTitle>
                            <DialogDescription className="text-base leading-6">
                                Add your delivery details and choose how you’d like to pay.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleOrderSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
                            <div className="grid min-h-0 flex-1 overflow-y-auto overscroll-contain md:grid-cols-[minmax(0,1fr)_19rem] lg:grid-cols-[minmax(0,1fr)_22rem]">
                                <aside
                                    aria-labelledby="checkout-summary-title"
                                    className="border-border/70 bg-muted/30 min-w-0 border-b p-5 sm:p-6 md:order-2 md:border-b-0 md:border-l lg:p-7"
                                >
                                    <h3 id="checkout-summary-title" className="text-base font-extrabold tracking-tight">
                                        Order summary
                                    </h3>
                                    <div className="mt-5 flex items-start gap-4">
                                        <div className="border-border/60 bg-card size-20 shrink-0 overflow-hidden rounded-2xl border">
                                            <ProductPhoto src={product.image} name={product.name} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-base leading-6 font-bold break-words">{product.name}</p>
                                            <p className="text-muted-foreground mt-1 text-sm leading-6">{product.price} each</p>
                                        </div>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-3">
                                        <span className="text-muted-foreground text-sm">Quantity</span>
                                        <div
                                            role="group"
                                            aria-label="Order quantity"
                                            className="border-border/70 bg-card flex shrink-0 items-center rounded-xl border p-0.5"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => orderForm.setData('quantity', Math.max(1, orderForm.data.quantity - 1))}
                                                className="hover:bg-muted focus-visible:ring-ring flex size-11 items-center justify-center rounded-lg outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-35"
                                                aria-label="Decrease quantity"
                                                disabled={orderForm.data.quantity <= 1}
                                            >
                                                <Minus className="size-4" aria-hidden="true" />
                                            </button>
                                            <span className="w-8 text-center text-base font-bold tabular-nums" aria-live="polite" aria-atomic="true">
                                                {orderForm.data.quantity}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    orderForm.setData('quantity', Math.min(product.stockQty ?? 100, orderForm.data.quantity + 1))
                                                }
                                                className="hover:bg-muted focus-visible:ring-ring flex size-11 items-center justify-center rounded-lg outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-35"
                                                aria-label="Increase quantity"
                                                disabled={orderForm.data.quantity >= (product.stockQty ?? 100)}
                                            >
                                                <Plus className="size-4" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                    {orderForm.errors.quantity && (
                                        <p role="alert" className="text-destructive mt-2 text-sm">
                                            {orderForm.errors.quantity}
                                        </p>
                                    )}

                                    <dl className="border-border/70 mt-6 space-y-3 border-t pt-5 text-sm">
                                        <div className="flex items-start justify-between gap-3">
                                            <dt className="text-muted-foreground">
                                                Subtotal ({orderForm.data.quantity} {orderForm.data.quantity === 1 ? 'item' : 'items'})
                                            </dt>
                                            <dd className="font-semibold tabular-nums">৳{subtotal.toLocaleString()}</dd>
                                        </div>
                                        <div className="flex items-start justify-between gap-3">
                                            <dt className="text-muted-foreground">Delivery charge</dt>
                                            <dd className="font-semibold tabular-nums">৳{deliveryFee.toLocaleString()}</dd>
                                        </div>
                                        <div className="border-border/70 flex items-center justify-between gap-3 border-t pt-4">
                                            <dt className="text-base font-bold">Total payable</dt>
                                            <dd
                                                className="text-primary text-2xl font-extrabold tracking-tight tabular-nums"
                                                aria-live="polite"
                                                aria-atomic="true"
                                            >
                                                ৳{grandTotal.toLocaleString()}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="border-border/70 text-muted-foreground mt-6 flex items-start gap-2.5 border-t pt-5 text-sm leading-6">
                                        <MapPin className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                        <p>
                                            <span className="text-foreground font-semibold">Workshop pickup available</span>
                                            <br />
                                            Porabari Bazar, Gazipur
                                        </p>
                                    </div>
                                </aside>

                                <div className="min-w-0 space-y-7 p-5 sm:p-6 md:order-1 lg:p-8">
                                    {user && (
                                        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                                            <span>
                                                Ordering as <strong>{user.name}</strong> · Live delivery tracking enabled in My Account
                                            </span>
                                        </div>
                                    )}
                                    <section aria-labelledby="checkout-delivery-title" className="space-y-4">
                                        <h3 id="checkout-delivery-title" className="text-base font-extrabold tracking-tight">
                                            Contact &amp; delivery
                                        </h3>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="order-customer-name">Full name</Label>
                                                <Input
                                                    id="order-customer-name"
                                                    aria-invalid={Boolean(orderForm.errors.customer_name)}
                                                    aria-describedby={orderForm.errors.customer_name ? 'order-customer-name-error' : undefined}
                                                    autoComplete="name"
                                                    className="bg-card h-12 rounded-xl text-base shadow-none md:text-base"
                                                    required
                                                    value={orderForm.data.customer_name}
                                                    onChange={(e) => orderForm.setData('customer_name', e.target.value)}
                                                    placeholder="e.g. Md. Rahim"
                                                />
                                                {orderForm.errors.customer_name && (
                                                    <p id="order-customer-name-error" role="alert" className="text-destructive text-sm">
                                                        {orderForm.errors.customer_name}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="order-phone">Phone number</Label>
                                                <Input
                                                    id="order-phone"
                                                    aria-invalid={Boolean(orderForm.errors.customer_phone)}
                                                    aria-describedby={orderForm.errors.customer_phone ? 'order-phone-error' : undefined}
                                                    type="tel"
                                                    autoComplete="tel"
                                                    className="bg-card h-12 rounded-xl text-base shadow-none md:text-base"
                                                    required
                                                    value={orderForm.data.customer_phone}
                                                    onChange={(e) => orderForm.setData('customer_phone', e.target.value)}
                                                    placeholder="01XXXXXXXXX"
                                                />
                                                {orderForm.errors.customer_phone && (
                                                    <p id="order-phone-error" role="alert" className="text-destructive text-sm">
                                                        {orderForm.errors.customer_phone}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="order-address">Delivery address / pickup location</Label>
                                            <textarea
                                                id="order-address"
                                                aria-invalid={Boolean(orderForm.errors.delivery_address)}
                                                aria-describedby={
                                                    orderForm.errors.delivery_address
                                                        ? 'order-address-hint order-address-error'
                                                        : 'order-address-hint'
                                                }
                                                required
                                                rows={3}
                                                value={orderForm.data.delivery_address}
                                                onChange={(e) => orderForm.setData('delivery_address', e.target.value)}
                                                placeholder="House, road, area and city, or workshop pickup"
                                                className="border-input bg-card placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/30 flex min-h-24 w-full resize-y rounded-xl border px-3 py-3 text-base outline-none focus-visible:ring-[3px]"
                                            />
                                            <p id="order-address-hint" className="text-muted-foreground text-sm leading-6">
                                                Picking up? Enter &ldquo;Workshop pickup — Porabari Bazar&rdquo;.
                                            </p>
                                            {orderForm.errors.delivery_address && (
                                                <p id="order-address-error" role="alert" className="text-destructive text-sm">
                                                    {orderForm.errors.delivery_address}
                                                </p>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="order-notes">
                                                Vehicle model / notes <span className="text-muted-foreground font-normal">(optional)</span>
                                            </Label>
                                            <Input
                                                id="order-notes"
                                                aria-invalid={Boolean(orderForm.errors.notes)}
                                                aria-describedby={orderForm.errors.notes ? 'order-notes-error' : undefined}
                                                className="bg-card h-12 rounded-xl text-base shadow-none md:text-base"
                                                value={orderForm.data.notes}
                                                onChange={(e) => orderForm.setData('notes', e.target.value)}
                                                placeholder="e.g. Toyota Axio 2018"
                                            />
                                            {orderForm.errors.notes && (
                                                <p id="order-notes-error" role="alert" className="text-destructive text-sm">
                                                    {orderForm.errors.notes}
                                                </p>
                                            )}
                                        </div>
                                    </section>

                                    <fieldset
                                        className="min-w-0 space-y-4"
                                        aria-describedby={orderForm.errors.payment_method ? 'order-payment-method-error' : undefined}
                                    >
                                        <legend className="mb-4 text-base font-extrabold tracking-tight">Payment method</legend>
                                        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                                            {paymentMethods.map(({ value, label, description, Icon, iconClass }) => {
                                                const selected = orderForm.data.payment_method === value;
                                                return (
                                                    <button
                                                        key={value}
                                                        type="button"
                                                        onClick={() => orderForm.setData('payment_method', value)}
                                                        aria-pressed={selected}
                                                        className={`focus-visible:ring-ring relative flex min-h-22 items-center gap-3 rounded-2xl border p-3 pr-9 text-left transition-colors outline-none focus-visible:ring-2 ${selected ? 'border-primary/60 bg-primary/5 ring-primary/10 ring-2' : 'border-border/70 bg-card hover:border-primary/30 hover:bg-muted/40'}`}
                                                    >
                                                        <span
                                                            className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                                                            aria-hidden="true"
                                                        >
                                                            <Icon className="size-4" />
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className="block text-sm leading-5 font-bold">{label}</span>
                                                            <span className="text-muted-foreground mt-1 block text-sm leading-5">{description}</span>
                                                        </span>
                                                        <span
                                                            className={`absolute top-3 right-3 flex size-4 items-center justify-center rounded-full border ${selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background'}`}
                                                            aria-hidden="true"
                                                        >
                                                            {selected && <Check className="size-2.5" strokeWidth={3} />}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {orderForm.errors.payment_method && (
                                            <p id="order-payment-method-error" role="alert" className="text-destructive text-sm">
                                                {orderForm.errors.payment_method}
                                            </p>
                                        )}

                                        {orderForm.data.payment_method === 'cod' && paymentConfig.codInstructions && (
                                            <p className="bg-muted/45 text-muted-foreground rounded-xl p-4 text-sm leading-6">
                                                {paymentConfig.codInstructions}
                                            </p>
                                        )}

                                        {/* bKash / Nagad Payment Instructions + TrxID Fields */}
                                        {(orderForm.data.payment_method === 'bkash' || orderForm.data.payment_method === 'nagad') && (
                                            <div
                                                className={`space-y-4 rounded-2xl border p-4 ${
                                                    orderForm.data.payment_method === 'bkash'
                                                        ? 'border-[#E2136E]/30 bg-[#E2136E]/[0.04]'
                                                        : 'border-[#F6921E]/30 bg-[#F6921E]/[0.04]'
                                                }`}
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <p className="text-foreground text-sm font-bold">
                                                            {orderForm.data.payment_method === 'bkash' ? 'bKash' : 'Nagad'}{' '}
                                                            {orderForm.data.payment_method === 'bkash'
                                                                ? paymentConfig.bkashAccountType
                                                                : paymentConfig.nagadAccountType}{' '}
                                                            Number
                                                        </p>
                                                        <p className="text-foreground font-mono text-base font-extrabold">
                                                            {orderForm.data.payment_method === 'bkash'
                                                                ? paymentConfig.bkashNumber
                                                                : paymentConfig.nagadNumber}
                                                        </p>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-11 rounded-xl px-3 text-sm"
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
                                                                Copy Number
                                                            </>
                                                        )}
                                                    </Button>
                                                </div>

                                                <p className="text-muted-foreground text-sm leading-6">
                                                    {orderForm.data.payment_method === 'bkash'
                                                        ? paymentConfig.bkashInstructions
                                                        : paymentConfig.nagadInstructions}
                                                </p>

                                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="payment-sender" className="text-sm">
                                                            Your {orderForm.data.payment_method === 'bkash' ? 'bKash' : 'Nagad'} Number
                                                        </Label>
                                                        <Input
                                                            id="payment-sender"
                                                            aria-invalid={Boolean(orderForm.errors.payment_sender_number)}
                                                            aria-describedby={
                                                                orderForm.errors.payment_sender_number ? 'payment-sender-error' : undefined
                                                            }
                                                            type="tel"
                                                            required
                                                            value={orderForm.data.payment_sender_number}
                                                            onChange={(e) => orderForm.setData('payment_sender_number', e.target.value)}
                                                            placeholder="01XXXXXXXXX"
                                                            className="bg-card h-12 rounded-xl text-base shadow-none md:text-base"
                                                        />
                                                        {orderForm.errors.payment_sender_number && (
                                                            <p id="payment-sender-error" role="alert" className="text-destructive text-sm">
                                                                {orderForm.errors.payment_sender_number}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2">
                                                        <Label htmlFor="payment-trx" className="text-sm">
                                                            Transaction ID (TrxID)
                                                        </Label>
                                                        <Input
                                                            id="payment-trx"
                                                            aria-invalid={Boolean(orderForm.errors.payment_trx_id)}
                                                            aria-describedby={orderForm.errors.payment_trx_id ? 'payment-trx-error' : undefined}
                                                            required
                                                            value={orderForm.data.payment_trx_id}
                                                            onChange={(e) => orderForm.setData('payment_trx_id', e.target.value)}
                                                            placeholder="e.g. BGD9K2M1X4"
                                                            className="bg-card h-12 rounded-xl text-base uppercase shadow-none md:text-base"
                                                        />
                                                        {orderForm.errors.payment_trx_id && (
                                                            <p id="payment-trx-error" role="alert" className="text-destructive text-sm">
                                                                {orderForm.errors.payment_trx_id}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </fieldset>
                                </div>
                            </div>

                            <DialogFooter className="border-border/70 bg-background shrink-0 gap-3 border-t px-5 py-4 sm:items-center sm:justify-between sm:space-x-0 sm:px-8 sm:py-5">
                                <div className="hidden sm:block">
                                    <p className="text-muted-foreground text-sm">Total payable</p>
                                    <p className="mt-0.5 text-lg font-extrabold tabular-nums">৳{grandTotal.toLocaleString()}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="h-12 rounded-xl px-4 text-base sm:px-5"
                                        onClick={() => setOrderDialogOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={orderForm.processing}
                                        className="h-12 min-w-0 flex-1 rounded-xl px-5 text-base font-bold sm:flex-none sm:px-7"
                                    >
                                        {orderForm.processing && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                                        {orderForm.processing ? 'Placing order…' : `Confirm order · ৳${grandTotal.toLocaleString()}`}
                                    </Button>
                                </div>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Order Confirmation Receipt Dialog */}
                <Dialog open={Boolean(confirmation)} onOpenChange={(open) => !open && setConfirmation(null)}>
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
                                        Your order is now logged and tracked live in your account.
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
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Product</span>
                                        <span className="text-foreground font-semibold">
                                            {confirmation.productName} × {confirmation.quantity}
                                        </span>
                                    </div>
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
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Payment Status</span>
                                        <span className="text-primary font-semibold capitalize">{confirmation.paymentStatus.replace('_', ' ')}</span>
                                    </div>
                                    <Separator />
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
            </div>
        </>
    );
}
