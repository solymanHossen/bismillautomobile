import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, ArrowUpRight, Boxes, CalendarCheck, Car, UserCheck, Users, Wrench } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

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

interface LowStockProductRow {
    id: number;
    name: string;
    sku: string | null;
    stock_qty: number;
}

interface MechanicOption {
    id: number;
    name: string;
}

interface DashboardProps {
    stats?: {
        totalBookings: number;
        workshopBookings: number;
        rentalBookings: number;
        totalUsers: number | null;
    };
    recentBookings?: BookingRow[];
    lowStockProducts?: LowStockProductRow[];
    mechanics?: MechanicOption[];
    assignedBookingIds?: number[];
}

export default function Dashboard({
    stats = { totalBookings: 0, workshopBookings: 0, rentalBookings: 0, totalUsers: null },
    recentBookings = [],
    lowStockProducts = [],
    mechanics = [],
    assignedBookingIds = [],
}: DashboardProps) {
    const { auth } = usePage<SharedData>().props;
    const userRole = auth.user?.role ?? 'customer';
    const permissions = auth.permissions ?? {};
    const isAdminOrStaff = userRole === 'super-admin' || userRole === 'staff';
    const canAssignBookings = userRole === 'super-admin' || Boolean(permissions.manage_bookings);

    const [assignTarget, setAssignTarget] = useState<BookingRow | null>(null);
    const [mechanicId, setMechanicId] = useState<string>(mechanics[0] ? String(mechanics[0].id) : '');
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [serviceCharge, setServiceCharge] = useState('0');
    const [estimatedDelivery, setEstimatedDelivery] = useState('');
    const [assigning, setAssigning] = useState(false);

    const openAssignDialog = (booking: BookingRow) => {
        setAssignTarget(booking);
        setMechanicId(mechanics[0] ? String(mechanics[0].id) : '');
        setVehicleNumber('');
        setServiceCharge('0');
        setEstimatedDelivery(booking.preferred_date ?? '');
    };

    const submitAssignment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignTarget || !mechanicId) return;
        setAssigning(true);
        router.post(
            `/admin/bookings/${assignTarget.id}/assign`,
            {
                assigned_mechanic_id: Number(mechanicId),
                vehicle_number: vehicleNumber || null,
                service_charge: Number(serviceCharge || 0),
                estimated_delivery: estimatedDelivery || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => setAssignTarget(null),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setAssigning(false),
            },
        );
    };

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
            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                {/* Account Overview Card */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                        <div className="space-y-1.5">
                            <CardTitle className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Welcome, {auth.user?.name}
                            </CardTitle>
                            <CardDescription className="text-sm sm:text-base">{auth.user?.email}</CardDescription>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            {(userRole === 'super-admin' || permissions.manage_services) && (
                                <Button variant="secondary" asChild className="h-10 rounded-full px-5 text-sm font-semibold">
                                    <Link href="/admin/services" className="flex items-center gap-2">
                                        <Wrench className="h-4 w-4" />
                                        <span>Manage Services</span>
                                    </Link>
                                </Button>
                            )}
                            {(userRole === 'super-admin' || permissions.manage_rent_cars) && (
                                <Button variant="secondary" asChild className="h-10 rounded-full px-5 text-sm font-semibold">
                                    <Link href="/admin/rent-cars" className="flex items-center gap-2">
                                        <Car className="h-4 w-4" />
                                        <span>Manage Rent Cars</span>
                                    </Link>
                                </Button>
                            )}
                            {userRole === 'super-admin' && (
                                <Button variant="secondary" asChild className="h-10 rounded-full px-5 text-sm font-semibold">
                                    <Link href="/admin/roles" className="flex items-center gap-2">
                                        <Users className="h-4 w-4" />
                                        <span>Role Management</span>
                                    </Link>
                                </Button>
                            )}
                            <Button variant="outline" asChild className="h-10 rounded-full px-5 text-sm font-semibold">
                                <Link href="/" className="flex items-center gap-2">
                                    <span>Website</span>
                                    <ArrowUpRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </CardHeader>
                </Card>

                {/* Low Stock Alert Card */}
                {lowStockProducts.length > 0 && (
                    <Card className="border-amber-500/40 bg-amber-500/5 shadow-xs">
                        <CardHeader className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                    <AlertTriangle className="h-5 w-5" />
                                </div>
                                <div>
                                    <CardTitle className="text-base font-bold text-foreground">
                                        Low Stock Alert ({lowStockProducts.length} {lowStockProducts.length === 1 ? 'Product' : 'Products'})
                                    </CardTitle>
                                    <CardDescription className="text-xs sm:text-sm">
                                        These active items are at or below their minimum stock threshold.
                                    </CardDescription>
                                </div>
                            </div>
                            <Button size="sm" asChild className="h-9 self-start rounded-full px-4 text-xs font-semibold sm:self-auto">
                                <Link href="/admin/stock" className="flex items-center gap-1.5">
                                    <Boxes className="h-3.5 w-3.5" />
                                    <span>Manage Stock</span>
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="grid gap-2.5 px-5 pt-0 pb-5 sm:grid-cols-2 lg:grid-cols-4">
                            {lowStockProducts.map((product) => (
                                <div
                                    key={product.id}
                                    className="border-border bg-card flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold text-foreground">{product.name}</p>
                                        <p className="text-[11px] text-muted-foreground">
                                            Threshold: 5
                                            {product.sku ? ` • ${product.sku}` : ''}
                                        </p>
                                    </div>
                                    <Badge variant="destructive" className="shrink-0 font-mono text-[11px]">
                                        {product.stock_qty} left
                                    </Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {/* Real Metric Cards */}
                <div className={`grid gap-5 sm:grid-cols-2 ${statCards.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
                    {statCards.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Card key={item.title} className="border-border bg-card shadow-xs transition-shadow hover:shadow-md">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 px-6 pt-6 pb-3">
                                    <CardTitle className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
                                        {item.title}
                                    </CardTitle>
                                    <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-2xl">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                </CardHeader>
                                <CardContent className="px-6 pb-6">
                                    <div className="font-mono text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                                        {item.value}
                                    </div>
                                    <p className="text-muted-foreground mt-1.5 text-sm">{item.description}</p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Recent Bookings Card */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                        <div className="space-y-1">
                            <CardTitle className="text-xl font-bold">
                                {isAdminOrStaff ? 'Recent Bookings & Inquiries' : 'My Recent Requests'}
                            </CardTitle>
                            <CardDescription className="text-sm sm:text-base">
                                Live records synced from Bismillah Automobile &amp; Sky Net Rent A Car.
                            </CardDescription>
                        </div>
                        <Button asChild className="h-10 self-start rounded-full px-6 text-sm font-semibold sm:self-auto">
                            <Link href="/services/dent-repair">Explore Services</Link>
                        </Button>
                    </CardHeader>
                    <Separator />
                    <CardContent className="p-6">
                        {recentBookings.length === 0 ? (
                            <div className="text-muted-foreground py-12 text-center text-base">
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
                                        className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <span className="text-primary font-mono text-sm font-bold">
                                                    {booking.reference_code}
                                                </span>
                                                <Badge variant="outline" className="text-xs capitalize">
                                                    {booking.division}
                                                </Badge>
                                                <span className="text-foreground text-base font-semibold">
                                                    {booking.service_or_vehicle}
                                                </span>
                                            </div>
                                            <div className="text-muted-foreground text-sm">
                                                {booking.full_name} • {booking.phone}
                                                {booking.preferred_date ? ` • ${booking.preferred_date}` : ''}
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="secondary" className="w-fit px-3 py-1 text-xs capitalize">
                                                {booking.status}
                                            </Badge>
                                            {canAssignBookings && booking.division === 'workshop' && (
                                                assignedBookingIds.includes(booking.id) ? (
                                                    <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs">
                                                        <Link href="/admin/job-cards">Assigned (Job Card)</Link>
                                                    </Badge>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => openAssignDialog(booking)}
                                                        className="h-7 gap-1 rounded-full px-3 text-xs font-semibold"
                                                    >
                                                        <UserCheck className="h-3.5 w-3.5 text-primary" />
                                                        <span>Assign Mechanic</span>
                                                    </Button>
                                                )
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Dialog open={Boolean(assignTarget)} onOpenChange={(open) => !open && setAssignTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Assign Mechanic — {assignTarget?.reference_code}</DialogTitle>
                        <DialogDescription>
                            Create a live Job Card for {assignTarget?.full_name} ({assignTarget?.service_or_vehicle}).
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitAssignment} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Select Mechanic / Staff</Label>
                            <Select value={mechanicId} onValueChange={setMechanicId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose mechanic" />
                                </SelectTrigger>
                                <SelectContent>
                                    {mechanics.map((m) => (
                                        <SelectItem key={m.id} value={String(m.id)}>
                                            {m.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Vehicle Reg. No (Optional)</Label>
                                <Input
                                    value={vehicleNumber}
                                    onChange={(e) => setVehicleNumber(e.target.value)}
                                    placeholder="e.g. DHA-GA-21-4455"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Est. Service Charge (৳)</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    value={serviceCharge}
                                    onChange={(e) => setServiceCharge(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Estimated Delivery (Optional)</Label>
                            <Input
                                value={estimatedDelivery}
                                onChange={(e) => setEstimatedDelivery(e.target.value)}
                                placeholder="e.g. Tomorrow 5 PM"
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setAssignTarget(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={assigning || !mechanicId}>
                                {assigning ? 'Assigning...' : 'Assign & Create Job Card'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
