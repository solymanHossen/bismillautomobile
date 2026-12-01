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

                            <div className="bg-background/80 ring-border/60 hidden items-center gap-1 rounded-full p-1 ring-1 backdrop-blur-sm sm:flex">
                                <CarouselPrevious className="text-muted-foreground hover:bg-primary hover:text-primary-foreground static h-7 w-7 translate-y-0 cursor-pointer border-0 bg-transparent shadow-none" />
                                <CarouselNext className="text-muted-foreground hover:bg-primary hover:text-primary-foreground static h-7 w-7 translate-y-0 cursor-pointer border-0 bg-transparent shadow-none" />
                            </div>
                        </div>
                    </div>

                    <CarouselContent className="-ml-4">
                        {items.map((product) => (
                            <CarouselItem key={product.slug} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                                <Link href={`/products/${product.slug}`} className="group block h-full">
                                    <Card className="border-border/50 bg-card/85 hover:border-primary/30 flex h-full flex-col justify-between overflow-hidden rounded-2xl shadow-xs backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                                        <div>
                                            <div className="bg-muted/40 relative aspect-[4/3] overflow-hidden">
                                                <ProductImage src={product.image} alt={product.name} />
                                                <div className="absolute top-3 left-3">
                                                    <Badge className="bg-background/85 text-foreground border-border/60 border px-2.5 py-0.5 text-[10.5px] font-semibold shadow-2xs backdrop-blur-md">
                                                        {product.brand}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <CardHeader className="space-y-1.5 p-4 pb-3 text-left">
                                                <div className="text-muted-foreground flex items-center justify-between gap-2 text-[11px] font-medium">
                                                    <span className="truncate">{product.category}</span>
                                                    <span className="text-primary/90 shrink-0 text-[10.5px] font-semibold">
                                                        {product.stockStatus}
                                                    </span>
                                                </div>
                                                <h3 className="text-foreground group-hover:text-primary line-clamp-2 text-[15px] leading-snug font-bold tracking-tight transition-colors">
                                                    {product.name}
                                                </h3>
                                            </CardHeader>
                                        </div>

                                        <CardFooter className="border-border/40 flex items-center justify-between gap-2 border-t px-4 py-3">
                                            <span className="text-foreground font-mono text-base font-extrabold tracking-tight">
                                                {product.price}
                                            </span>
                                            <span className="bg-muted/80 text-foreground group-hover:bg-primary group-hover:text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 group-hover:scale-105">
                                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                            </span>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </Carousel>
            </div>
        </section>
    );
}
