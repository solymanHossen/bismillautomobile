import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    const { state, setOpen, isMobile, setOpenMobile } = useSidebar();
    const currentPath = page.url.split('?')[0].replace(/\/$/, '') || '/';
    const closeMobileNavigation = () => {
        if (isMobile) setOpenMobile(false);
    };

    const isUrlActive = (url: string) => {
        if (url === '/dashboard') {
            return currentPath === '/dashboard';
        }
        return currentPath === url || currentPath.startsWith(url + '/');
    };

    return (
        <SidebarGroup className="px-3 py-2 group-data-[collapsible=icon]:px-3.5">
            <SidebarGroupLabel className="text-muted-foreground/80 px-2 text-xs font-semibold tracking-wider uppercase">Workspace</SidebarGroupLabel>
            <SidebarMenu className="mt-1.5 space-y-1">
                {items.map((item) => {
                    if (item.items && item.items.length > 0) {
                        const hasActiveChild = item.items.some((sub) => isUrlActive(sub.url));

                        return (
                            <Collapsible key={item.title} asChild defaultOpen={hasActiveChild} className="group/collapsible">
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton
                                            tooltip={item.title}
                                            aria-label={item.title}
                                            isActive={hasActiveChild}
                                            onClick={() => {
                                                if (state === 'collapsed' && !isMobile) setOpen(true);
                                            }}
                                            className="h-11 cursor-pointer px-3 text-sm font-semibold"
                                        >
                                            {item.icon && <item.icon className="h-4 w-4" />}
                                            <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                                            <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[collapsible=icon]:hidden group-data-[state=open]/collapsible:rotate-90" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub className="border-border mt-1 ml-4.5 space-y-0.5 pl-3">
                                            {item.items.map((subItem) => (
                                                <SidebarMenuSubItem key={subItem.url}>
                                                    <SidebarMenuSubButton asChild isActive={isUrlActive(subItem.url)} className="h-11 text-sm">
                                                        <Link
                                                            href={subItem.url}
                                                            prefetch
                                                            onClick={closeMobileNavigation}
                                                            aria-current={isUrlActive(subItem.url) ? 'page' : undefined}
                                                            className="flex w-full items-center justify-between gap-2"
                                                        >
                                                            <span className="flex items-center gap-2 truncate">
                                                                {subItem.icon && <subItem.icon className="h-3.5 w-3.5 shrink-0" />}
                                                                <span className="truncate">{subItem.title}</span>
                                                            </span>
                                                            {typeof subItem.badge === 'number' && subItem.badge > 0 && (
                                                                <span className="bg-primary text-primary-foreground ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold">
                                                                    {subItem.badge > 99 ? '99+' : subItem.badge}
                                                                </span>
                                                            )}
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            ))}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                </SidebarMenuItem>
                            </Collapsible>
                        );
                    }

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isUrlActive(item.url)}
                                tooltip={item.title}
                                aria-label={item.title}
                                className="h-11 px-3 text-sm font-semibold"
                            >
                                <Link
                                    href={item.url}
                                    prefetch
                                    onClick={closeMobileNavigation}
                                    aria-current={isUrlActive(item.url) ? 'page' : undefined}
                                >
                                    {item.icon && <item.icon className="h-4 w-4" />}
                                    <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
