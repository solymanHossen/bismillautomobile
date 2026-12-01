import { Breadcrumbs } from '@/components/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType, type SharedData, type UserRole } from '@/types';
import { usePage } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';

const roleLabels: Record<UserRole, string> = {
    'super-admin': 'Super Admin',
    staff: 'Staff',
    customer: 'Customer',
};

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { auth } = usePage<SharedData>().props;
    const role = auth?.user?.role;

    return (
        <header className="border-sidebar-border/60 flex h-16 shrink-0 items-center justify-between gap-4 border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-8">
            <div className="flex items-center gap-3 text-base font-semibold">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            {role && (
                <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/15 gap-1.5 border px-3 py-1 text-xs font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{roleLabels[role] ?? role}</span>
                </Badge>
            )}
        </header>
    );
}
