import { Link } from '@inertiajs/react';
import { ArrowRight, PackageCheck, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious
} from '@/components/ui/carousel';
import { AUTO_PRODUCTS } from '@/data/products';

export function ProductsCarousel() {
    return (
        <section id="workshop" className="py-16 sm:py-24 bg-background text-foreground border-b border-border font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-2.5 text-left max-w-2xl">
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full" />
                            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                                Genuine Spare Parts & Components
                            </span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                            Authentic Car Parts For Sale
                        </h2>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                            Browse factory-sealed lubricants, brake pads, iridium plugs, shock absorbers, and OEM filters stocked at our Porabari Bazar, Gazipur counter.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <ShieldCheck className="w-4 h-4 text-primary" />
                        <span>100% Genuine & Tested Parts</span>
                    </div>
                </div>

                <div className="relative px-0 sm:px-10">
                    <Carousel
                        opts={{
                            align: 'start',
                            loop: true
                        }}
                        className="w-full"
                    >
                        <CarouselContent className="-ml-4">
                            {AUTO_PRODUCTS.map((product) => (
                                <CarouselItem
                                    key={product.slug}
                                    className="pl-4 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                                >
                                    <Card className="h-full border-border bg-card shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-200 flex flex-col justify-between overflow-hidden group">
                                        <div>
                                            <Link href={`/products/${product.slug}`} className="block">
                                                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                    <div className="absolute top-3 left-3">
                                                        <Badge className="bg-background/90 backdrop-blur-md text-foreground border border-border hover:bg-background text-[11px] font-semibold">
                                                            {product.brand}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </Link>

                                            <CardHeader className="p-4 pb-2 space-y-1.5 text-left">
                                                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
                                                    <span>{product.category}</span>
                                                    <span className="inline-flex items-center gap-1 text-primary font-semibold">
                                                        <PackageCheck className="w-3.5 h-3.5" />
                                                        {product.stockStatus}
                                                    </span>
                                                </div>
                                                <Link href={`/products/${product.slug}`} className="block">
                                                    <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                                                        {product.name}
                                                    </h3>
                                                </Link>
                                            </CardHeader>

                                            <CardContent className="px-4 pb-3 text-left">
                                                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                                    {product.shortDesc}
                                                </p>
                                            </CardContent>
                                        </div>

                                        <CardFooter className="p-4 pt-3 border-t border-border flex items-center justify-between gap-2">
                                            <div className="text-base font-extrabold text-foreground font-mono">
                                                {product.price}
                                            </div>
                                            <Button
                                                size="sm"
                                                asChild
                                                className="rounded-full px-4 h-9 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs cursor-pointer"
                                            >
                                                <Link href={`/products/${product.slug}`} className="flex items-center gap-1.5">
                                                    <span>View Details</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </Link>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </CarouselItem>
                            ))}
                        </CarouselContent>

                        <CarouselPrevious className="hidden sm:flex -left-4 bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary shadow-sm cursor-pointer" />
                        <CarouselNext className="hidden sm:flex -right-4 bg-card border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary shadow-sm cursor-pointer" />
                    </Carousel>
                </div>
            </div>
        </section>
    );
}
