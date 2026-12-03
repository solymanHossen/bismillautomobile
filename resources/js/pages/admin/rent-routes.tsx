import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type RentCarRouteItem, type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ArrowRight, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

interface AdminRentRoutesProps {
    routes: RentCarRouteItem[];
    cars: RentalVehicle[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Routes & Fares', href: '/admin/rent-routes' },
];

export default function AdminRentRoutes({ routes, cars }: AdminRentRoutesProps) {
    const [search, setSearch] = useState('');
    const [routeDialogOpen, setRouteDialogOpen] = useState(false);
    const [routeCarId, setRouteCarId] = useState<string>('all');
    const [routeFrom, setRouteFrom] = useState('Porabari Bazar, Gazipur');
    const [routeTo, setRouteTo] = useState('');
    const [oneWayFare, setOneWayFare] = useState('');
    const [roundTripFare, setRoundTripFare] = useState('');
    const [estimatedDuration, setEstimatedDuration] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<RentCarRouteItem | null>(null);

    const filteredRoutes = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return routes;
        return routes.filter(
            (r) => r.fromLocation.toLowerCase().includes(q) || r.toLocation.toLowerCase().includes(q) || (r.carName ?? '').toLowerCase().includes(q),
        );
    }, [routes, search]);

    const submitRoute = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/admin/rent-bookings/routes',
            {
                rent_car_id: routeCarId === 'all' ? null : Number(routeCarId),
                from_location: routeFrom,
                to_location: routeTo,
                one_way_fare: Number(oneWayFare || 0),
                round_trip_fare: roundTripFare ? Number(roundTripFare) : null,
                estimated_duration: estimatedDuration || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRouteDialogOpen(false);
                    setRouteTo('');
                    setOneWayFare('');
                    setRoundTripFare('');
                    setEstimatedDuration('');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Routes & Fares" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <DashboardPageTitle>Routes &amp; Fares</DashboardPageTitle>
                            <Badge variant="secondary" className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold">
                                {routes.length} Routes
                            </Badge>
                        </div>
                        <DashboardPageDescription>Manage From → To destinations, one-way fares, and round-trip rates.</DashboardPageDescription>
                    </div>

                    <Button size="comfortable" onClick={() => setRouteDialogOpen(true)} className="gap-1.5 self-start sm:self-center">
                        <Plus className="h-4 w-4" />
                        <span>Add Route</span>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel" className="bg-card">
                    <CardContent className="space-y-4 p-6">
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                density="comfortable"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search destination or car..."
                                className="pl-9"
                            />
                        </div>

                        {filteredRoutes.length === 0 ? (
                            <div className="text-muted-foreground py-12 text-center text-sm">
                                No routes configured yet. Click <strong>Add Route</strong> to create one.
                            </div>
                        ) : (
                            <div className="divide-border border-border min-w-0 divide-y rounded-2xl border">
                                {filteredRoutes.map((route) => (
                                    <div
                                        key={route.id}
                                        className="hover:bg-muted/40 flex min-w-0 flex-col gap-3 p-4.5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge
                                                    variant="outline"
                                                    className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                >
                                                    {route.carName ?? 'All Vehicles'}
                                                </Badge>
                                                {route.estimatedDuration && (
                                                    <span className="text-muted-foreground text-sm">{route.estimatedDuration}</span>
                                                )}
                                            </div>
                                            <p className="text-foreground flex flex-wrap items-center gap-1.5 text-sm font-bold">
                                                <MapPin className="text-primary h-3.5 w-3.5" />
                                                <span>{route.fromLocation}</span>
                                                <ArrowRight className="text-primary h-3.5 w-3.5" />
                                                <span>{route.toLocation}</span>
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-4">
                                            <div className="text-right text-sm">
                                                <p className="text-primary font-mono text-sm font-bold">
                                                    One Way: ৳{route.oneWayFare.toLocaleString()}
                                                </p>
                                                {route.roundTripFare ? (
                                                    <p className="text-muted-foreground font-mono">
                                                        Round Trip: ৳{route.roundTripFare.toLocaleString()}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <Button
                                                aria-label="Delete item"
                                                variant="destructive"
                                                size="icon-lg"
                                                onClick={() => setDeleteTarget(route)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* Add Route Dialog */}
            <Dialog open={routeDialogOpen} onOpenChange={setRouteDialogOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Add Route &amp; Fare</DialogTitle>
                        <DialogDescription className="text-base leading-7">Set fixed fare rates for a From → To destination.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitRoute} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Vehicle (Optional)</label>
                            <Select value={routeCarId} onValueChange={setRouteCarId}>
                                <SelectTrigger density="comfortable">
                                    <SelectValue placeholder="All Vehicles" />
                                </SelectTrigger>
                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                    <SelectItem value="all">All Vehicles</SelectItem>
                                    {cars.map((c) => (
                                        <SelectItem key={c.slug ?? String(c.id)} value={String(c.id)}>
                                            {c.models}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">From</label>
                                <Input density="comfortable" required value={routeFrom} onChange={(e) => setRouteFrom(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">To</label>
                                <Input
                                    density="comfortable"
                                    required
                                    value={routeTo}
                                    onChange={(e) => setRouteTo(e.target.value)}
                                    placeholder="e.g. Dhaka Airport"
                                />
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">One Way (৳)</label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    required
                                    value={oneWayFare}
                                    onChange={(e) => setOneWayFare(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Round Trip (৳)</label>
                                <Input
                                    density="comfortable"
                                    type="number"
                                    min={0}
                                    value={roundTripFare}
                                    onChange={(e) => setRoundTripFare(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Duration</label>
                                <Input
                                    density="comfortable"
                                    value={estimatedDuration}
                                    onChange={(e) => setEstimatedDuration(e.target.value)}
                                    placeholder="e.g. 2 Hours"
                                />
                            </div>
                        </div>
                        <DialogFooter className="gap-3 pt-2">
                            <Button size="comfortable" type="button" variant="outline" onClick={() => setRouteDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Route'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Route Alert Dialog */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Route &amp; Fare</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete{' '}
                            <strong>
                                {deleteTarget?.fromLocation} → {deleteTarget?.toLocation}
                            </strong>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            size="comfortable"
                            variant="destructive"
                            onClick={() => {
                                if (!deleteTarget) return;
                                router.delete(`/admin/rent-bookings/routes/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete Route
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
