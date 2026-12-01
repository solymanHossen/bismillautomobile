import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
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
            (r) =>
                r.fromLocation.toLowerCase().includes(q) ||
                r.toLocation.toLowerCase().includes(q) ||
                (r.carName ?? '').toLowerCase().includes(q),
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

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Routes &amp; Fares
                                </CardTitle>
                                <Badge variant="secondary" className="text-xs font-semibold">
                                    {routes.length} Routes
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Manage From → To destinations, one-way fares, and round-trip rates.
                            </CardDescription>
                        </div>

                        <Button
                            onClick={() => setRouteDialogOpen(true)}
                            className="h-9 gap-1.5 self-start rounded-full px-4 text-xs font-semibold sm:self-center sm:text-sm"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Add Route</span>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-4 p-6">
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search destination or car..."
                                className="h-9 pl-9 text-sm"
                            />
                        </div>

                        {filteredRoutes.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No routes configured yet. Click <strong>Add Route</strong> to create one.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {filteredRoutes.map((route) => (
                                    <div
                                        key={route.id}
                                        className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge variant="outline" className="text-xs">
                                                    {route.carName ?? 'All Vehicles'}
                                                </Badge>
                                                {route.estimatedDuration && (
                                                    <span className="text-xs text-muted-foreground">{route.estimatedDuration}</span>
                                                )}
                                            </div>
                                            <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-foreground">
                                                <MapPin className="h-3.5 w-3.5 text-primary" />
                                                <span>{route.fromLocation}</span>
                                                <ArrowRight className="h-3.5 w-3.5 text-primary" />
                                                <span>{route.toLocation}</span>
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-4 shrink-0">
                                            <div className="text-right text-xs">
                                                <p className="font-mono text-sm font-bold text-primary">
                                                    One Way: ৳{route.oneWayFare.toLocaleString()}
                                                </p>
                                                {route.roundTripFare ? (
                                                    <p className="font-mono text-muted-foreground">
                                                        Round Trip: ৳{route.roundTripFare.toLocaleString()}
                                                    </p>
                                                ) : null}
                                            </div>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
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
            </div>

            {/* Add Route Dialog */}
            <Dialog open={routeDialogOpen} onOpenChange={setRouteDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Route &amp; Fare</DialogTitle>
                        <DialogDescription>Set fixed fare rates for a From → To destination.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitRoute} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Vehicle (Optional)</label>
                            <Select value={routeCarId} onValueChange={setRouteCarId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Vehicles" />
                                </SelectTrigger>
                                <SelectContent>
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
                                <Input required value={routeFrom} onChange={(e) => setRouteFrom(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">To</label>
                                <Input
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
                                    type="number"
                                    min={0}
                                    value={roundTripFare}
                                    onChange={(e) => setRoundTripFare(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold">Duration</label>
                                <Input
                                    value={estimatedDuration}
                                    onChange={(e) => setEstimatedDuration(e.target.value)}
                                    placeholder="e.g. 2 Hours"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setRouteDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Route'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Route Alert Dialog */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Route &amp; Fare</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete{' '}
                            <strong>
                                {deleteTarget?.fromLocation} → {deleteTarget?.toLocation}
                            </strong>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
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
