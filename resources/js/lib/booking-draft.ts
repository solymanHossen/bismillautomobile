import { router } from '@inertiajs/react';

const INTENT_STORAGE_KEY = 'bismillah_booking_intent_v1';
const INTENT_TTL_MS = 30 * 60 * 1000; // 30 minutes

export type BookingIntentInput =
    | {
          kind: 'quick';
          mode: 'workshop' | 'rental';
          preset?: string;
          label?: string;
      }
    | {
          kind: 'rent_car';
          carId: number | string;
          label?: string;
      }
    | {
          kind: 'product_order';
          productSlug: string;
          label?: string;
      }
    | {
          kind: 'cart_checkout';
          label?: string;
      };

export type PendingBookingIntent = BookingIntentInput & {
    returnPath: string;
    expiresAt: number;
};

export function getCurrentRelativeUrl(): string {
    if (typeof window === 'undefined') return '/';
    return `${window.location.pathname}${window.location.search}`;
}

export function saveBookingIntent(intent: BookingIntentInput & { returnPath?: string }): string {
    const returnPath = intent.returnPath ?? getCurrentRelativeUrl();

    if (typeof window !== 'undefined') {
        try {
            const payload = {
                ...intent,
                returnPath,
                expiresAt: Date.now() + INTENT_TTL_MS,
            };
            window.sessionStorage.setItem(INTENT_STORAGE_KEY, JSON.stringify(payload));
        } catch {
            // Ignore storage restrictions.
        }
    }

    return returnPath;
}

export function readBookingIntent(): PendingBookingIntent | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.sessionStorage.getItem(INTENT_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as PendingBookingIntent;
        if (!parsed || typeof parsed !== 'object' || typeof parsed.expiresAt !== 'number') {
            clearBookingIntent();
            return null;
        }
        if (Date.now() > parsed.expiresAt) {
            clearBookingIntent();
            return null;
        }
        return parsed;
    } catch {
        clearBookingIntent();
        return null;
    }
}

export function clearBookingIntent(): void {
    if (typeof window === 'undefined') return;
    try {
        window.sessionStorage.removeItem(INTENT_STORAGE_KEY);
    } catch {
        // Ignore storage restrictions.
    }
}

export function matchesCurrentPath(returnPath: string): boolean {
    if (typeof window === 'undefined') return false;
    const expectedPath = returnPath.split(/[?#]/)[0] || '/';
    return window.location.pathname === expectedPath;
}

export function redirectToBookingAuth(intent: BookingIntentInput, target: 'login' | 'verify-email' = 'login'): void {
    const returnPath = saveBookingIntent(intent);
    const params = new URLSearchParams({ redirect: returnPath });
    if (target === 'login') {
        params.set('booking', '1');
    }
    router.visit(`/${target}?${params.toString()}`);
}
