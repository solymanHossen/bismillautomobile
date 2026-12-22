import { type AutoProduct } from '@/data/products';
import { useSyncExternalStore } from 'react';

const CART_STORAGE_KEY = 'bismillah_shopping_cart_v1';
const CART_CHANGE_EVENT = 'bismillah-cart-updated';
export const OPEN_CART_DRAWER_EVENT = 'open-cart-drawer';

export interface CartItem {
    productId: number;
    slug: string;
    name: string;
    brand: string;
    sku: string;
    image: string;
    priceNumeric: number;
    stockQty: number;
    stockStatus: AutoProduct['stockStatus'];
    quantity: number;
}

const EMPTY_ITEMS: CartItem[] = [];
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_ITEMS;

function parseNumericPrice(product: AutoProduct): number {
    if (typeof product.priceNumeric === 'number' && !Number.isNaN(product.priceNumeric)) {
        return product.priceNumeric;
    }
    const parsed = Number(String(product.price).replace(/[^0-9.]/g, ''));
    return Number.isNaN(parsed) ? 0 : Math.round(parsed);
}

function readSnapshot(): CartItem[] {
    if (typeof window === 'undefined') return EMPTY_ITEMS;
    try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY);
        if (raw === cachedRaw) {
            return cachedItems;
        }
        cachedRaw = raw;
        if (!raw) {
            cachedItems = EMPTY_ITEMS;
            return cachedItems;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            cachedItems = EMPTY_ITEMS;
            return cachedItems;
        }
        cachedItems = parsed.filter(
            (item): item is CartItem =>
                Boolean(item) &&
                typeof item === 'object' &&
                typeof item.productId === 'number' &&
                item.productId > 0 &&
                typeof item.quantity === 'number' &&
                item.quantity > 0,
        );
        return cachedItems;
    } catch {
        cachedRaw = null;
        cachedItems = EMPTY_ITEMS;
        return cachedItems;
    }
}

function writeSnapshot(items: CartItem[]): void {
    if (typeof window === 'undefined') return;
    try {
        const serialized = JSON.stringify(items);
        window.localStorage.setItem(CART_STORAGE_KEY, serialized);
        cachedRaw = serialized;
        cachedItems = items;
    } catch {
        cachedItems = items;
    }
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
}

function subscribe(listener: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === CART_STORAGE_KEY) {
            listener();
        }
    };
    window.addEventListener(CART_CHANGE_EVENT, listener);
    window.addEventListener('storage', onStorage);
    return () => {
        window.removeEventListener(CART_CHANGE_EVENT, listener);
        window.removeEventListener('storage', onStorage);
    };
}

export function addToCart(
    product: AutoProduct,
    qty = 1,
): { added: boolean; quantity: number; capped: boolean; reason?: string } {
    if (!product.id || product.stockStatus === 'Out of Stock') {
        return { added: false, quantity: 0, capped: false, reason: 'This item is currently out of stock.' };
    }

    const maxStock = Math.max(1, product.stockQty ?? 100);
    const current = readSnapshot();
    const existing = current.find((item) => item.productId === product.id);
    const requestedQty = Math.max(1, Math.floor(qty));
    const nextQty = Math.min(maxStock, (existing?.quantity ?? 0) + requestedQty);
    const capped = (existing?.quantity ?? 0) + requestedQty > maxStock;

    if (existing && existing.quantity >= maxStock) {
        return {
            added: false,
            quantity: existing.quantity,
            capped: true,
            reason: `Maximum available stock (${maxStock}) is already in your cart.`,
        };
    }

    const nextItem: CartItem = {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        sku: product.sku,
        image: product.image,
        priceNumeric: parseNumericPrice(product),
        stockQty: maxStock,
        stockStatus: product.stockStatus,
        quantity: nextQty,
    };

    const nextList = existing
        ? current.map((item) => (item.productId === product.id ? nextItem : item))
        : [...current, nextItem];

    writeSnapshot(nextList);

    return { added: true, quantity: nextQty, capped };
}

export function updateCartQuantity(productId: number, qty: number): void {
    const current = readSnapshot();
    if (qty <= 0) {
        writeSnapshot(current.filter((item) => item.productId !== productId));
        return;
    }

    const nextList = current.map((item) => {
        if (item.productId !== productId) return item;
        const clamped = Math.max(1, Math.min(item.stockQty || 100, Math.floor(qty)));
        return { ...item, quantity: clamped };
    });

    writeSnapshot(nextList);
}

export function removeFromCart(productId: number): void {
    const current = readSnapshot();
    writeSnapshot(current.filter((item) => item.productId !== productId));
}

export function clearCart(): void {
    writeSnapshot(EMPTY_ITEMS);
}

export function openCartDrawer(step: 'cart' | 'checkout' = 'cart'): void {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(OPEN_CART_DRAWER_EVENT, { detail: { step } }));
}

export function useCart() {
    const items = useSyncExternalStore(subscribe, readSnapshot, () => EMPTY_ITEMS);
    const itemCount = items.length;
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.priceNumeric * item.quantity, 0);

    const getItemQuantity = (productId?: number): number => {
        if (!productId) return 0;
        return items.find((item) => item.productId === productId)?.quantity ?? 0;
    };

    return {
        items,
        itemCount,
        totalUnits,
        subtotal,
        getItemQuantity,
    };
}
