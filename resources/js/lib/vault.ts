import { router } from '@inertiajs/react';
import { toast } from 'sonner';

export class VaultRequestError extends Error {
    constructor(
        public status: number,
        message: string,
    ) {
        super(message);
    }
}

export async function vaultRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    headers.set('X-Requested-With', 'XMLHttpRequest');
    const cookie = document.cookie.split('; ').find((item) => item.startsWith('XSRF-TOKEN='));
    if (cookie) headers.set('X-XSRF-TOKEN', decodeURIComponent(cookie.substring('XSRF-TOKEN='.length)));
    else {
        const token = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
        if (token) headers.set('X-CSRF-TOKEN', token);
    }
    if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
    const response = await fetch(url, { ...options, headers, credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) {
        const message =
            response.status === 403
                ? 'You no longer have permission for this action.'
                : response.status === 423
                  ? 'Your vault session has expired.'
                  : response.status === 422
                    ? 'Please review the selected permissions or files.'
                    : 'The vault request could not be completed.';
        throw new VaultRequestError(response.status, message);
    }
    return response.status === 204 ? (undefined as T) : response.json();
}

export function vaultError(error: unknown): void {
    if (error instanceof DOMException && error.name === 'AbortError') return;
    if (error instanceof VaultRequestError && (error.status === 423 || error.status === 419)) {
        router.visit('/admin/vault/unlock', { replace: true });
        return;
    }
    toast.error(error instanceof VaultRequestError ? error.message : 'Unable to connect to the secure vault.');
}

export function fileSize(size: number): string {
    return size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.ceil(size / 1024))} KB`;
}
