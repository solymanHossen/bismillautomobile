import { cn } from '@/lib/utils';
import { type ComponentProps } from 'react';

export function DataList({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="data-list" className={cn('divide-border min-w-0 divide-y', className)} {...props} />;
}

export function DataListRow({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="data-list-row" className={cn('hover:bg-muted/40 min-w-0 p-4.5 transition-colors', className)} {...props} />;
}

export function DataListToolbar({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="data-list-toolbar" className={cn('border-border border-b p-4 sm:p-5', className)} {...props} />;
}

export function DataListEmpty({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="data-list-empty" className={cn('text-muted-foreground px-6 py-12 text-center text-sm', className)} {...props} />;
}

export function DataListFooter({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="data-list-footer" className={cn('border-border border-t p-4 sm:p-5', className)} {...props} />;
}
