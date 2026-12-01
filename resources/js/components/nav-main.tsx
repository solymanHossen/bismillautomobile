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
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();

    const isUrlActive = (url: string) => {
        if (url === '/dashboard') {
            return page.url === '/dashboard';
        }
        return page.url === url || page.url.startsWith(`${url}/`) || page.url.startsWith(`${url}?`);
    };

    return (
        <SidebarGroup className="px-3 py-2">
            <SidebarGroupLabel className="px-2 text-xs font-semibold tracking-wider text-muted-foreground/80 uppercase">
                Platform
            </SidebarGroupLabel>
            <SidebarMenu className="mt-1.5 space-y-1">
                {items.map((item) => {
                    if (item.items && item.items.length > 0) {
                        const hasActiveChild = item.items.some((sub) => isUrlActive(sub.url));

                        return (
                            <Collapsible
                                key={item.title}
                                asChild
                                defaultOpen={hasActiveChild}
                                className="group/collapsible"
                            >
                                <SidebarMenuItem>
                                    <CollapsibleTrigger asChild>
                                        <SidebarMenuButton
                                            tooltip={item.title}
                                            isActive={hasActiveChild}
                                            className="h-10 cursor-pointer px-3 text-[15px] font-medium"
                                        >
                                            {item.icon && <item.icon className="h-4 w-4" />}
                                            <span>{item.title}</span>
                                            <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                        </SidebarMenuButton>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent>
                                        <SidebarMenuSub className="mt-1 space-y-0.5">
                                            {item.items.map((subItem) => (
                                                <SidebarMenuSubItem key={subItem.url}>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={isUrlActive(subItem.url)}
                                                        className="h-9 text-sm"
                                                    >
                                                        <Link href={subItem.url} prefetch>
                                                            {subItem.icon && <subItem.icon className="h-3.5 w-3.5" />}
                                                            <span>{subItem.title}</span>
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
                                className="h-10 px-3 text-[15px] font-medium"
                            >
                                <Link href={item.url} prefetch>
                                    {item.icon && <item.icon className="h-4 w-4" />}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
