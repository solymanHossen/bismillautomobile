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
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Banknote,
    Car,
    Check,
    CheckCircle2,
    Copy,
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
import { useState, type FormEvent } from 'react';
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
    paymentMethod: 'cod' | 'bkash' | 'nagad';
    paymentStatus: string;
    paymentTrxId?: string | null;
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
    const product = initialProduct ?? getProductBySlug(slug ?? '');
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [orderDialogOpen, setOrderDialogOpen] = useState(false);
    const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
    const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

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
        customer_name: auth?.user?.name ?? '',
        customer_phone: auth?.user?.phone ?? '',
        delivery_address: '',
        payment_method: defaultPaymentMethod,
        payment_sender_number: '',
        payment_trx_id: '',
        notes: '',
    });

    const subtotal = unitPriceNumeric * orderForm.data.quantity;
    const deliveryFee = paymentConfig.deliveryFee ?? 0;
    const grandTotal = subtotal + deliveryFee;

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
                                        <Button
                                            type="button"
                                            size="lg"
                                            onClick={() => setOrderDialogOpen(true)}
                                            className="h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-none"
                                        >
                                            <ShoppingCart className="size-4" aria-hidden="true" />
                                            Buy now
                                        </Button>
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

                {/* Production Checkout Dialog */}
                <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                    <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl border-0 p-5 sm:max-w-lg sm:p-6 [&>button:last-child]:top-3 [&>button:last-child]:right-3 [&>button:last-child]:flex [&>button:last-child]:size-11 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-full">
                        <DialogHeader className="pr-9 text-left">
                            <DialogTitle className="text-xl font-extrabold tracking-tight">Complete your order</DialogTitle>
                            <DialogDescription>
                                Complete your order for <span className="text-foreground font-semibold">{product.name}</span>.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleOrderSubmit} className="space-y-4">
                            {/* Compact Order Summary + Quantity Stepper */}
                            <div className="bg-muted/45 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
                                <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
                                    <img src={product.image} alt={product.name} className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                                    <div className="min-w-0">
                                        <p className="text-foreground text-sm leading-6 font-bold">{product.name}</p>
                                        <p className="text-primary font-mono text-xs font-semibold">
                                            {product.price} × {orderForm.data.quantity}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-background ring-border/70 flex shrink-0 items-center gap-1 rounded-full p-1 ring-1">
                                    <button
                                        type="button"
                                        onClick={() => orderForm.setData('quantity', Math.max(1, orderForm.data.quantity - 1))}
                                        className="hover:bg-muted focus-visible:ring-ring flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-40"
                                        aria-label="Decrease quantity"
                                        disabled={orderForm.data.quantity <= 1}
                                    >
                                        <Minus className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">
                                        {orderForm.data.quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const maxQty = product.stockQty ?? 100;
                                            orderForm.setData('quantity', Math.min(maxQty, orderForm.data.quantity + 1));
                                        }}
                                        className="hover:bg-muted focus-visible:ring-ring flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-40"
                                        aria-label="Increase quantity"
                                        disabled={orderForm.data.quantity >= (product.stockQty ?? 100)}
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                            {orderForm.errors.quantity && <p className="text-destructive text-xs">{orderForm.errors.quantity}</p>}

                            {/* Customer Details */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="order-customer-name">Full Name</Label>
                                    <Input
                                        id="order-customer-name"
                                        aria-invalid={Boolean(orderForm.errors.customer_name)}
                                        aria-describedby={orderForm.errors.customer_name ? 'order-customer-name-error' : undefined}
                                        autoComplete="name"
                                        className="h-12 rounded-xl text-base"
                                        required
                                        value={orderForm.data.customer_name}
                                        onChange={(e) => orderForm.setData('customer_name', e.target.value)}
                                        placeholder="e.g. Md. Rahim"
                                    />
                                    {orderForm.errors.customer_name && (
                                        <p id="order-customer-name-error" role="alert" className="text-destructive text-xs">
                                            {orderForm.errors.customer_name}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="order-phone">Phone Number</Label>
                                    <Input
                                        id="order-phone"
                                        aria-invalid={Boolean(orderForm.errors.customer_phone)}
                                        aria-describedby={orderForm.errors.customer_phone ? 'order-phone-error' : undefined}
                                        type="tel"
                                        autoComplete="tel"
                                        className="h-12 rounded-xl text-base"
                                        required
                                        value={orderForm.data.customer_phone}
                                        onChange={(e) => orderForm.setData('customer_phone', e.target.value)}
                                        placeholder="01XXXXXXXXX"
                                    />
                                    {orderForm.errors.customer_phone && (
                                        <p id="order-phone-error" role="alert" className="text-destructive text-xs">
                                            {orderForm.errors.customer_phone}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="order-address">Delivery Address / Pickup Location</Label>
                                <textarea
                                    id="order-address"
                                    aria-invalid={Boolean(orderForm.errors.delivery_address)}
                                    aria-describedby={orderForm.errors.delivery_address ? 'order-address-error' : undefined}
                                    required
                                    rows={2}
                                    value={orderForm.data.delivery_address}
                                    onChange={(e) => orderForm.setData('delivery_address', e.target.value)}
                                    placeholder="Full delivery address (or write 'Workshop Pickup - Porabari Bazar')"
                                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex min-h-[64px] w-full rounded-xl border px-3 py-2 text-base shadow-xs outline-none focus-visible:ring-[3px]"
                                />
                                {orderForm.errors.delivery_address && (
                                    <p id="order-address-error" role="alert" className="text-destructive text-xs">
                                        {orderForm.errors.delivery_address}
                                    </p>
                                )}
                            </div>

                            {/* Payment Method Selection (Admin Controlled) */}
                            <div className="space-y-2">
                                <Label>Payment Method</Label>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {paymentConfig.codEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => orderForm.setData('payment_method', 'cod')}
                                            aria-pressed={orderForm.data.payment_method === 'cod'}
                                            className={`focus-visible:ring-ring flex min-h-16 cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 ${
                                                orderForm.data.payment_method === 'cod'
                                                    ? 'border-primary bg-primary/[0.06] ring-primary/30 ring-1'
                                                    : 'border-border bg-card hover:bg-muted/40'
                                            }`}
                                        >
                                            <div className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                                                <Banknote className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-foreground text-sm leading-5 font-bold">
                                                    {paymentConfig.codLabel || 'Cash on Delivery'}
                                                </p>
                                                <p className="text-muted-foreground text-xs">Pay on delivery</p>
                                            </div>
                                        </button>
                                    )}

                                    {paymentConfig.bkashEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => orderForm.setData('payment_method', 'bkash')}
                                            aria-pressed={orderForm.data.payment_method === 'bkash'}
                                            className={`focus-visible:ring-ring flex min-h-16 cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 ${
                                                orderForm.data.payment_method === 'bkash'
                                                    ? 'border-[#E2136E] bg-[#E2136E]/[0.06] ring-1 ring-[#E2136E]/30'
                                                    : 'border-border bg-card hover:bg-muted/40'
                                            }`}
                                        >
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2136E]/10 text-[#E2136E]">
                                                <Smartphone className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-foreground text-sm leading-5 font-bold">bKash</p>
                                                <p className="text-muted-foreground text-xs">{paymentConfig.bkashAccountType}</p>
                                            </div>
                                        </button>
                                    )}

                                    {paymentConfig.nagadEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => orderForm.setData('payment_method', 'nagad')}
                                            aria-pressed={orderForm.data.payment_method === 'nagad'}
                                            className={`focus-visible:ring-ring flex min-h-16 cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 ${
                                                orderForm.data.payment_method === 'nagad'
                                                    ? 'border-[#F6921E] bg-[#F6921E]/[0.06] ring-1 ring-[#F6921E]/30'
                                                    : 'border-border bg-card hover:bg-muted/40'
                                            }`}
                                        >
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F6921E]/10 text-[#F6921E]">
                                                <Smartphone className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-foreground text-sm leading-5 font-bold">Nagad</p>
                                                <p className="text-muted-foreground text-xs">{paymentConfig.nagadAccountType}</p>
                                            </div>
                                        </button>
                                    )}
                                </div>
                                {orderForm.errors.payment_method && <p className="text-destructive text-xs">{orderForm.errors.payment_method}</p>}

                                {/* COD Instructions */}
                                {orderForm.data.payment_method === 'cod' && paymentConfig.codInstructions && (
                                    <div className="bg-muted/40 text-muted-foreground rounded-xl p-3 text-sm leading-6">
                                        {paymentConfig.codInstructions}
                                    </div>
                                )}

                                {/* bKash / Nagad Payment Instructions + TrxID Fields */}
                                {(orderForm.data.payment_method === 'bkash' || orderForm.data.payment_method === 'nagad') && (
                                    <div
                                        className={`space-y-3 rounded-xl border p-3.5 ${
                                            orderForm.data.payment_method === 'bkash'
                                                ? 'border-[#E2136E]/30 bg-[#E2136E]/[0.04]'
                                                : 'border-[#F6921E]/30 bg-[#F6921E]/[0.04]'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div>
                                                <p className="text-foreground text-xs font-bold">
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
                                            <div className="space-y-1">
                                                <Label htmlFor="payment-sender" className="text-xs">
                                                    Your {orderForm.data.payment_method === 'bkash' ? 'bKash' : 'Nagad'} Number
                                                </Label>
                                                <Input
                                                    id="payment-sender"
                                                    aria-invalid={Boolean(orderForm.errors.payment_sender_number)}
                                                    aria-describedby={orderForm.errors.payment_sender_number ? 'payment-sender-error' : undefined}
                                                    type="tel"
                                                    required
                                                    value={orderForm.data.payment_sender_number}
                                                    onChange={(e) => orderForm.setData('payment_sender_number', e.target.value)}
                                                    placeholder="01XXXXXXXXX"
                                                    className="bg-background h-12 rounded-xl text-base"
                                                />
                                                {orderForm.errors.payment_sender_number && (
                                                    <p id="payment-sender-error" role="alert" className="text-destructive text-xs">
                                                        {orderForm.errors.payment_sender_number}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-1">
                                                <Label htmlFor="payment-trx" className="text-xs">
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
                                                    className="bg-background h-12 rounded-xl text-base uppercase"
                                                />
                                                {orderForm.errors.payment_trx_id && (
                                                    <p id="payment-trx-error" role="alert" className="text-destructive text-xs">
                                                        {orderForm.errors.payment_trx_id}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="order-notes">Vehicle Model / Notes (Optional)</Label>
                                <Input
                                    id="order-notes"
                                    aria-invalid={Boolean(orderForm.errors.notes)}
                                    aria-describedby={orderForm.errors.notes ? 'order-notes-error' : undefined}
                                    className="h-12 rounded-xl text-base"
                                    value={orderForm.data.notes}
                                    onChange={(e) => orderForm.setData('notes', e.target.value)}
                                    placeholder="e.g. Toyota Axio 2018"
                                />
                            </div>

                            {/* Total Breakdown */}
                            <div className="bg-muted/40 space-y-3 rounded-2xl p-4 text-sm">
                                <div className="text-muted-foreground flex items-center justify-between">
                                    <span>Subtotal ({orderForm.data.quantity} item)</span>
                                    <span className="text-foreground font-mono font-semibold">৳{subtotal.toLocaleString()}</span>
                                </div>
                                <div className="text-muted-foreground flex items-center justify-between">
                                    <span>Delivery Charge</span>
                                    <span className="text-foreground font-mono font-semibold">
                                        {deliveryFee > 0 ? `৳${deliveryFee.toLocaleString()}` : '৳0'}
                                    </span>
                                </div>
                                <Separator className="my-1" />
                                <div className="text-foreground flex items-center justify-between text-sm font-extrabold">
                                    <span>Total Payable</span>
                                    <span className="text-primary font-mono text-base">৳{grandTotal.toLocaleString()}</span>
                                </div>
                            </div>

                            <DialogFooter className="gap-2">
                                <Button type="button" variant="outline" className="h-12 rounded-xl" onClick={() => setOrderDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={orderForm.processing} className="h-12 rounded-xl px-6">
                                    {orderForm.processing ? 'Placing Order...' : `Confirm Order (৳${grandTotal.toLocaleString()})`}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Order Confirmation Receipt Dialog */}
                <Dialog open={Boolean(confirmation)} onOpenChange={(open) => !open && setConfirmation(null)}>
                    <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-3xl border-0 sm:max-w-md">
                        {confirmation && (
                            <div className="space-y-4 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                                    <CheckCircle2 className="h-8 w-8" />
                                </div>
                                <div className="space-y-1">
                                    <DialogTitle className="text-xl font-black">Order Confirmed!</DialogTitle>
                                    <DialogDescription>
                                        Your order code is <span className="text-primary font-mono font-bold">{confirmation.orderCode}</span>
                                    </DialogDescription>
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
                                    {auth?.user && (
                                        <Button variant="outline" asChild className="h-12 rounded-xl">
                                            <Link href="/my-account?tab=orders">Track in My Account</Link>
                                        </Button>
                                    )}
                                    <Button onClick={() => setConfirmation(null)} className="h-12 rounded-xl">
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
