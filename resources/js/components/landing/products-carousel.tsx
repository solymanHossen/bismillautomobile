import { Link } from '@inertiajs/react';
import { ArrowRight, PackageCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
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
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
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
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="space-y-1.5 text-left">
                            <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                                Genuine Parts
                            </span>
                            <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Authentic Car Parts For Sale
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Factory-sealed lubricants, brake pads, spark plugs &amp; OEM filters.
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5 self-start sm:self-auto">
                            <Button
                                variant="ghost"
                                size="sm"
                                asChild
                                className="text-muted-foreground hover:text-foreground h-9 rounded-full px-3.5 text-xs font-semibold"
                            >
                                <Link href="/products" className="gap-1.5">
                                    View All
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </Button>

                            <div className="bg-background/80 ring-border/60 flex items-center gap-1 rounded-full p-1 ring-1 backdrop-blur-sm">
                                <CarouselPrevious className="text-muted-foreground hover:bg-primary hover:text-primary-foreground static h-7 w-7 translate-y-0 cursor-pointer border-0 bg-transparent shadow-none" />
                                <CarouselNext className="text-muted-foreground hover:bg-primary hover:text-primary-foreground static h-7 w-7 translate-y-0 cursor-pointer border-0 bg-transparent shadow-none" />
                            </div>
                        </div>
                    </div>

                    <CarouselContent className="-ml-3 -my-5 py-5 sm:-ml-4">
                        {items.map((product) => {
                            const isOutOfStock = product.stockStatus.toLowerCase().includes('out');

                            return (
                                <CarouselItem key={product.slug} className="basis-1/2 pl-3 sm:pl-4 lg:basis-1/3 xl:basis-1/4">
                                    <Link href={`/products/${product.slug}`} className="group block h-full">
                                        <Card className="border-border/50 bg-card/95 hover:border-primary/30 relative flex h-full flex-col justify-between overflow-hidden rounded-2xl shadow-[0_2px_12px_-4px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.03] backdrop-blur-xl transition-all duration-300 hover:shadow-[0_18px_38px_-14px_rgba(0,0,0,0.12)] sm:rounded-[22px] dark:ring-white/[0.06]">
                                            <div>
                                                <div className="bg-muted/40 relative aspect-[4/3] overflow-hidden">
                                                    <ProductImage src={product.image} alt={product.name} />
                                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/5 opacity-60 transition-opacity duration-500 group-hover:opacity-80" />

                                                    <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1.5 sm:inset-x-3 sm:top-3 sm:gap-2">
                                                        <Badge className="bg-background/90 text-foreground border-border/50 hover:bg-background/95 max-w-[55%] truncate border px-2 py-0.5 text-[9.5px] font-semibold tracking-wide shadow-2xs backdrop-blur-md sm:max-w-none sm:px-2.5 sm:text-[10.5px]">
                                                            {product.brand}
                                                        </Badge>
                                                        <span
                                                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold shadow-2xs backdrop-blur-md sm:gap-1.5 sm:px-2.5 sm:text-[10px] ${
                                                                isOutOfStock
                                                                    ? 'border-red-500/25 bg-red-50/90 text-red-700 dark:bg-red-950/75 dark:text-red-400'
                                                                    : 'border-emerald-500/25 bg-emerald-50/90 text-emerald-700 dark:bg-emerald-950/75 dark:text-emerald-400'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${
                                                                    isOutOfStock ? 'bg-red-500' : 'bg-emerald-500'
                                                                }`}
                                                            />
                                                            <span className="hidden sm:inline">{product.stockStatus}</span>
                                                            <span className="sm:hidden">{isOutOfStock ? 'Out' : 'In Stock'}</span>
                                                        </span>
                                                    </div>
                                                </div>

                                            <CardHeader className="space-y-1 p-3 pb-2.5 text-left sm:space-y-1.5 sm:p-4 sm:pb-3.5">
                                                <span className="text-muted-foreground/80 truncate text-[9.5px] font-semibold tracking-wider uppercase sm:text-[10.5px]">
                                                    {product.category}
                                                </span>
                                                <h3 className="text-foreground group-hover:text-primary line-clamp-2 min-h-[2.7em] text-[13px] leading-[1.35] font-bold tracking-tight transition-colors sm:text-[15.5px]">
                                                    {product.name}
                                                </h3>
                                            </CardHeader>
                                        </div>

                                        <CardFooter className="border-border/40 bg-muted/[0.18] flex items-center justify-between gap-2 border-t px-3 py-2.5 sm:px-4 sm:py-3">
                                            <div className="flex flex-col">
                                                <span className="text-muted-foreground text-[9px] font-medium tracking-wide uppercase sm:text-[10px]">
                                                    Price
                                                </span>
                                                <span className="text-foreground font-mono text-sm leading-tight font-extrabold tracking-tight sm:text-[17px]">
                                                    {product.price}
                                                </span>
                                            </div>
                                            <span className="bg-background text-foreground ring-border/70 group-hover:bg-primary group-hover:text-primary-foreground group-hover:ring-primary inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-2xs ring-1 transition-all duration-200 sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-xs">
                                                <span>View</span>
                                                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 sm:h-3.5 sm:w-3.5" />
                                            </span>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            </CarouselItem>
                            );
                        })}
                    </CarouselContent>
                </Carousel>
            </div>
        </section>
    );
}
