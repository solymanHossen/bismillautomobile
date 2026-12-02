import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AUTO_PRODUCTS, type AutoProduct, getProductBySlug } from '@/data/products';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Banknote,
    Car,
    Check,
    CheckCircle2,
    Copy,
    MapPin,
    Minus,
    PackageCheck,
    Phone,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Smartphone,
    Tag,
    Wrench,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { type SharedData } from '@/types';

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

    const defaultPaymentMethod: 'cod' | 'bkash' | 'nagad' = paymentConfig.codEnabled
        ? 'cod'
        : paymentConfig.bkashEnabled
          ? 'bkash'
          : 'nagad';

    const unitPriceNumeric =
        typeof (product as AutoProduct & { priceNumeric?: number }).priceNumeric === 'number'
            ? (product as AutoProduct & { priceNumeric?: number }).priceNumeric!
            : Number(String(product.price).replace(/[^0-9]/g, '')) || 0;

    const relatedProducts =
        initialRelated && initialRelated.length > 0
            ? initialRelated
            : AUTO_PRODUCTS.filter((p) => p.slug !== product.slug);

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
                } else {
                    toast.success('Order placed successfully! Our team will contact you shortly.');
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

                <main>
                    {/* Breadcrumb Bar */}
                    <div className="border-border bg-muted/30 border-b">
                        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <Link
                                    href="/"
                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 font-medium transition-colors"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    <span>Home</span>
                                </Link>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-muted-foreground">Auto Parts</span>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-foreground line-clamp-1 font-semibold">{product.name}</span>
                            </div>

                            <Badge variant="outline" className="border-border text-muted-foreground font-mono text-xs">
                                SKU: {product.sku}
                            </Badge>
                        </div>
                    </div>

                    {/* Product Showcase Section */}
                    <section className="bg-background border-border border-b py-10 sm:py-14">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                                {/* Left: Product Gallery */}
                                <div className="space-y-4 lg:col-span-6">
                                    <div className="border-border bg-muted relative aspect-[4/3] w-full overflow-hidden rounded-2xl border shadow-sm">
                                        <img
                                            src={product.gallery[activeImgIdx] ?? product.image}
                                            alt={product.name}
                                            className="h-full w-full object-cover object-center transition-all duration-300"
                                        />
                                        <div className="absolute top-4 left-4 flex items-center gap-2">
                                            <Badge className="bg-background/90 text-foreground border-border border px-3 py-1 text-xs font-semibold backdrop-blur-md">
                                                {product.brand}
                                            </Badge>
                                            <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold">
                                                {product.stockStatus}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        {product.gallery.map((imgUrl, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => setActiveImgIdx(idx)}
                                                className={`relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                                                    activeImgIdx === idx
                                                        ? 'border-primary ring-primary/20 ring-2'
                                                        : 'border-border opacity-75 hover:opacity-100'
                                                }`}
                                            >
                                                <img
                                                    src={imgUrl}
                                                    alt={`${product.name} view ${idx + 1}`}
                                                    className="h-full w-full object-cover object-center"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Right: Product Details & Purchase / Order Card */}
                                <div className="space-y-6 lg:col-span-6">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-primary h-4 w-1 rounded-full" />
                                            <span className="text-primary text-xs font-semibold tracking-widest uppercase">{product.category}</span>
                                        </div>

                                        <h1 className="text-foreground text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
                                            {product.name}
                                        </h1>

                                        <div className="flex flex-wrap items-center gap-4 pt-1">
                                            <span className="text-primary font-mono text-3xl font-black">{product.price}</span>
                                            <Badge
                                                variant="outline"
                                                className="border-border bg-muted/50 text-foreground gap-1.5 px-3 py-1 font-semibold"
                                            >
                                                <ShieldCheck className="text-primary h-3.5 w-3.5" />
                                                <span>{product.warranty}</span>
                                            </Badge>
                                        </div>

                                        <p className="text-muted-foreground pt-1 text-sm leading-relaxed sm:text-base">{product.description}</p>
                                    </div>

                                    <Separator />

                                    {/* Vehicle Compatibility */}
                                    <div className="bg-muted/40 border-border space-y-1.5 rounded-xl border p-4">
                                        <div className="text-foreground flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
                                            <Car className="text-primary h-4 w-4" />
                                            <span>Compatible Vehicles</span>
                                        </div>
                                        <p className="text-muted-foreground text-sm font-medium">{product.compatibility}</p>
                                    </div>

                                    {/* Technical Specs Grid */}
                                    <div className="grid grid-cols-2 gap-3">
                                        {product.specs.map((spec, idx) => (
                                            <div key={idx} className="bg-card border-border space-y-0.5 rounded-xl border p-3.5">
                                                <div className="text-muted-foreground text-xs">{spec.label}</div>
                                                <div className="text-foreground text-sm font-bold">{spec.value}</div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                                        {product.id && product.stockStatus !== 'Out of Stock' && (
                                            <Button
                                                size="lg"
                                                type="button"
                                                onClick={() => setOrderDialogOpen(true)}
                                                className="bg-primary hover:bg-primary/90 text-primary-foreground h-12 flex-1 cursor-pointer rounded-full text-sm font-semibold shadow-sm"
                                            >
                                                <ShoppingCart className="mr-2 h-4 w-4" />
                                                <span>Order / Buy Now</span>
                                            </Button>
                                        )}

                                        <Button
                                            size="lg"
                                            variant={product.id && product.stockStatus !== 'Out of Stock' ? 'outline' : 'default'}
                                            asChild
                                            className="h-12 flex-1 cursor-pointer rounded-full text-sm font-semibold shadow-sm"
                                        >
                                            <a href="tel:+8801723955460" className="flex items-center justify-center gap-2">
                                                <Phone className="h-4 w-4" />
                                                <span>Call: 01723-955460</span>
                                            </a>
                                        </Button>

                                        <Button
                                            size="lg"
                                            variant="outline"
                                            onClick={() => openQuickBooking('workshop')}
                                            className="bg-background hover:bg-muted text-foreground border-border flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold"
                                        >
                                            <Wrench className="text-primary h-4 w-4" />
                                            <span>Book Fitment</span>
                                        </Button>
                                    </div>

                                    {/* Highlights Card */}
                                    <Card className="border-border bg-card shadow-xs">
                                        <CardHeader className="border-border border-b pb-3">
                                            <CardTitle className="text-foreground flex items-center gap-2 text-sm font-bold tracking-wider uppercase">
                                                <Tag className="text-primary h-4 w-4" />
                                                <span>Why Buy From Bismillah Automobile</span>
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-2.5 pt-4">
                                            {product.highlights.map((item, idx) => (
                                                <div key={idx} className="text-foreground flex items-start gap-2.5 text-sm">
                                                    <CheckCircle2 className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                                                    <span>{item}</span>
                                                </div>
                                            ))}
                                            <div className="text-muted-foreground border-border flex items-center gap-1.5 border-t pt-2 text-xs">
                                                <MapPin className="text-primary h-3.5 w-3.5 shrink-0" />
                                                <span>Available at Porabari Bazar, Gazipur Parts Counter & On-Site Installation Bay</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* More Parts Carousel */}
                    <section className="bg-muted/20 border-border border-b py-14 sm:py-16">
                        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">More Genuine Car Parts</h2>
                                    <p className="text-muted-foreground mt-1 text-sm">
                                        Explore other OEM-grade components stocked at our Gazipur parts desk.
                                    </p>
                                </div>
                            </div>

                            <div className="relative px-0 sm:px-10">
                                <Carousel opts={{ align: 'start', loop: true }} className="w-full">
                                    <CarouselContent className="-ml-4">
                                        {relatedProducts.map((item) => (
                                            <CarouselItem key={item.slug} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                                                <Card className="border-border bg-card hover:border-primary/40 group flex h-full flex-col justify-between overflow-hidden shadow-xs transition-all hover:shadow-md">
                                                    <div>
                                                        <Link href={`/products/${item.slug}`} className="block">
                                                            <div className="bg-muted aspect-[4/3] overflow-hidden">
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.name}
                                                                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                                                                />
                                                            </div>
                                                        </Link>
                                                        <CardHeader className="space-y-1 p-4 pb-2">
                                                            <div className="text-muted-foreground flex items-center justify-between text-[11px]">
                                                                <span>{item.brand}</span>
                                                                <span className="text-primary inline-flex items-center gap-1 font-semibold">
                                                                    <PackageCheck className="h-3 w-3" />
                                                                    {item.stockStatus}
                                                                </span>
                                                            </div>
                                                            <Link href={`/products/${item.slug}`}>
                                                                <h3 className="text-foreground group-hover:text-primary line-clamp-2 text-sm font-bold transition-colors">
                                                                    {item.name}
                                                                </h3>
                                                            </Link>
                                                        </CardHeader>
                                                    </div>
                                                    <CardFooter className="border-border flex items-center justify-between border-t p-4 pt-3">
                                                        <span className="text-foreground font-mono text-sm font-extrabold">{item.price}</span>
                                                        <Link
                                                            href={`/products/${item.slug}`}
                                                            className="text-primary inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                                                        >
                                                            <span>Details</span>
                                                            <ArrowRight className="h-3.5 w-3.5" />
                                                        </Link>
                                                    </CardFooter>
                                                </Card>
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                    <CarouselPrevious className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground -left-4 hidden cursor-pointer shadow-sm sm:flex" />
                                    <CarouselNext className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground -right-4 hidden cursor-pointer shadow-sm sm:flex" />
                                </Carousel>
                            </div>
                        </div>
                    </section>
                </main>

                <Footer />

                {/* Production Checkout Dialog */}
                <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                    <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold tracking-tight">Checkout &amp; Payment</DialogTitle>
                            <DialogDescription>
                                Complete your order for <span className="font-semibold text-foreground">{product.name}</span>.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleOrderSubmit} className="space-y-4">
                            {/* Compact Order Summary + Quantity Stepper */}
                            <div className="border-border/70 bg-muted/35 flex items-center justify-between gap-3 rounded-2xl border p-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-foreground">{product.name}</p>
                                        <p className="font-mono text-xs font-semibold text-primary">
                                            {product.price} × {orderForm.data.quantity}
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-background ring-border/70 flex shrink-0 items-center gap-1 rounded-full p-1 ring-1">
                                    <button
                                        type="button"
                                        onClick={() => orderForm.setData('quantity', Math.max(1, orderForm.data.quantity - 1))}
                                        className="hover:bg-muted flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="w-7 text-center font-mono text-xs font-bold">
                                        {orderForm.data.quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const maxQty = product.stockQty ?? 100;
                                            orderForm.setData('quantity', Math.min(maxQty, orderForm.data.quantity + 1));
                                        }}
                                        className="hover:bg-muted flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                            {orderForm.errors.quantity && (
                                <p className="text-xs text-destructive">{orderForm.errors.quantity}</p>
                            )}

                            {/* Customer Details */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="order-customer-name">Full Name</Label>
                                    <Input
                                        id="order-customer-name"
                                        required
                                        value={orderForm.data.customer_name}
                                        onChange={(e) => orderForm.setData('customer_name', e.target.value)}
                                        placeholder="e.g. Md. Rahim"
                                    />
                                    {orderForm.errors.customer_name && (
                                        <p className="text-xs text-destructive">{orderForm.errors.customer_name}</p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="order-phone">Phone Number</Label>
                                    <Input
                                        id="order-phone"
                                        required
                                        value={orderForm.data.customer_phone}
                                        onChange={(e) => orderForm.setData('customer_phone', e.target.value)}
                                        placeholder="01XXXXXXXXX"
                                    />
                                    {orderForm.errors.customer_phone && (
                                        <p className="text-xs text-destructive">{orderForm.errors.customer_phone}</p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="order-address">Delivery Address / Pickup Location</Label>
                                <textarea
                                    id="order-address"
                                    required
                                    rows={2}
                                    value={orderForm.data.delivery_address}
                                    onChange={(e) => orderForm.setData('delivery_address', e.target.value)}
                                    placeholder="Full delivery address (or write 'Workshop Pickup - Porabari Bazar')"
                                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex min-h-[64px] w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                                />
                                {orderForm.errors.delivery_address && (
                                    <p className="text-xs text-destructive">{orderForm.errors.delivery_address}</p>
                                )}
                            </div>

                            {/* Payment Method Selection (Admin Controlled) */}
                            <div className="space-y-2">
                                <Label>Payment Method</Label>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                    {paymentConfig.codEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => orderForm.setData('payment_method', 'cod')}
                                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                                                orderForm.data.payment_method === 'cod'
                                                    ? 'border-primary bg-primary/[0.06] ring-1 ring-primary/30'
                                                    : 'border-border bg-card hover:bg-muted/40'
                                            }`}
                                        >
                                            <div className="bg-primary/10 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                                                <Banknote className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-bold text-foreground">
                                                    {paymentConfig.codLabel || 'Cash on Delivery'}
                                                </p>
                                                <p className="text-[10px] text-muted-foreground">Pay on delivery</p>
                                            </div>
                                        </button>
                                    )}

                                    {paymentConfig.bkashEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => orderForm.setData('payment_method', 'bkash')}
                                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                                                orderForm.data.payment_method === 'bkash'
                                                    ? 'border-[#E2136E] bg-[#E2136E]/[0.06] ring-1 ring-[#E2136E]/30'
                                                    : 'border-border bg-card hover:bg-muted/40'
                                            }`}
                                        >
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E2136E]/10 text-[#E2136E]">
                                                <Smartphone className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-bold text-foreground">bKash</p>
                                                <p className="text-[10px] text-muted-foreground">
                                                    {paymentConfig.bkashAccountType}
                                                </p>
                                            </div>
                                        </button>
                                    )}

                                    {paymentConfig.nagadEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => orderForm.setData('payment_method', 'nagad')}
                                            className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                                                orderForm.data.payment_method === 'nagad'
                                                    ? 'border-[#F6921E] bg-[#F6921E]/[0.06] ring-1 ring-[#F6921E]/30'
                                                    : 'border-border bg-card hover:bg-muted/40'
                                            }`}
                                        >
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F6921E]/10 text-[#F6921E]">
                                                <Smartphone className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-bold text-foreground">Nagad</p>
                                                <p className="text-[10px] text-muted-foreground">
                                                    {paymentConfig.nagadAccountType}
                                                </p>
                                            </div>
                                        </button>
                                    )}
                                </div>
                                {orderForm.errors.payment_method && (
                                    <p className="text-xs text-destructive">{orderForm.errors.payment_method}</p>
                                )}

                                {/* COD Instructions */}
                                {orderForm.data.payment_method === 'cod' && paymentConfig.codInstructions && (
                                    <div className="border-border/70 bg-muted/40 rounded-xl border p-3 text-xs text-muted-foreground">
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
                                                <p className="text-xs font-bold text-foreground">
                                                    {orderForm.data.payment_method === 'bkash' ? 'bKash' : 'Nagad'}{' '}
                                                    {orderForm.data.payment_method === 'bkash'
                                                        ? paymentConfig.bkashAccountType
                                                        : paymentConfig.nagadAccountType}{' '}
                                                    Number
                                                </p>
                                                <p className="font-mono text-base font-extrabold text-foreground">
                                                    {orderForm.data.payment_method === 'bkash'
                                                        ? paymentConfig.bkashNumber
                                                        : paymentConfig.nagadNumber}
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="h-8 rounded-full px-3 text-xs"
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

                                        <p className="text-xs leading-relaxed text-muted-foreground">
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
                                                    required
                                                    value={orderForm.data.payment_sender_number}
                                                    onChange={(e) => orderForm.setData('payment_sender_number', e.target.value)}
                                                    placeholder="01XXXXXXXXX"
                                                    className="bg-background h-9 text-xs"
                                                />
                                                {orderForm.errors.payment_sender_number && (
                                                    <p className="text-[11px] text-destructive">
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
                                                    required
                                                    value={orderForm.data.payment_trx_id}
                                                    onChange={(e) => orderForm.setData('payment_trx_id', e.target.value)}
                                                    placeholder="e.g. BGD9K2M1X4"
                                                    className="bg-background h-9 font-mono text-xs uppercase"
                                                />
                                                {orderForm.errors.payment_trx_id && (
                                                    <p className="text-[11px] text-destructive">{orderForm.errors.payment_trx_id}</p>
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
                                    value={orderForm.data.notes}
                                    onChange={(e) => orderForm.setData('notes', e.target.value)}
                                    placeholder="e.g. Toyota Axio 2018"
                                />
                            </div>

                            {/* Total Breakdown */}
                            <div className="border-border/70 bg-muted/30 space-y-1.5 rounded-xl border p-3 text-xs">
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span>Subtotal ({orderForm.data.quantity} item)</span>
                                    <span className="font-mono font-semibold text-foreground">৳{subtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center justify-between text-muted-foreground">
                                    <span>Delivery Charge</span>
                                    <span className="font-mono font-semibold text-foreground">
                                        {deliveryFee > 0 ? `৳${deliveryFee.toLocaleString()}` : 'Free / As Applicable'}
                                    </span>
                                </div>
                                <Separator className="my-1" />
                                <div className="flex items-center justify-between text-sm font-extrabold text-foreground">
                                    <span>Total Payable</span>
                                    <span className="font-mono text-base text-primary">৳{grandTotal.toLocaleString()}</span>
                                </div>
                            </div>

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setOrderDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={orderForm.processing} className="rounded-full px-6">
                                    {orderForm.processing ? 'Placing Order...' : `Confirm Order (৳${grandTotal.toLocaleString()})`}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Order Confirmation Receipt Dialog */}
                <Dialog open={Boolean(confirmation)} onOpenChange={(open) => !open && setConfirmation(null)}>
                    <DialogContent className="sm:max-w-md">
                        {confirmation && (
                            <div className="space-y-4 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                                    <CheckCircle2 className="h-8 w-8" />
                                </div>
                                <div className="space-y-1">
                                    <DialogTitle className="text-xl font-black">Order Confirmed!</DialogTitle>
                                    <DialogDescription>
                                        Your order code is{' '}
                                        <span className="font-mono font-bold text-primary">{confirmation.orderCode}</span>
                                    </DialogDescription>
                                </div>

                                <div className="border-border bg-muted/35 space-y-2 rounded-2xl border p-4 text-left text-xs">
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Product</span>
                                        <span className="font-semibold text-foreground">
                                            {confirmation.productName} × {confirmation.quantity}
                                        </span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Payment Method</span>
                                        <span className="font-bold uppercase text-foreground">
                                            {confirmation.paymentMethod === 'cod'
                                                ? 'Cash on Delivery'
                                                : confirmation.paymentMethod}
                                        </span>
                                    </div>
                                    {confirmation.paymentTrxId && (
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">Transaction ID</span>
                                            <span className="font-mono font-bold text-foreground">{confirmation.paymentTrxId}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Payment Status</span>
                                        <span className="font-semibold capitalize text-primary">
                                            {confirmation.paymentStatus.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between gap-2 text-sm font-extrabold">
                                        <span>Total</span>
                                        <span className="font-mono text-primary">
                                            ৳{confirmation.totalAmount.toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                                    {auth?.user && (
                                        <Button variant="outline" asChild className="rounded-full">
                                            <Link href="/my-account?tab=orders">Track in My Account</Link>
                                        </Button>
                                    )}
                                    <Button onClick={() => setConfirmation(null)} className="rounded-full">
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
