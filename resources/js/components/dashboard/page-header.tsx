import { cn } from '@/lib/utils';
import { type ComponentProps } from 'react';

export function DashboardPage({ className, children, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="dashboard-page"
            className={cn(
                'mx-auto flex w-full max-w-[100rem] min-w-0 flex-1 flex-col gap-6 px-4 pt-6 pb-10 sm:gap-7 sm:px-6 sm:pt-8 sm:pb-12 lg:px-9',
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}
export function DashboardPageHeader({ className, children, ...props }: ComponentProps<'header'>) {
    return (
        <header
            data-slot="page-header"
            className={cn('flex min-w-0 flex-col items-start justify-between gap-5 pt-1 pb-2 sm:flex-row sm:items-center', className)}
            {...props}
        >
            {children}
        </header>
    );
}
export function DashboardPageTitle({ className, children, ...props }: ComponentProps<'h1'>) {
    return (
        <h1
            data-slot="page-title"
            className={cn('text-foreground text-2xl leading-tight font-extrabold tracking-tight break-words sm:text-3xl', className)}
            {...props}
        >
            {children}
        </h1>
    );
}
export function DashboardPageDescription({ className, children, ...props }: ComponentProps<'p'>) {
    return (
        <p data-slot="page-description" className={cn('text-muted-foreground mt-2 max-w-2xl text-base leading-7', className)} {...props}>
            {children}
        </p>
    );
}
