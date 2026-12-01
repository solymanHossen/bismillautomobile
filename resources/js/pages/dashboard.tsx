import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData, type UserRole } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, CalendarCheck, Car, ShieldCheck, Users, Wrench } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

const roleLabels: Record<UserRole, string> = {
    'super-admin': 'Super Admin',
    staff: 'Staff',
    customer: 'Customer',
};

interface BookingRow {
    id: number;
    reference_code: string;
    division: string;
    full_name: string;
    phone: string;
    service_or_vehicle: string;
    preferred_date: string | null;
    status: string;
    created_at: string;
}

interface DashboardProps {
    stats?: {
        totalBookings: number;
        workshopBookings: number;
        rentalBookings: number;
        totalUsers: number | null;
    };
    recentBookings?: BookingRow[];
}

export default function Dashboard({
    stats = { totalBookings: 0, workshopBookings: 0, rentalBookings: 0, totalUsers: null },
    recentBookings = [],
}: DashboardProps) {
    const { auth } = usePage<SharedData>().props;
    const userRole = auth.user?.role ?? 'customer';
    const isAdminOrStaff = userRole === 'super-admin' || userRole === 'staff';

    const statCards = [
        {
            title: isAdminOrStaff ? 'Total Bookings' : 'My Bookings',
            value: stats.totalBookings,
            description: 'Workshop & rental reservations',
            icon: CalendarCheck,
        },
        {
            title: 'Workshop Services',
            value: stats.workshopBookings,
            description: 'Dent, Paint, Engine, Gearbox & Wash',
            icon: Wrench,
        },
        {
            title: 'Sky Net Rentals',
            value: stats.rentalBookings,
            description: 'Private Car, Noah & HiAce trips',
            icon: Car,
        },
        ...(stats.totalUsers !== null
            ? [
                  {
                      title: 'Registered Accounts',
                      value: stats.totalUsers,
                      description: 'Admins, Staff & Customers',
                      icon: Users,
                  },
              ]
            : []),
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard — Bismillah Automobile" />
            <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
                {/* Account & Role Overview Card */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle className="text-xl font-extrabold tracking-tight">Welcome, {auth.user?.name}</CardTitle>
                            <CardDescription className="text-sm">{auth.user?.email}</CardDescription>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge className="bg-primary text-primary-foreground gap-1.5 px-3 py-1 text-xs font-semibold">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                <span>{roleLabels[userRole] ?? userRole}</span>
                            </Badge>
                            {userRole === 'super-admin' && (
                                <>
                                    <Button variant="secondary" size="sm" asChild className="rounded-full">
                                        <Link href="/admin/services" className="flex items-center gap-1.5">
                                            <Wrench className="h-3.5 w-3.5" />
                                            <span>Manage Services</span>
                                        </Link>
                                    </Button>
                                    <Button variant="secondary" size="sm" asChild className="rounded-full">
                                        <Link href="/admin/roles" className="flex items-center gap-1.5">
                                            <Users className="h-3.5 w-3.5" />
                                            <span>Role Management</span>
                                        </Link>
                                    </Button>
                                </>
                            )}
                            <Button variant="outline" size="sm" asChild className="rounded-full">
                                <Link href="/" className="flex items-center gap-1.5">
                                    <span>Website</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </Link>
                            </Button>
                        </div>
                    </CardHeader>
                </Card>

                {/* Real Metric Cards */}
                <div className={`grid gap-4 sm:grid-cols-2 ${statCards.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
                    {statCards.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Card key={item.title} className="border-border bg-card shadow-xs">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                                        {item.title}
                                    </CardTitle>
                                    <div className="bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-xl">
                                        <Icon className="h-4 w-4" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="font-mono text-2xl font-extrabold text-foreground">{item.value}</div>
                                    <p className="text-muted-foreground mt-1 text-xs">{item.description}</p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Recent Bookings Card */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div>
                            <CardTitle className="text-lg font-bold">
                                {isAdminOrStaff ? 'Recent Bookings & Inquiries' : 'My Recent Requests'}
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-sm">
                                Live records synced from Bismillah Automobile &amp; Sky Net Rent A Car.
                            </CardDescription>
                        </div>
                        <Button size="sm" asChild className="rounded-full">
                            <Link href="/services/dent-repair">Explore Services</Link>
                        </Button>
                    </CardHeader>
                    <Separator />
                    <CardContent className="pt-4">
                        {recentBookings.length === 0 ? (
                            <div className="text-muted-foreground py-8 text-center text-sm">
                                No bookings recorded yet. Visit the{' '}
                                <Link href="/" className="text-primary font-semibold hover:underline">
                                    home page
                                </Link>{' '}
                                to explore workshop services or rental fleet.
                            </div>
                        ) : (
                            <div className="divide-border divide-y">
                                {recentBookings.map((booking) => (
                                    <div
                                        key={booking.id}
                                        className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                                    >
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <span className="text-primary font-mono text-xs font-bold">
                                                    {booking.reference_code}
                                                </span>
                                                <Badge variant="outline" className="text-[11px] capitalize">
                                                    {booking.division}
                                                </Badge>
                                                <span className="text-foreground text-sm font-semibold">
                                                    {booking.service_or_vehicle}
                                                </span>
                                            </div>
                                            <div className="text-muted-foreground text-xs">
                                                {booking.full_name} • {booking.phone}
                                                {booking.preferred_date ? ` • ${booking.preferred_date}` : ''}
                                            </div>
                                        </div>
                                        <Badge variant="secondary" className="w-fit text-xs capitalize">
                                            {booking.status}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
