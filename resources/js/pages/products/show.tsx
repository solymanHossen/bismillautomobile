import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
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
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Car, CheckCircle2, MapPin, PackageCheck, Phone, ShieldCheck, ShoppingCart, Tag, Wrench } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

interface ProductShowProps {
    slug?: string;
    product?: AutoProduct;
    relatedProducts?: AutoProduct[];
}

export default function ProductShow({
    slug,
    product: initialProduct,
    relatedProducts: initialRelated,
}: ProductShowProps) {
    const product = initialProduct ?? getProductBySlug(slug ?? '');
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [orderDialogOpen, setOrderDialogOpen] = useState(false);

    const relatedProducts =
        initialRelated && initialRelated.length > 0
            ? initialRelated
            : AUTO_PRODUCTS.filter((p) => p.slug !== product.slug);

    const orderForm = useForm({
        product_id: product.id ?? 0,
        quantity: 1,
        customer_name: '',
        customer_phone: '',
        delivery_address: '',
        notes: '',
    });

    const handleOrderSubmit = (e: FormEvent) => {
        e.preventDefault();
        orderForm.transform((data) => ({
            ...data,
            product_id: product.id ?? 0,
        }));
        orderForm.post('/products/orders', {
            preserveScroll: true,
            onSuccess: () => {
                setOrderDialogOpen(false);
                orderForm.reset('customer_name', 'customer_phone', 'delivery_address', 'notes');
                orderForm.setData('quantity', 1);
                toast.success('Order placed successfully! Our team will contact you shortly.');
            },
            onError: () => {
                toast.error('Please check the order form details and try again.');
            },
        });
    };

    const handleSelectBookingMode = () => {
        router.visit('/#booking');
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
                                            onClick={() => router.visit('/#booking')}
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

                <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Order / Buy Now</DialogTitle>
                            <DialogDescription>
                                Place an order for <span className="font-semibold text-foreground">{product.name}</span> ({product.price}).
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleOrderSubmit} className="space-y-4">
                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-2 space-y-1.5">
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
                                    <Label htmlFor="order-qty">
                                        Qty{product.stockQty !== undefined ? ` (Max ${product.stockQty})` : ''}
                                    </Label>
                                    <Input
                                        id="order-qty"
                                        type="number"
                                        min={1}
                                        max={Math.max(1, product.stockQty ?? 100)}
                                        required
                                        value={orderForm.data.quantity}
                                        onChange={(e) => {
                                            const maxQty = product.stockQty ?? 100;
                                            const val = Math.max(1, Math.min(maxQty, Number(e.target.value) || 1));
                                            orderForm.setData('quantity', val);
                                        }}
                                    />
                                    {orderForm.errors.quantity && (
                                        <p className="text-xs text-destructive">{orderForm.errors.quantity}</p>
                                    )}
                                </div>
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

                            <div className="space-y-1.5">
                                <Label htmlFor="order-address">Delivery Address / Pickup Note</Label>
                                <textarea
                                    id="order-address"
                                    rows={2}
                                    value={orderForm.data.delivery_address}
                                    onChange={(e) => orderForm.setData('delivery_address', e.target.value)}
                                    placeholder="Delivery location or workshop pickup"
                                    className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex min-h-[70px] w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                                />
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

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setOrderDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={orderForm.processing}>
                                    {orderForm.processing ? 'Placing Order...' : 'Confirm Order'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
