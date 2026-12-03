import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

interface CountFilterButtonProps extends Omit<ComponentProps<typeof Button>, 'variant'> {
    active: boolean;
    count: number;
}

export function CountFilterButton({ active, count, children, className, size = 'comfortable', ...props }: CountFilterButtonProps) {
    return (
        <Button
            {...props}
            size={size}
            variant={active ? 'default' : 'outline'}
            aria-pressed={active}
            className={cn('gap-2 whitespace-nowrap', className)}
        >
            <span>{children}</span>
            <span
                className={cn(
                    'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums',
                    active ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground',
                )}
            >
                {count.toLocaleString()}
            </span>
        </Button>
    );
}
