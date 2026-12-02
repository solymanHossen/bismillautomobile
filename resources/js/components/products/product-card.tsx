import { Link } from '@inertiajs/react';
import { ArrowRight, Car, Package, ShieldCheck, Tag } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { type AutoProduct } from '@/data/products';

interface ProductCardProps {
    product: AutoProduct;
    viewMode?: 'grid' | 'list';
}

const CONDITION_LABELS: Record<NonNullable<AutoProduct['condition']>, string> = {
    new: 'Brand New',
    reconditioned: 'Reconditioned',
    used: 'Used',
};

function StockStatusBadge({ status }: { status: AutoProduct['stockStatus'] }) {
    if (status === 'Out of Stock') {
        return (
            <Badge variant="destructive" className="rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-xs">
                Out of Stock
            </Badge>
        );
    }

    if (status === 'Limited Stock') {
        return (
            <Badge className="rounded-full border border-amber-500/30 bg-amber-500/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                Limited Stock
            </Badge>
        );
    }

    return (
        <Badge className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-xs">
            In Stock
        </Badge>
    );
}

function ProductImage({
    src,
    alt,
    isCar,
    className = '',
}: {
    src?: string;
    alt: string;
    isCar: boolean;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-muted/70 via-muted/40 to-background text-muted-foreground/60">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    {isCar ? <Car className="h-6 w-6" /> : <Package className="h-6 w-6" />}
                </div>
                <span className="text-[11px] font-semibold tracking-wide uppercase text-muted-foreground/70">
                    {isCar ? 'Vehicle Image' : 'Genuine Part'}
                </span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
        />
    );
}

export function ProductCard({ product, viewMode = 'grid' }: ProductCardProps) {
    const isCar = product.itemType === 'car';
    const conditionLabel = product.condition ? CONDITION_LABELS[product.condition] : 'Brand New';

    if (viewMode === 'list') {
        return (
            <Link href={`/products/${product.slug}`} className="group block">
                <Card className="relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl">
                    <div className="flex flex-col sm:flex-row">
                        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted/40 sm:aspect-auto sm:w-56 md:w-64">
                            <ProductImage src={product.image} alt={product.name} isCar={isCar} />
                            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                <Badge
                                    variant="secondary"
                                    className="rounded-full bg-background/90 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-xs"
                                >
                                    {isCar ? 'Car' : 'Part'}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className="rounded-full border-border/70 bg-background/90 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-xs"
                                >
                                    {conditionLabel}
                                </Badge>
                            </div>
                        </div>

                        <CardContent className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span className="font-bold text-foreground/80">{product.brand}</span>
                                        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                                            {product.sku}
                                        </span>
                                    </div>
                                    <StockStatusBadge status={product.stockStatus} />
                                </div>

                                <h2 className="text-base font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-lg">
                                    {product.name}
                                </h2>

                                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                    {product.shortDesc}
                                </p>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-muted-foreground">
                                    <span className="inline-flex items-center gap-1">
                                        <Tag className="h-3 w-3 text-primary" />
                                        {product.category}
                                    </span>
                                    {product.compatibility && (
                                        <span className="line-clamp-1">
                                            Fits: <strong className="font-semibold text-foreground/80">{product.compatibility}</strong>
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                                <div>
                                    <p className="text-lg font-black tracking-tight text-primary">{product.price}</p>
                                    <p className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                                        <ShieldCheck className="h-3 w-3 text-primary" />
                                        {product.warranty}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold text-foreground group-hover:text-primary">
                                    <span>View Details</span>
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
                                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </div>
                </Card>
            </Link>
        );
    }

    return (
        <Link href={`/products/${product.slug}`} className="group block h-full">
            <Card className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/40">
                    <ProductImage src={product.image} alt={product.name} isCar={isCar} />

                    <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/20 to-transparent" />

                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <Badge
                            variant="secondary"
                            className="rounded-full bg-background/92 px-2.5 py-0.5 text-[10px] font-bold text-foreground shadow-xs backdrop-blur-xs"
                        >
                            {isCar ? 'Car' : 'Part'}
                        </Badge>
                        <Badge
                            variant="outline"
                            className="rounded-full border-border/60 bg-background/92 px-2.5 py-0.5 text-[10px] font-semibold text-foreground/90 shadow-xs backdrop-blur-xs"
                        >
                            {conditionLabel}
                        </Badge>
                    </div>

                    <div className="absolute right-3 bottom-3">
                        <StockStatusBadge status={product.stockStatus} />
                    </div>
                </div>

                <CardContent className="flex flex-1 flex-col justify-between p-4">
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span className="truncate font-bold text-foreground/80">{product.brand}</span>
                            <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium">
                                {product.sku}
                            </span>
                        </div>

                        <h2 className="line-clamp-2 text-[15px] font-extrabold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                            {product.name}
                        </h2>

                        <p className="line-clamp-1 text-xs font-medium text-muted-foreground">
                            <Tag className="mr-1 inline h-3 w-3 text-primary" />
                            {product.category}
                        </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                        <div className="min-w-0 pr-2">
                            <p className="text-base font-black tracking-tight text-primary">{product.price}</p>
                            <p className="line-clamp-1 text-[11px] font-medium text-muted-foreground">
                                {product.warranty}
                            </p>
                        </div>

                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </div>
                    </div>
                </CardContent>

                {/* Subtle Hero-Signature Crimson Bottom Accent on Hover */}
                <div
                    className="pointer-events-none absolute bottom-0 left-1/2 h-1 w-16 -translate-x-1/2 bg-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                        clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)',
                    }}
                />
            </Card>
        </Link>
    );
}
