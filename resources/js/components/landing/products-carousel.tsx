import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { AUTO_PRODUCTS, type AutoProduct } from '@/data/products';
import { addToCart, openCartDrawer, useCart } from '@/lib/cart-store';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Check, PackageCheck, Plus, ShoppingCart } from 'lucide-react';
import { useEffect, useState, type KeyboardEvent } from 'react';
import { toast } from 'sonner';

interface ProductsCarouselProps {
    products?: AutoProduct[];
}

const STOCK_STYLES: Record<AutoProduct['stockStatus'], { badge: string; dot: string }> = {
    'In Stock': {
        badge: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        dot: 'bg-emerald-600 dark:bg-emerald-400',
    },
    'Limited Stock': {
        badge: 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-300',
        dot: 'bg-amber-600 dark:bg-amber-400',
    },
    'Out of Stock': {
        badge: 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
        dot: 'bg-rose-600 dark:bg-rose-400',
    },
};

function ProductImage({ src, name }: { src: string; name: string }) {
    const [failed, setFailed] = useState(false);

    if (failed || !src) {
        return (
            <div
                className="bg-muted text-muted-foreground flex size-full flex-col items-center justify-center gap-3 p-5 text-center"
                role="img"
                aria-label={`${name}: image unavailable`}
            >
                <PackageCheck className="text-primary/70 size-9" strokeWidth={1.5} aria-hidden="true" />
                <span className="text-sm">Image unavailable</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt=""
            width={960}
            height={720}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="size-full object-cover object-center"
        />
    );
}

export function ProductsCarousel({ products }: ProductsCarouselProps) {
    const items = (products ?? AUTO_PRODUCTS).filter((product) => (product.itemType ?? 'part') === 'part');
    const { getItemQuantity } = useCart();
    const [api, setApi] = useState<CarouselApi>();
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updatePreference = () => setReducedMotion(media.matches);
        updatePreference();
        media.addEventListener('change', updatePreference);
        return () => media.removeEventListener('change', updatePreference);
    }, []);

    const handleCarouselKey = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            if (event.key === 'ArrowLeft') api?.scrollPrev(reducedMotion);
            else api?.scrollNext(reducedMotion);
        }
    };

    if (items.length === 0) return null;

    const mobileItems = items.slice(0, 4);

    return (
        <section
            id="workshop"
            aria-labelledby="featured-parts-heading"
            className="automobile-products bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-10 font-sans sm:py-20"
        >
            <div
                className="pointer-events-none absolute inset-0 -z-10"
                aria-hidden="true"
                style={{
                    background:
                        'radial-gradient(ellipse at 100% 0%, color-mix(in oklch, var(--primary) 3.5%, transparent), transparent 58%), linear-gradient(180deg, transparent, color-mix(in oklch, var(--muted) 50%, transparent))',
                }}
            />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Carousel
                    setApi={setApi}
                    opts={{ align: 'start', containScroll: 'trimSnaps', loop: false, duration: reducedMotion ? 0 : 25 }}
                    tabIndex={0}
                    aria-labelledby="featured-parts-heading"
                    aria-describedby="featured-parts-instructions"
                    onKeyDownCapture={handleCarouselKey}
                    className="focus-visible:ring-ring w-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
                >
                    <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end sm:gap-8">
                        <div className="max-w-xl text-left">
                            <p className="text-primary mb-1.5 text-xs font-extrabold tracking-[0.14em] uppercase sm:mb-2 sm:text-sm">Genuine parts</p>
                            <h2
                                id="featured-parts-heading"
                                className="text-foreground text-[1.5rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl"
                            >
                                Authentic car parts for sale
                            </h2>
                            <p className="text-muted-foreground mt-2 text-sm leading-6 sm:mt-3 sm:text-base sm:leading-7">
                                Find lubricants, brake pads, spark plugs and filters for your next service.
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-start">
                            <Button
                                variant="ghost"
                                asChild
                                className="text-foreground hover:bg-card h-10 gap-1.5 rounded-xl px-2.5 text-sm font-bold sm:h-11 sm:gap-2 sm:px-3"
                            >
                                <Link href="/products?type=part">
                                    View all parts <ArrowUpRight className="text-primary size-4" aria-hidden="true" />
                                </Link>
                            </Button>
                            <div className="bg-card hidden items-center gap-1 rounded-full p-1 shadow-xs sm:flex">
                                <CarouselPrevious
                                    aria-label="Previous products"
                                    aria-controls="featured-parts-track"
                                    className="text-foreground hover:bg-primary hover:text-primary-foreground static size-11 translate-y-0 rounded-full border-0 bg-transparent shadow-none transition-colors motion-reduce:transition-none"
                                />
                                <CarouselNext
                                    aria-label="Next products"
                                    aria-controls="featured-parts-track"
                                    className="text-foreground hover:bg-primary hover:text-primary-foreground static size-11 translate-y-0 rounded-full border-0 bg-transparent shadow-none transition-colors motion-reduce:transition-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Phone: 2 side-by-side, total 4 products */}
                    <div className="grid grid-cols-2 gap-3 sm:hidden">
                        {mobileItems.map((product) => {
                            const stock = STOCK_STYLES[product.stockStatus];
                            const inCartQty = getItemQuantity(product.id);
                            const canAddToCart = Boolean(product.id) && product.stockStatus !== 'Out of Stock';

                            return (
                                <article
                                    key={product.slug}
                                    className="group bg-card relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border-0 text-left shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)]"
                                >
                                    <Link
                                        href={`/products/${product.slug}`}
                                        aria-label={`View ${product.name}`}
                                        className="bg-muted relative block aspect-[4/3] overflow-hidden"
                                    >
                                        <ProductImage key={product.image} src={product.image} name={product.name} />
                                        <span
                                            className={`absolute top-2 left-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-xs ${stock.badge}`}
                                        >
                                            <span className={`size-1.5 shrink-0 rounded-full ${stock.dot}`} aria-hidden="true" />
                                            <span className="truncate">{product.stockStatus}</span>
                                        </span>
                                    </Link>
                                    <div className="flex flex-1 flex-col p-2.5">
                                        <p className="text-muted-foreground truncate text-[10px] leading-4 font-semibold tracking-[0.05em] uppercase">
                                            {product.brand || product.category}
                                        </p>
                                        <Link
                                            href={`/products/${product.slug}`}
                                            className="focus-visible:ring-primary mt-1 rounded-md outline-none focus-visible:ring-2"
                                        >
                                            <h3
                                                title={product.name}
                                                className="text-foreground group-hover:text-primary line-clamp-2 min-h-[2.25rem] text-[13px] leading-[1.35] font-extrabold tracking-tight transition-colors"
                                            >
                                                {product.name}
                                            </h3>
                                        </Link>
                                        <div className="mt-auto pt-2.5">
                                            <div className="mb-2 flex items-center justify-between gap-1.5">
                                                <p className="text-foreground truncate text-[15px] leading-5 font-extrabold tracking-tight tabular-nums">
                                                    {product.price}
                                                </p>
                                                <Link
                                                    href={`/products/${product.slug}`}
                                                    aria-label={`Open ${product.name} details`}
                                                    className="bg-muted/70 text-foreground hover:bg-primary hover:text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full transition-colors"
                                                >
                                                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                                                </Link>
                                            </div>
                                            {canAddToCart ? (
                                                <button
                                                    type="button"
                                                    aria-label={`Add ${product.name} to cart`}
                                                    onClick={() => {
                                                        const res = addToCart(product, 1);
                                                        if (!res.added) {
                                                            toast.error(res.reason ?? 'Could not add item to cart.');
                                                            return;
                                                        }
                                                        toast.success(`${product.name} added to cart`, {
                                                            action: {
                                                                label: 'View Cart',
                                                                onClick: () => openCartDrawer('cart'),
                                                            },
                                                        });
                                                    }}
                                                    className={`focus-visible:ring-primary inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition-colors outline-none focus-visible:ring-2 ${
                                                        inCartQty > 0
                                                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                            : 'bg-primary text-primary-foreground hover:bg-primary/90'
                                                    }`}
                                                >
                                                    {inCartQty > 0 ? (
                                                        <>
                                                            <Check className="size-3.5" aria-hidden="true" />
                                                            <span className="tabular-nums">{inCartQty} in cart</span>
                                                            <Plus className="size-3" aria-hidden="true" />
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ShoppingCart className="size-3.5" aria-hidden="true" />
                                                            <span>Add to cart</span>
                                                        </>
                                                    )}
                                                </button>
                                            ) : (
                                                <Link
                                                    href={`/products/${product.slug}`}
                                                    className="bg-muted/80 text-foreground inline-flex h-8.5 w-full items-center justify-center rounded-xl px-2.5 text-xs font-bold"
                                                >
                                                    View details
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {/* Tablet & Desktop: unchanged Carousel */}
                    <div className="hidden sm:block">
                        <p id="featured-parts-instructions" className="sr-only">
                            Swipe to browse products. With this carousel focused, use the left and right arrow keys. Use Tab to reach each product.
                        </p>
                        <CarouselContent id="featured-parts-track" className="-my-3 -ml-4 items-stretch py-3">
                            {items.map((product, index) => {
                                const stock = STOCK_STYLES[product.stockStatus];
                                const titleId = `featured-part-${product.slug}`;
                                const inCartQty = getItemQuantity(product.id);
                                const canAddToCart = Boolean(product.id) && product.stockStatus !== 'Out of Stock';

                                return (
                                    <CarouselItem
                                        key={product.slug}
                                        aria-label={`${index + 1} of ${items.length}`}
                                        className="basis-[86%] pl-4 min-[480px]:basis-[68%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
                                    >
                                        <article
                                            aria-labelledby={titleId}
                                            className="group bg-card relative flex h-full flex-col overflow-hidden rounded-3xl border-0 text-left shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] transition-shadow duration-200 hover:shadow-[0_12px_28px_-14px_rgba(15,23,42,0.22)] motion-reduce:transition-none"
                                        >
                                            <Link
                                                href={`/products/${product.slug}`}
                                                tabIndex={-1}
                                                aria-hidden="true"
                                                className="bg-muted relative block aspect-[4/3] overflow-hidden"
                                            >
                                                <ProductImage key={product.image} src={product.image} name={product.name} />
                                                <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                                                    <span
                                                        title={product.brand}
                                                        className="bg-card/95 text-foreground min-w-0 truncate rounded-full px-2.5 py-1 text-xs font-semibold shadow-xs"
                                                    >
                                                        {product.brand}
                                                    </span>
                                                    <span
                                                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${stock.badge}`}
                                                    >
                                                        <span className={`size-1.5 shrink-0 rounded-full ${stock.dot}`} aria-hidden="true" />
                                                        {product.stockStatus}
                                                    </span>
                                                </div>
                                            </Link>
                                            <div className="flex flex-1 flex-col px-5 pt-5 pb-4">
                                                <p className="text-muted-foreground mb-2 text-xs leading-5 font-semibold tracking-[0.06em] uppercase">
                                                    {product.category}
                                                </p>
                                                <Link
                                                    href={`/products/${product.slug}`}
                                                    className="focus-visible:ring-primary rounded-md outline-none focus-visible:ring-2"
                                                >
                                                    <h3
                                                        id={titleId}
                                                        title={product.name}
                                                        className="text-foreground group-hover:text-primary min-h-12 text-base leading-6 font-extrabold tracking-tight transition-colors motion-reduce:transition-none"
                                                    >
                                                        {product.name}
                                                    </h3>
                                                </Link>
                                            </div>
                                            <div className="flex items-end justify-between gap-2 px-5 pb-5">
                                                <div className="min-w-0">
                                                    <p className="text-muted-foreground mb-1 text-xs font-medium">Price</p>
                                                    <p className="text-foreground text-xl leading-7 font-extrabold tracking-tight tabular-nums">
                                                        {product.price}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    {canAddToCart && (
                                                        <button
                                                            type="button"
                                                            aria-label={`Add ${product.name} to cart`}
                                                            onClick={() => {
                                                                const res = addToCart(product, 1);
                                                                if (!res.added) {
                                                                    toast.error(res.reason ?? 'Could not add item to cart.');
                                                                    return;
                                                                }
                                                                toast.success(`${product.name} added to cart`, {
                                                                    action: {
                                                                        label: 'View Cart',
                                                                        onClick: () => openCartDrawer('cart'),
                                                                    },
                                                                });
                                                            }}
                                                            className={`focus-visible:ring-primary inline-flex h-10 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-bold transition-colors outline-none focus-visible:ring-2 ${
                                                                inCartQty > 0
                                                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
                                                            }`}
                                                        >
                                                            {inCartQty > 0 ? (
                                                                <>
                                                                    <Check className="size-3.5" aria-hidden="true" />
                                                                    <span className="tabular-nums">{inCartQty}</span>
                                                                    <Plus className="size-3" aria-hidden="true" />
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <ShoppingCart className="size-3.5" aria-hidden="true" />
                                                                    <span>Add</span>
                                                                </>
                                                            )}
                                                        </button>
                                                    )}
                                                    <Link
                                                        href={`/products/${product.slug}`}
                                                        aria-label={`View ${product.name}`}
                                                        className="bg-muted/70 text-foreground hover:bg-primary hover:text-primary-foreground focus-visible:ring-primary flex size-10 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 motion-reduce:transition-none"
                                                    >
                                                        <ArrowUpRight className="size-4" aria-hidden="true" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </article>
                                    </CarouselItem>
                                );
                            })}
                        </CarouselContent>
                    </div>
                </Carousel>
            </div>
        </section>
    );
}
