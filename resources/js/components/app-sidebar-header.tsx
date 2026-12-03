import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType, type SharedData, type UserRole } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Bell, CheckCheck, Globe, ShieldCheck } from 'lucide-react';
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
        <header
            data-slot="app-sidebar-header"
            className="border-border/75 bg-card/95 sticky top-0 z-30 flex h-18 min-w-0 shrink-0 items-center justify-between gap-3 border-b px-4 backdrop-blur-xl sm:px-6 lg:px-9"
        >
            <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                <SidebarTrigger variant="toolbar" size="icon-lg" />
                <Separator orientation="vertical" className="hidden h-5 shrink-0 sm:block" />
                <div className="min-w-0 overflow-hidden">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                <Button variant="toolbar" size="comfortable" asChild className="hidden sm:inline-flex">
                    <Link href="/">
                        <Globe className="size-4" aria-hidden="true" />
                        View website
                    </Link>
                </Button>
                <AppearanceToggleDropdown
                    className="flex shrink-0 items-center"
                    triggerVariant="toolbar"
                    triggerSize="icon-lg"
                    contentClassName="max-w-[calc(100vw-2rem)] rounded-2xl border-border shadow-lg"
                />
                {adminNotifications && (
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <Button variant="toolbar" size="icon-lg" className="relative" aria-label="Notifications">
                                <Bell className="size-4" />
                                {totalBadge > 0 && (
                                    <span className="bg-primary text-primary-foreground ring-card absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[0.625rem] leading-none font-bold tabular-nums ring-2">
                                        {totalBadge > 99 ? '99+' : totalBadge}
                                    </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-0">
                            <div className="border-border flex items-center justify-between border-b px-4 py-3">
                                <div>
                                    <p className="text-foreground text-sm font-bold">Notifications</p>
                                    <p className="text-muted-foreground text-sm">
                                        {unreadCount > 0 ? `${unreadCount} new activity` : 'All new orders & bookings viewed'}
                                    </p>
                                </div>
                                {unreadCount > 0 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleMarkAllSeen}
                                        className="h-10 gap-1.5 rounded-lg px-3 text-sm"
                                    >
                                        <CheckCheck className="h-3.5 w-3.5" />
                                        <span>Mark read</span>
                                    </Button>
                                )}
                            </div>

                            <div className="divide-border max-h-80 divide-y overflow-y-auto">
                                {items.length === 0 && lowStockItems.length === 0 ? (
                                    <div className="text-muted-foreground px-4 py-8 text-center text-sm">No new notifications right now.</div>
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
                                                    <span className="text-foreground text-sm font-bold">{item.title}</span>
                                                    <span className="text-muted-foreground text-xs">{item.time}</span>
                                                </div>
                                                <span className="text-muted-foreground text-sm">{item.subtitle}</span>
                                            </button>
                                        ))}

                                        {lowStockItems.length > 0 && (
                                            <div className="bg-amber-500/5 px-4 py-3">
                                                <div className="mb-2 flex items-center justify-between">
                                                    <span className="flex items-center gap-1.5 text-sm font-bold text-amber-600 dark:text-amber-400">
                                                        <AlertTriangle className="h-3.5 w-3.5" />
                                                        Low Stock ({lowStockCount})
                                                    </span>
                                                    <Link
                                                        href="/admin/stock"
                                                        onClick={() => setOpen(false)}
                                                        className="text-primary text-sm font-semibold hover:underline"
                                                    >
                                                        Manage Stock
                                                    </Link>
                                                </div>
                                                <div className="space-y-1">
                                                    {lowStockItems.slice(0, 4).map((p) => (
                                                        <div key={p.id} className="flex items-center justify-between text-sm">
                                                            <span className="text-foreground truncate">{p.name}</span>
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
                    <Badge
                        variant="outline"
                        className="border-border/75 bg-muted/50 text-muted-foreground hidden h-11 shrink-0 gap-2 rounded-xl px-3.5 text-sm font-medium xl:inline-flex"
                    >
                        <ShieldCheck className="size-4" aria-hidden="true" />
                        <span>{roleLabels[role] ?? role}</span>
                    </Badge>
                )}
            </div>
        </header>
    );
}
