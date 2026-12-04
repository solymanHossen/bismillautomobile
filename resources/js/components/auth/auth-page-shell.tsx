import { BrandLogo } from '@/components/landing/brand-logo';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

export function AuthPageShell({ children }: { children: ReactNode }) {
    return (
        <div className="bg-muted/35 text-foreground min-h-screen font-sans">
            <header className="bg-card border-border/60 border-b">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        aria-label="Bismillah Automobile home"
                        className="focus-visible:ring-ring inline-flex min-h-11 items-center rounded-lg outline-none focus-visible:ring-2"
                    >
                        <BrandLogo className="gap-2 [&_img]:h-8" />
                    </Link>
                    <Link
                        href="/"
                        className="text-muted-foreground hover:text-primary focus-visible:ring-ring inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold outline-none focus-visible:ring-2"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        <span>Home</span>
                    </Link>
                </div>
            </header>
            <main className="mx-auto w-full max-w-[30rem] px-4 py-7 sm:py-10">{children}</main>
        </div>
    );
}
