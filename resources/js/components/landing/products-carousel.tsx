import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';
import { Link } from '@inertiajs/react';
import { ArrowRight, PackageCheck, ShieldCheck } from 'lucide-react';

interface ProductsCarouselProps {
    products?: AutoProduct[];
}

export function ProductsCarousel({ products }: ProductsCarouselProps) {
    const items = products && products.length > 0 ? products : AUTO_PRODUCTS;

    return (
        <section id="workshop" className="bg-background text-foreground border-border border-b py-16 font-sans sm:py-24">
            <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div className="max-w-2xl space-y-2.5 text-left">
                        <div className="flex items-center gap-2">
                            <div className="bg-primary h-4 w-1 rounded-full" />
                            <span className="text-primary text-xs font-semibold tracking-widest uppercase">Genuine Spare Parts & Components</span>
                        </div>
                        <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">Authentic Car Parts For Sale</h2>
                        <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
                            Browse factory-sealed lubricants, brake pads, iridium plugs, shock absorbers, and OEM filters stocked at our Porabari
                            Bazar, Gazipur counter.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                        <div className="text-muted-foreground flex items-center gap-2 text-xs font-semibold">
                            <ShieldCheck className="text-primary h-4 w-4" />
                            <span>100% Genuine &amp; Tested Parts</span>
                        </div>
                        <Button variant="outline" size="sm" asChild className="rounded-full">
                            <Link href="/products" className="gap-1.5">
                                View All Products
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="relative px-0 sm:px-10">
                    <Carousel
                        opts={{
                            align: 'start',
                            loop: true,
                        }}
                        className="w-full"
                    >
                        <CarouselContent className="-ml-4">
                            {items.map((product) => (
                                <CarouselItem key={product.slug} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                                    <Card className="border-border bg-card hover:border-primary/40 group flex h-full flex-col justify-between overflow-hidden shadow-xs transition-all duration-200 hover:shadow-md">
                                        <div>
                                            <Link href={`/products/${product.slug}`} className="block">
                                                <div className="bg-muted relative aspect-[4/3] overflow-hidden">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                                                    />
                                                    <div className="absolute top-3 left-3">
                                                        <Badge className="bg-background/90 text-foreground border-border hover:bg-background border text-[11px] font-semibold backdrop-blur-md">
                                                            {product.brand}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </Link>

                                            <CardHeader className="space-y-1.5 p-4 pb-2 text-left">
                                                <div className="text-muted-foreground flex items-center justify-between gap-2 text-[11px] font-medium">
                                                    <span>{product.category}</span>
                                                    <span className="text-primary inline-flex items-center gap-1 font-semibold">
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

                                        <CardFooter className="border-border flex items-center justify-between gap-2 border-t p-4 pt-3">
                                            <div className="text-foreground font-mono text-base font-extrabold">{product.price}</div>
                                            <Button
                                                size="sm"
                                                asChild
                                                className="bg-primary hover:bg-primary/90 text-primary-foreground h-9 cursor-pointer rounded-full px-4 text-xs font-semibold"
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

                        <CarouselPrevious className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary -left-4 hidden cursor-pointer shadow-sm sm:flex" />
                        <CarouselNext className="bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary -right-4 hidden cursor-pointer shadow-sm sm:flex" />
                    </Carousel>
                </div>
            </div>
        </section>
    );
}
