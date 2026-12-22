import { type AutoProduct } from '@/data/products';
import { addToCart, openCartDrawer, useCart } from '@/lib/cart-store';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, Car, Check, Package, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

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
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none"
        />
    );
}
export function ProductCard({ product, viewMode = 'grid' }: ProductCardProps) {
    const list = viewMode === 'list';
    const { getItemQuantity } = useCart();
    const inCartQty = getItemQuantity(product.id);
    const canAddToCart = Boolean(product.id) && product.stockStatus !== 'Out of Stock';

    const handleAddToCart = () => {
        const result = addToCart(product, 1);
        if (!result.added) {
            toast.error(result.reason ?? 'Could not add item to cart.');
            return;
        }
        toast.success(`${product.name} added to cart`, {
            action: {
                label: 'View Cart',
                onClick: () => openCartDrawer('cart'),
            },
        });
    };

    return (
        <article
            aria-labelledby={`product-${product.slug}`}
            className={`group bg-card flex h-full min-w-0 overflow-hidden rounded-3xl border-0 text-left shadow-[0_4px_20px_-10px_rgba(15,23,42,0.13)] transition-shadow duration-200 hover:shadow-[0_12px_28px_-14px_rgba(15,23,42,0.2)] ${list ? 'flex-col sm:flex-row' : 'flex-col'}`}
        >
            <Link
                href={`/products/${product.slug}`}
                tabIndex={-1}
                aria-hidden="true"
                className={`bg-muted relative block aspect-[4/3] overflow-hidden ${list ? 'w-full shrink-0 sm:aspect-auto sm:w-52' : 'w-full'}`}
            >
                <ProductImage key={product.image} product={product} />
                <span className="bg-card/95 absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full px-3 py-1 text-xs font-semibold">
                    {product.itemType === 'car' && product.condition ? CONDITIONS[product.condition] : product.brand}
                </span>
                <span className={`absolute right-3 bottom-3 rounded-full px-3 py-1 text-xs font-bold ${STOCK_COLORS[product.stockStatus]}`}>
                    {product.stockStatus}
                </span>
            </Link>
            <div className="flex min-w-0 flex-1 flex-col p-5">
                <p className="text-muted-foreground mb-2 text-xs leading-5 font-semibold tracking-[0.05em] uppercase">{product.category}</p>
                <Link
                    href={`/products/${product.slug}`}
                    className="focus-visible:ring-primary rounded-md outline-none focus-visible:ring-2"
                >
                    <h2
                        id={`product-${product.slug}`}
                        className="group-hover:text-primary text-base leading-6 font-extrabold tracking-tight break-words transition-colors"
                    >
                        {product.name}
                    </h2>
                </Link>
                {list && <p className="text-muted-foreground mt-3 text-sm leading-6">{product.shortDesc}</p>}
                <p className="text-muted-foreground mt-2 text-xs leading-5 break-words">SKU: {product.sku}</p>
                <div className="mt-auto flex items-end justify-between gap-2.5 pt-5">
                    <div className="min-w-0">
                        <p className="text-xl leading-7 font-extrabold tracking-tight tabular-nums">{product.price}</p>
                        <p className="text-muted-foreground mt-1 truncate text-xs leading-5">{product.warranty}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                        {canAddToCart && (
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                aria-label={`Add ${product.name} to cart`}
                                className={`focus-visible:ring-primary inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors outline-none focus-visible:ring-2 ${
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
                            aria-label={`View details for ${product.name}`}
                            className="bg-muted/70 text-foreground hover:bg-primary hover:text-primary-foreground focus-visible:ring-primary flex size-10 shrink-0 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 motion-reduce:transition-none"
                        >
                            <ArrowUpRight className="size-4" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
}
