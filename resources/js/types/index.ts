import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
    permissions?: Record<string, boolean>;
    vaultAccess?: boolean;
    emailVerificationRequired?: boolean;
    googleEnabled?: boolean;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    badge?: number;
    items?: {
        title: string;
        url: string;
        icon?: LucideIcon | null;
        badge?: number;
    }[];
}

export interface AdminNotificationItem {
    id: string;
    category: 'orders' | 'bookings' | 'rent_bookings';
    title: string;
    subtitle: string;
    time: string;
    href: string;
}

export interface AdminLowStockItem {
    id: number;
    name: string;
    stockQty: number;
    lowStockThreshold: number;
    href: string;
}

export interface AdminNotifications {
    unreadCount: number;
    lowStockCount: number;
    counts: {
        orders: number;
        bookings: number;
        rentBookings: number;
        lowStock: number;
    };
    items: AdminNotificationItem[];
    lowStockItems: AdminLowStockItem[];
}

export interface SidebarCounts {
    orders: number;
    bookings: number;
    jobCards: number;
    rentBookings: number;
    lowStock: number;
    employeeLeaves: number;
    reviews: number;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    adminNotifications?: AdminNotifications | null;
    sidebarCounts?: SidebarCounts | null;
    [key: string]: unknown;
}

export type UserRole = 'super-admin' | 'staff' | 'customer';

export interface User {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    role: UserRole;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}
