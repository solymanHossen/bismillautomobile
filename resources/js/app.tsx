import 'nprogress/nprogress.css';
import '../css/app.css';

import { Toaster } from '@/components/ui/sonner';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import NProgress from 'nprogress';
import type { ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
    interface Window {
        __bismillahInertiaCleanup?: () => void;
        __bismillahAppRoot?: Root;
    }
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

NProgress.configure({ showSpinner: false, speed: 250, easing: 'ease-out' });

// Ensure global Inertia listeners are never stacked across Vite HMR reloads.
window.__bismillahInertiaCleanup?.();

const handledFlashObjects = new WeakSet<object>();
let lastFlashToast: { type: 'success' | 'error'; message: string; at: number } | null = null;

function emitFlashToast(type: 'success' | 'error', message: string): void {
    const now = Date.now();
    if (lastFlashToast && lastFlashToast.type === type && lastFlashToast.message === message && now - lastFlashToast.at < 2000) {
        return;
    }
    lastFlashToast = { type, message, at: now };

    if (type === 'success') {
        toast.success(message, { id: `flash-success:${message}` });
    } else {
        toast.error(message, { id: `flash-error:${message}` });
    }
}

const removeStartListener = router.on('start', (event) => {
    if (event.detail.visit.showProgress !== false) NProgress.start();
});

const removeFinishListener = router.on('finish', (event) => {
    if (event.detail.visit.showProgress !== false) NProgress.done();
});

const removeSuccessListener = router.on('success', (event) => {
    const pageProps = event.detail.page.props as {
        flash?: { success?: string | null; error?: string | null };
        errors?: Record<string, string>;
    };

    const flash = pageProps.flash;
    if (!flash || typeof flash !== 'object') {
        return;
    }

    // Never replay the exact same flash object (e.g., if preserved across a partial reload).
    if (handledFlashObjects.has(flash)) {
        return;
    }
    handledFlashObjects.add(flash);

    if (flash.success) {
        emitFlashToast('success', flash.success);
    }
    if (flash.error) {
        emitFlashToast('error', flash.error);
    }
});

const cleanupInertiaListeners = () => {
    removeStartListener();
    removeFinishListener();
    removeSuccessListener();
};

window.__bismillahInertiaCleanup = cleanupInertiaListeners;

if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        cleanupInertiaListeners();
    });
}

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx')).then((m) => m.default),
    setup({ el, App, props }) {
        const root = window.__bismillahAppRoot ?? createRoot(el);
        window.__bismillahAppRoot = root;

        root.render(
            <>
                <App {...props} />
                <Toaster position="top-right" closeButton />
            </>,
        );
    },
    progress: false,
});

// This will set light / dark mode on load...
initializeTheme();
