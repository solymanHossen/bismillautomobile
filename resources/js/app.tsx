import 'nprogress/nprogress.css';
import '../css/app.css';

import { Toaster } from '@/components/ui/sonner';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import NProgress from 'nprogress';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

NProgress.configure({ showSpinner: false, speed: 250, easing: 'ease-out' });

router.on('start', (event) => {
    if (event.detail.visit.showProgress !== false) NProgress.start();
});

router.on('finish', (event) => {
    if (event.detail.visit.showProgress !== false) NProgress.done();
});

router.on('success', (event) => {
    const pageProps = event.detail.page.props as {
        flash?: { success?: string | null; error?: string | null };
        errors?: Record<string, string>;
    };

    if (pageProps.flash?.success) {
        toast.success(pageProps.flash.success);
    }
    if (pageProps.flash?.error) {
        toast.error(pageProps.flash.error);
    }
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx')).then((m) => m.default),
    setup({ el, App, props }) {
        const root = createRoot(el);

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
