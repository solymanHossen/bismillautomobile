import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage, usePoll } from '@inertiajs/react';
import {
    BookOpenText,
    Boxes,
    CalendarCheck,
    Car,
    ClipboardList,
    FileClock,
    Globe,
    HelpCircle,
    KeyRound,
    LayoutGrid,
    LockKeyhole,
    MessageSquareQuote,
    Receipt,
    Route,
    ShieldCheck,
    ShoppingBag,
    TrendingUp,
    Truck,
    Users,
    Wallet,
    Wrench,
} from 'lucide-react';
import AppLogo from './app-logo';

const footerNavItems: NavItem[] = [
    {
        title: 'Visit Website',
        url: '/',
        icon: Globe,
    },
];

// Reload the visible list with its sidebar total so newly arrived work stays consistent.
const countRefreshProps: Record<string, string[]> = {
    dashboard: ['stats', 'recentBookings'],
    'admin/product-orders': ['orders', 'stats'],
    'admin/rent-bookings': ['bookings', 'stats'],
    'admin/job-cards': ['jobCards', 'pendingBookings'],
    'admin/products': ['products'],
    'admin/stock': ['products', 'stockSummary', 'stockMovements'],
    'admin/reviews': ['reviews'],
    'admin/faqs': ['faqs'],
    'admin/employees': ['rows', 'summary', 'filterCounts'],
};

export function AppSidebar() {
    const page = usePage<SharedData>();
    const { auth, sidebarCounts } = page.props;
    const isSuperAdmin = auth?.user?.role === 'super-admin';
    const permissions = auth?.permissions ?? {};
    const counts = sidebarCounts;
    usePoll(30000, () => ({ only: ['sidebarCounts', ...(countRefreshProps[page.component] ?? [])], showProgress: false }), {
        autoStart: Boolean(counts),
    });

    const navItems: NavItem[] = [
        {
            title: 'Dashboard',
            url: '/dashboard',
            icon: LayoutGrid,
            badge: counts?.bookings ?? 0,
        },
        ...(auth.vaultAccess ? [{ title: 'Secure Vault', url: '/admin/vault', icon: LockKeyhole }] : []),
        ...(isSuperAdmin || permissions.manage_pos_accounts
            ? [{ title: 'Other Hisab', url: '/admin/other-hisab', icon: BookOpenText }]
            : []),
        ...(isSuperAdmin || permissions.manage_services || permissions.manage_bookings
            ? [
                  {
                      title: 'Workshop',
                      badge: counts?.jobCards ?? 0,
                      url: '/admin/job-cards',
                      icon: Wrench,
                      items: [
                          ...(isSuperAdmin || permissions.manage_bookings
                              ? [
                                    {
                                        title: 'Job Cards',
                                        badge: counts?.jobCards ?? 0,
                                        url: '/admin/job-cards',
                                        icon: ClipboardList,
                                    },
                                ]
                              : []),
                          ...(isSuperAdmin || permissions.manage_services
                              ? [
                                    {
                                        title: 'Workshop Services',
                                        url: '/admin/services',
                                        icon: Wrench,
                                    },
                                ]
                              : []),
                      ],
                  },
              ]
            : []),
        ...(isSuperAdmin || permissions.manage_rent_cars
            ? [
                  {
                      title: 'Rent Car',
                      badge: counts?.rentBookings ?? 0,
                      url: '/admin/rent-cars',
                      icon: Car,
                      items: [
                          {
                              title: 'Rent Cars',
                              url: '/admin/rent-cars',
                              icon: Car,
                          },
                          {
                              title: 'Rent Bookings',
                              url: '/admin/rent-bookings',
                              icon: CalendarCheck,
                              badge: counts?.rentBookings ?? 0,
                          },
                          {
                              title: 'Routes & Fares',
                              url: '/admin/rent-routes',
                              icon: Route,
                          },
                      ],
                  },
              ]
            : []),
        ...(isSuperAdmin || permissions.manage_products
            ? [
                  {
                      title: 'Products & Store',
                      badge: (counts?.orders ?? 0) + (counts?.lowStock ?? 0),
                      url: '/admin/products',
                      icon: ShoppingBag,
                      items: [
                          {
                              title: 'Products',
                              url: '/admin/products',
                              icon: ShoppingBag,
                          },
                          {
                              title: 'Product Orders',
                              url: '/admin/product-orders',
                              icon: ClipboardList,
                              badge: counts?.orders ?? 0,
                          },
                          {
                              title: 'Stock Management',
                              url: '/admin/stock',
                              icon: Boxes,
                              badge: counts?.lowStock ?? 0,
                          },
                          {
                              title: 'Suppliers & Purchases',
                              url: '/admin/suppliers',
                              icon: Truck,
                          },
                      ],
                  },
              ]
            : []),
        ...(isSuperAdmin || permissions.manage_pos_accounts
            ? [
                  {
                      title: 'POS & Accounts',
                      url: '/admin/pos',
                      icon: Receipt,
                      items: [
                          {
                              title: 'POS (Counter Sale)',
                              url: '/admin/pos',
                              icon: Receipt,
                          },
                          {
                              title: 'Expenses',
                              url: '/admin/expenses',
                              icon: Wallet,
                          },
                          {
                              title: 'Profit & Loss',
                              url: '/admin/profit-loss',
                              icon: TrendingUp,
                          },
                      ],
                  },
              ]
            : []),
        ...(isSuperAdmin || permissions.manage_employees
            ? [{ title: 'Employees', url: '/admin/employees', icon: Users, badge: counts?.employeeLeaves ?? 0 }]
            : []),
        ...(isSuperAdmin
            ? [
                  {
                      title: 'System & Security',
                      badge: counts?.reviews ?? 0,
                      url: '/admin/roles',
                      icon: ShieldCheck,
                      items: [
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
                          {
                              title: 'Authentication',
                              url: '/admin/authentication-settings',
                              icon: KeyRound,
                          },
                          {
                              title: 'Website Settings',
                              url: '/admin/site-settings',
                              icon: Globe,
                          },
                          {
                              title: 'FAQ Management',
                              url: '/admin/faqs',
                              icon: HelpCircle,
                          },
                          {
                              title: 'Customer Reviews',
                              badge: counts?.reviews ?? 0,
                              url: '/admin/reviews',
                              icon: MessageSquareQuote,
                          },
                      ],
                  },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="border-border/75 h-18 shrink-0 justify-center border-b px-4 py-0 group-data-[collapsible=icon]:px-3.5">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="h-11 px-2 hover:bg-transparent">
                            <Link href="/dashboard" prefetch aria-label="Bismillah Automobile dashboard">
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={navItems} />
            </SidebarContent>

            <SidebarFooter className="gap-3 p-3.5">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <div className="border-sidebar-border/60 border-t pt-2">
                    <NavUser />
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}
