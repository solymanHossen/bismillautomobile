import { type AutoProduct } from '@/data/products';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Car, Package } from 'lucide-react';
import { useState } from 'react';

interface ProductCardProps {
    product: AutoProduct;
    viewMode?: 'grid' | 'list';
}
const CONDITIONS = { new: 'Brand new', reconditioned: 'Reconditioned', used: 'Used' };
const STOCK_COLORS = {
    'In Stock': 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    'Limited Stock': 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-300',
    'Out of Stock': 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
};
function ProductImage({ product }: { product: AutoProduct }) {
    const [failed, setFailed] = useState(false);
    if (failed || !product.image)
        return (
            <div
                role="img"
                aria-label={`${product.name}: image unavailable`}
                className="text-muted-foreground flex size-full flex-col items-center justify-center gap-3 text-sm"
            >
                {product.itemType === 'car' ? <Car className="size-9" aria-hidden="true" /> : <Package className="size-9" aria-hidden="true" />}Image
                unavailable
            </div>
        );
    return (
        <img
            src={product.image}
            alt=""
            width={960}
            height={720}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="size-full object-cover"
        />
    );
}
export function ProductCard({ product, viewMode = 'grid' }: ProductCardProps) {
    const list = viewMode === 'list';
    return (
        <Link
            href={`/products/${product.slug}`}
            aria-labelledby={`product-${product.slug}`}
            className={`group bg-card focus-visible:ring-primary flex h-full min-w-0 overflow-hidden rounded-3xl border-0 text-left shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] outline-none focus-visible:ring-2 focus-visible:ring-inset ${list ? 'flex-col sm:flex-row' : 'flex-col'}`}
        >
            <div className={`bg-muted relative aspect-[4/3] overflow-hidden ${list ? 'w-full shrink-0 sm:aspect-auto sm:w-52' : 'w-full'}`}>
                <ProductImage key={product.image} product={product} />
                <span className="bg-card/95 absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full px-3 py-1 text-xs font-semibold">
                    {product.itemType === 'car' && product.condition ? CONDITIONS[product.condition] : product.brand}
                </span>
                <span className={`absolute right-3 bottom-3 rounded-full px-3 py-1 text-xs font-bold ${STOCK_COLORS[product.stockStatus]}`}>
                    {product.stockStatus}
                </span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-5">
                <p className="text-muted-foreground mb-2 text-xs leading-5 font-semibold tracking-[0.05em] uppercase">{product.category}</p>
                <h2 id={`product-${product.slug}`} className="group-hover:text-primary text-base leading-6 font-extrabold tracking-tight break-words">
                    {product.name}
                </h2>
                {list && <p className="text-muted-foreground mt-3 text-sm leading-6">{product.shortDesc}</p>}
                <p className="text-muted-foreground mt-2 text-xs leading-5 break-words">SKU: {product.sku}</p>
                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                    <div className="min-w-0">
                        <p className="text-xl leading-7 font-extrabold tracking-tight tabular-nums">{product.price}</p>
                        <p className="text-muted-foreground mt-1 text-xs leading-5 break-words">{product.warranty}</p>
                    </div>
                    <span
                        className="bg-muted/70 text-foreground group-hover:bg-primary group-hover:text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full transition-colors motion-reduce:transition-none"
                        aria-hidden="true"
                    >
                        <ArrowUpRight className="size-5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
