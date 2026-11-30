import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Car,
    CheckCircle2,
    MapPin,
    PackageCheck,
    Phone,
    ShieldCheck,
    Tag,
    Wrench
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious
} from '@/components/ui/carousel';
import { Separator } from '@/components/ui/separator';
import { Header } from '@/components/landing/header';
import { Footer } from '@/components/landing/footer';
import { AUTO_PRODUCTS, getProductBySlug } from '@/data/products';

interface ProductShowProps {
    slug: string;
}

export default function ProductShow({ slug }: ProductShowProps) {
    const product = getProductBySlug(slug);
    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const relatedProducts = AUTO_PRODUCTS.filter((p) => p.slug !== product.slug);

    const handleSelectBookingMode = () => {
        router.visit('/#booking');
    };

    return (
        <>
            <Head>
                <title>{`${product.name} — Bismillah Automobile Genuine Parts`}</title>
                <meta name="description" content={product.shortDesc} />
            </Head>

            <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary selection:text-primary-foreground">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    {/* Breadcrumb Bar */}
                    <div className="border-b border-border bg-muted/30">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-primary transition-colors"
                                >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    <span>Home</span>
                                </Link>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="text-muted-foreground">Auto Parts</span>
                                <span className="text-muted-foreground/50">/</span>
                                <span className="font-semibold text-foreground line-clamp-1">{product.name}</span>
                            </div>

                            <Badge variant="outline" className="text-xs font-mono border-border text-muted-foreground">
                                SKU: {product.sku}
                            </Badge>
                        </div>
                    </div>

                    {/* Product Showcase Section */}
                    <section className="py-10 sm:py-14 bg-background border-b border-border">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                                {/* Left: Product Gallery */}
                                <div className="lg:col-span-6 space-y-4">
                                    <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-border bg-muted shadow-sm">
                                        <img
                                            src={product.gallery[activeImgIdx] ?? product.image}
                                            alt={product.name}
                                            className="w-full h-full object-cover object-center transition-all duration-300"
                                        />
                                        <div className="absolute top-4 left-4 flex items-center gap-2">
                                            <Badge className="bg-background/90 backdrop-blur-md text-foreground border border-border font-semibold text-xs px-3 py-1">
                                                {product.brand}
                                            </Badge>
                                            <Badge className="bg-primary text-primary-foreground font-semibold text-xs px-3 py-1">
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
                                                className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                                                    activeImgIdx === idx
                                                        ? 'border-primary ring-2 ring-primary/20'
                                                        : 'border-border opacity-75 hover:opacity-100'
                                                }`}
                                            >
                                                <img
                                                    src={imgUrl}
                                                    alt={`${product.name} view ${idx + 1}`}
                                                    className="w-full h-full object-cover object-center"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Right: Product Details & Purchase / Order Card */}
                                <div className="lg:col-span-6 space-y-6">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1 h-4 bg-primary rounded-full" />
                                            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                                                {product.category}
                                            </span>
                                        </div>

                                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
                                            {product.name}
                                        </h1>

                                        <div className="flex flex-wrap items-center gap-4 pt-1">
                                            <span className="text-3xl font-black text-primary font-mono">
                                                {product.price}
                                            </span>
                                            <Badge variant="outline" className="border-border bg-muted/50 text-foreground font-semibold gap-1.5 py-1 px-3">
                                                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                                                <span>{product.warranty}</span>
                                            </Badge>
                                        </div>

                                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed pt-1">
                                            {product.description}
                                        </p>
                                    </div>

                                    <Separator />

                                    {/* Vehicle Compatibility */}
                                    <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1.5">
                                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                                            <Car className="w-4 h-4 text-primary" />
                                            <span>Compatible Vehicles</span>
                                        </div>
                                        <p className="text-sm text-muted-foreground font-medium">
                                            {product.compatibility}
                                        </p>
                                    </div>

                                    {/* Technical Specs Grid */}
                                    <div className="grid grid-cols-2 gap-3">
                                        {product.specs.map((spec, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3.5 rounded-xl bg-card border border-border space-y-0.5"
                                            >
                                                <div className="text-xs text-muted-foreground">{spec.label}</div>
                                                <div className="text-sm font-bold text-foreground">{spec.value}</div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                                        <Button
                                            size="lg"
                                            asChild
                                            className="flex-1 rounded-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm shadow-sm cursor-pointer"
                                        >
                                            <a href="tel:+8801723955460" className="flex items-center justify-center gap-2">
                                                <Phone className="w-4 h-4" />
                                                <span>Order / Confirm Stock: 01723-955460</span>
                                            </a>
                                        </Button>

                                        <Button
                                            size="lg"
                                            variant="outline"
                                            onClick={() => router.visit('/#booking')}
                                            className="rounded-full px-6 h-12 bg-background hover:bg-muted text-foreground border-border font-semibold text-sm cursor-pointer flex items-center justify-center gap-2"
                                        >
                                            <Wrench className="w-4 h-4 text-primary" />
                                            <span>Book Fitment</span>
                                        </Button>
                                    </div>

                                    {/* Highlights Card */}
                                    <Card className="border-border bg-card shadow-xs">
                                        <CardHeader className="pb-3 border-b border-border">
                                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                                                <Tag className="w-4 h-4 text-primary" />
                                                <span>Why Buy From Bismillah Automobile</span>
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="pt-4 space-y-2.5">
                                            {product.highlights.map((item, idx) => (
                                                <div key={idx} className="flex items-start gap-2.5 text-sm text-foreground">
                                                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                                    <span>{item}</span>
                                                </div>
                                            ))}
                                            <div className="pt-2 flex items-center gap-1.5 text-xs text-muted-foreground border-t border-border">
                                                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                                                <span>Available at Porabari Bazar, Gazipur Parts Counter & On-Site Installation Bay</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* More Parts Carousel */}
                    <section className="py-14 sm:py-16 bg-muted/20 border-b border-border">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                                        More Genuine Car Parts
                                    </h2>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Explore other OEM-grade components stocked at our Gazipur parts desk.
                                    </p>
                                </div>
                            </div>

                            <div className="relative px-0 sm:px-10">
                                <Carousel opts={{ align: 'start', loop: true }} className="w-full">
                                    <CarouselContent className="-ml-4">
                                        {relatedProducts.map((item) => (
                                            <CarouselItem
                                                key={item.slug}
                                                className="pl-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                                            >
                                                <Card className="h-full border-border bg-card shadow-xs hover:shadow-md hover:border-primary/40 transition-all flex flex-col justify-between overflow-hidden group">
                                                    <div>
                                                        <Link href={`/products/${item.slug}`} className="block">
                                                            <div className="aspect-[4/3] overflow-hidden bg-muted">
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.name}
                                                                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                                                />
                                                            </div>
                                                        </Link>
                                                        <CardHeader className="p-4 pb-2 space-y-1">
                                                            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                                                <span>{item.brand}</span>
                                                                <span className="inline-flex items-center gap-1 text-primary font-semibold">
                                                                    <PackageCheck className="w-3 h-3" />
                                                                    {item.stockStatus}
                                                                </span>
                                                            </div>
                                                            <Link href={`/products/${item.slug}`}>
                                                                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                                                                    {item.name}
                                                                </h3>
                                                            </Link>
                                                        </CardHeader>
                                                    </div>
                                                    <CardFooter className="p-4 pt-3 border-t border-border flex items-center justify-between">
                                                        <span className="text-sm font-extrabold font-mono text-foreground">
                                                            {item.price}
                                                        </span>
                                                        <Link
                                                            href={`/products/${item.slug}`}
                                                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                                        >
                                                            <span>Details</span>
                                                            <ArrowRight className="w-3.5 h-3.5" />
                                                        </Link>
                                                    </CardFooter>
                                                </Card>
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                    <CarouselPrevious className="hidden sm:flex -left-4 bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground shadow-sm cursor-pointer" />
                                    <CarouselNext className="hidden sm:flex -right-4 bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground shadow-sm cursor-pointer" />
                                </Carousel>
                            </div>
                        </div>
                    </section>
                </main>

                <Footer onSelectBookingMode={handleSelectBookingMode} />
            </div>
        </>
    );
}
