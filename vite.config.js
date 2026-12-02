import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.jsx',
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    esbuild: {
        jsx: 'automatic',
    },
    server: {
        watch: {
            usePolling: true,
            interval: 500,
            ignored: [
                '**/vendor/**',
                '**/storage/**',
                '**/public/build/**',
                '**/node_modules/**',
                '**/.git/**',
            ],
        },
    },
});
