import { Card } from '@/components/ui/card';
import { type LucideIcon } from 'lucide-react';

interface DashboardStatCardProps {
    title: string;
    value: number;
    description: string;
    icon: LucideIcon;
}

export function DashboardStatCard({ title, value, description, icon: Icon }: DashboardStatCardProps) {
    return (
        <Card variant="panel" className="p-4.5 sm:px-6 sm:py-5.5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-muted-foreground min-w-0 text-sm leading-6 font-semibold">{title}</p>
                <span className="bg-primary/7 text-primary hidden size-10 shrink-0 items-center justify-center rounded-xl xl:flex">
                    <Icon className="size-[1.125rem]" strokeWidth={1.75} aria-hidden="true" />
                </span>
            </div>
            <p className="mt-4 text-[2rem] leading-none font-extrabold tracking-[-0.04em] tabular-nums lg:text-[2.25rem]">{value.toLocaleString()}</p>
            <p className="text-muted-foreground mt-3 hidden text-sm leading-6 lg:block">{description}</p>
        </Card>
    );
}
