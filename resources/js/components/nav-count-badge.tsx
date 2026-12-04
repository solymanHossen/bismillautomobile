import { cn } from '@/lib/utils';

export function NavCountBadge({ count = 0, className }: { count?: number; className?: string }) {
    if (count <= 0) return null;
    return (
        <span
            title={`${count.toLocaleString()} items needing attention`}
            className={cn(
                'bg-primary text-primary-foreground ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs leading-none font-bold tabular-nums',
                className,
            )}
        >
            {count > 99 ? '99+' : count}
        </span>
    );
}
