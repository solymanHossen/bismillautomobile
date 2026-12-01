import { Link } from '@inertiajs/react';
import { ArrowRight, PackageCheck, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';

interface ProductsCarouselProps {
    products?: AutoProduct[];
}

function ProductImage({ src, alt }: { src: string; alt: string }) {
    const [failed, setFailed] = useState(false);

    if (failed || !src) {
        return (
            <div className="from-muted/80 via-muted/40 to-primary/[0.06] flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br p-4 text-center">
                <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-2xl">
                    <PackageCheck className="h-6 w-6" />
                </div>
                <span className="text-muted-foreground line-clamp-1 text-xs font-medium">{alt}</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
    );
}

export function ProductsCarousel({ products }: ProductsCarouselProps) {
    const items = products && products.length > 0 ? products : AUTO_PRODUCTS;

    return (
        <section id="workshop" className="text-foreground border-border/70 relative overflow-hidden border-b py-16 font-sans sm:py-24">
            {/* Soft Overall Primary-Tinted Premium Gradient Background */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 5%, var(--background)) 0%, var(--background) 45%, color-mix(in oklch, var(--primary) 4.5%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 88% 15%, color-mix(in oklch, var(--primary) 8%, transparent) 0%, transparent 45%), radial-gradient(circle at 10% 85%, color-mix(in oklch, var(--primary) 6%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Carousel
                    opts={{
                        align: 'start',
                        loop: true,
                    }}
                    className="w-full space-y-10"
                >
                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div className="max-w-2xl space-y-2.5 text-left">
                            <div className="flex items-center gap-2">
                                <div className="bg-primary h-4 w-1 rounded-full" />
                                <span className="text-primary text-xs font-semibold tracking-widest uppercase">
                                    Genuine Spare Parts &amp; Components
                                </span>
                            </div>
                            <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Authentic Car Parts For Sale
                            </h2>
                            <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                                Browse factory-sealed lubricants, brake pads, iridium plugs, shock absorbers, and OEM filters stocked at our
                                Porabari Bazar, Gazipur counter.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="text-muted-foreground bg-background/70 border-border/60 hidden items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm sm:flex">
                                <ShieldCheck className="text-primary h-4 w-4" />
                                <span>100% Genuine &amp; Tested Parts</span>
                            </div>

                            <Button variant="outline" size="sm" asChild className="bg-background/80 rounded-full backdrop-blur-sm">
                                <Link href="/products" className="gap-1.5">
                                    View All Products
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </Button>

                            <div className="hidden items-center gap-1.5 sm:flex">
                                <CarouselPrevious className="bg-card/90 border-border/80 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary static h-9 w-9 translate-y-0 cursor-pointer shadow-xs backdrop-blur-sm" />
                                <CarouselNext className="bg-card/90 border-border/80 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary static h-9 w-9 translate-y-0 cursor-pointer shadow-xs backdrop-blur-sm" />
                            </div>
                        </div>
                    </div>

                    <CarouselContent className="-ml-4">
                        {items.map((product) => (
                            <CarouselItem key={product.slug} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                                <Card className="border-border/70 bg-card/90 hover:border-primary/35 group flex h-full flex-col justify-between overflow-hidden rounded-2xl shadow-xs backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                    <div>
                                        <Link href={`/products/${product.slug}`} className="block">
                                            <div className="bg-muted/50 relative aspect-[4/3] overflow-hidden">
                                                <ProductImage src={product.image} alt={product.name} />
                                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                                <div className="absolute top-3 left-3">
                                                    <Badge className="bg-background/90 text-foreground border-border/70 hover:bg-background border text-[11px] font-semibold shadow-2xs backdrop-blur-md">
                                                        {product.brand}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </Link>

                                        <CardHeader className="space-y-1.5 p-4 pb-2 text-left">
                                            <div className="text-muted-foreground flex items-center justify-between gap-2 text-[11px] font-medium">
                                                <span className="truncate">{product.category}</span>
                                                <span className="text-primary inline-flex shrink-0 items-center gap-1 font-semibold">
                                                    <PackageCheck className="h-3.5 w-3.5" />
                                                    {product.stockStatus}
                                                </span>
                                            </div>
                                            <Link href={`/products/${product.slug}`} className="block">
                                                <h3 className="text-foreground group-hover:text-primary line-clamp-2 text-base leading-snug font-bold transition-colors">
                                                    {product.name}
                                                </h3>
                                            </Link>
                                        </CardHeader>

                                        <CardContent className="px-4 pb-3 text-left">
                                            <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">{product.shortDesc}</p>
                                        </CardContent>
                                    </div>

                                    <CardFooter className="border-border/60 flex items-center justify-between gap-2 border-t p-4 pt-3">
                                        <div className="text-foreground font-mono text-base font-extrabold">{product.price}</div>
                                        <Button
                                            size="sm"
                                            asChild
                                            className="bg-primary hover:bg-primary/90 text-primary-foreground h-9 cursor-pointer rounded-full px-4 text-xs font-semibold shadow-xs transition-transform duration-200 group-hover:scale-[1.02]"
                                        >
                                            <Link href={`/products/${product.slug}`} className="flex items-center gap-1.5">
                                                <span>View Details</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            </div>
        </section>
    );
}
