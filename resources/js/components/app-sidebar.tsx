import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Car, FileClock, Globe, LayoutGrid, ShieldCheck, ShoppingBag, Wrench } from 'lucide-react';
import AppLogo from './app-logo';

const footerNavItems: NavItem[] = [
    {
        title: 'Visit Website',
        url: '/',
        icon: Globe,
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const isSuperAdmin = auth?.user?.role === 'super-admin';
    const permissions = auth?.permissions ?? {};

    const navItems: NavItem[] = [
        {
            title: 'Dashboard',
            url: '/dashboard',
            icon: LayoutGrid,
        },
        ...((isSuperAdmin || permissions.manage_services)
            ? [
                  {
                      title: 'Workshop Services',
                      url: '/admin/services',
                      icon: Wrench,
                  },
              ]
            : []),
        ...((isSuperAdmin || permissions.manage_rent_cars)
            ? [
                  {
                      title: 'Rent Car',
                      url: '/admin/rent-cars',
                      icon: Car,
                  },
              ]
            : []),
        ...((isSuperAdmin || permissions.manage_products)
            ? [
                  {
                      title: 'Products & Orders',
                      url: '/admin/products',
                      icon: ShoppingBag,
                  },
              ]
            : []),
        ...(isSuperAdmin
            ? [
                  {
                      title: 'Role Management',
                      url: '/admin/roles',
                      icon: ShieldCheck,
                  },
                  {
                      title: 'Audit Report',
                      url: '/admin/audit-reports',
                      icon: FileClock,
                  },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={navItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
