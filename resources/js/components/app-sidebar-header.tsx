import { Breadcrumbs } from '@/components/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType, type SharedData, type UserRole } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Bell, CheckCheck, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

const roleLabels: Record<UserRole, string> = {
    'super-admin': 'Super Admin',
    staff: 'Staff',
    customer: 'Customer',
};

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { auth, adminNotifications } = usePage<SharedData>().props;
    const role = auth?.user?.role;
    const [open, setOpen] = useState(false);

    const unreadCount = adminNotifications?.unreadCount ?? 0;
    const lowStockCount = adminNotifications?.lowStockCount ?? 0;
    const totalBadge = unreadCount + lowStockCount;
    const items = adminNotifications?.items ?? [];
    const lowStockItems = adminNotifications?.lowStockItems ?? [];

    const handleOpenItem = (category: 'orders' | 'bookings' | 'rent_bookings', href: string) => {
        setOpen(false);
        router.post(
            '/admin/notifications/seen',
            { category },
            {
                preserveScroll: true,
                onSuccess: () => router.visit(href),
            },
        );
    };

    const handleMarkAllSeen = () => {
        router.post('/admin/notifications/seen', { category: 'all' }, { preserveScroll: true });
    };

    return (
        <header className="border-sidebar-border/60 flex h-16 shrink-0 items-center justify-between gap-4 border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-8">
            <div className="flex items-center gap-3 text-base font-semibold">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex items-center gap-3">
                {adminNotifications && (
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                className="relative h-9 w-9 rounded-full"
                                aria-label="Notifications"
                            >
                                <Bell className="h-4 w-4" />
                                {totalBadge > 0 && (
                                    <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold">
                                        {totalBadge > 99 ? '99+' : totalBadge}
                                    </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-80 p-0 sm:w-96">
                            <div className="border-border flex items-center justify-between border-b px-4 py-3">
                                <div>
                                    <p className="text-sm font-bold text-foreground">Notifications</p>
                                    <p className="text-xs text-muted-foreground">
                                        {unreadCount > 0 ? `${unreadCount} new activity` : 'All new orders & bookings viewed'}
                                    </p>
                                </div>
                                {unreadCount > 0 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleMarkAllSeen}
                                        className="h-7 gap-1 px-2 text-xs"
                                    >
                                        <CheckCheck className="h-3.5 w-3.5" />
                                        <span>Mark read</span>
                                    </Button>
                                )}
                            </div>

                            <div className="max-h-80 divide-y divide-border overflow-y-auto">
                                {items.length === 0 && lowStockItems.length === 0 ? (
                                    <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                                        No new notifications right now.
                                    </div>
                                ) : (
                                    <>
                                        {items.map((item) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => handleOpenItem(item.category, item.href)}
                                                className="hover:bg-muted/50 flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-bold text-foreground">{item.title}</span>
                                                    <span className="text-[11px] text-muted-foreground">{item.time}</span>
                                                </div>
                                                <span className="text-xs text-muted-foreground">{item.subtitle}</span>
                                            </button>
                                        ))}

                                        {lowStockItems.length > 0 && (
                                            <div className="bg-amber-500/5 px-4 py-3">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <span className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                                                        <AlertTriangle className="h-3.5 w-3.5" />
                                                        Low Stock ({lowStockCount})
                                                    </span>
                                                    <Link
                                                        href="/admin/stock"
                                                        onClick={() => setOpen(false)}
                                                        className="text-primary text-xs font-semibold hover:underline"
                                                    >
                                                        Manage Stock
                                                    </Link>
                                                </div>
                                                <div className="space-y-1">
                                                    {lowStockItems.slice(0, 4).map((p) => (
                                                        <div key={p.id} className="flex items-center justify-between text-xs">
                                                            <span className="truncate text-foreground">{p.name}</span>
                                                            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                                                                {p.stockQty} left
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </PopoverContent>
                    </Popover>
                )}

                {role && (
                    <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/15 gap-1.5 border px-3 py-1 text-xs font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{roleLabels[role] ?? role}</span>
                    </Badge>
                )}
            </div>
        </header>
    );
}
