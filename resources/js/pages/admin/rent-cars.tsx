import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

interface AdminRentCarsProps {
    cars: RentalVehicle[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Rent Cars', href: '/admin/rent-cars' },
];

export default function AdminRentCars({ cars }: AdminRentCarsProps) {
    const [carSearch, setCarSearch] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<RentalVehicle | null>(null);

    const filteredCars = useMemo(() => {
        const q = carSearch.trim().toLowerCase();
        if (!q) return cars;
        return cars.filter(
            (c) =>
                c.models.toLowerCase().includes(q) ||
                c.category.toLowerCase().includes(q) ||
                c.bengali.toLowerCase().includes(q),
        );
    }, [cars, carSearch]);

    const activeCount = cars.filter((c) => c.isActive !== false).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Rent Cars" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Rent Cars
                                </CardTitle>
                                <Badge variant="secondary" className="text-xs font-semibold">
                                    {activeCount} Active / {cars.length} Total
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Add, edit, reorder, or hide rental vehicles shown on the website.
                            </CardDescription>
                        </div>

                        <Button asChild className="h-9 gap-1.5 self-start rounded-full px-4 text-xs font-semibold sm:self-center sm:text-sm">
                            <Link href="/admin/rent-cars/create">
                                <Plus className="h-4 w-4" />
                                <span>Add Car</span>
                            </Link>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-4 p-6">
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                value={carSearch}
                                onChange={(e) => setCarSearch(e.target.value)}
                                placeholder="Search cars or category..."
                                className="h-9 pl-9 text-sm"
                            />
                        </div>

                        {filteredCars.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">
                                No rental cars found.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {filteredCars.map((car, index) => (
                                    <div
                                        key={car.slug}
                                        className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <div className="h-14 w-18 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                                <img src={car.image} alt={car.models} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-base font-bold text-foreground">{car.models}</span>
                                                    <span className="text-xs text-muted-foreground">({car.category})</span>
                                                    <Badge variant={car.isActive ? 'default' : 'secondary'} className="text-[11px]">
                                                        {car.isActive ? 'Active' : 'Hidden'}
                                                    </Badge>
                                                    {car.expiringSoon && (
                                                        <Badge variant="destructive" className="text-[11px]">
                                                            Doc Expiring Soon
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="line-clamp-1 text-xs text-muted-foreground">{car.desc}</p>
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    <span>{car.passengers}</span>
                                                    <span>•</span>
                                                    <span>{car.luggage}</span>
                                                    {car.driverName && (
                                                        <>
                                                            <span>•</span>
                                                            <span>Driver: {car.driverName}</span>
                                                        </>
                                                    )}
                                                    {car.bengali && (
                                                        <>
                                                            <span>•</span>
                                                            <span>{car.bengali}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === 0 || Boolean(carSearch)}
                                                onClick={() =>
                                                    router.patch(`/admin/rent-cars/${car.id}/move`, { direction: 'up' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === filteredCars.length - 1 || Boolean(carSearch)}
                                                onClick={() =>
                                                    router.patch(`/admin/rent-cars/${car.id}/move`, { direction: 'down' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => router.patch(`/admin/rent-cars/${car.id}/toggle`, {}, { preserveScroll: true })}
                                                className="h-9 gap-1.5 px-3"
                                            >
                                                {car.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{car.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            {car.isActive && (
                                                <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 px-3">
                                                    <a href={`/rent-car/${car.slug}`} target="_blank" rel="noreferrer">
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>View</span>
                                                    </a>
                                                </Button>
                                            )}
                                            <Button variant="secondary" size="sm" asChild className="h-9 gap-1.5 px-3.5">
                                                <Link href={`/admin/rent-cars/${car.id}/edit`}>
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
                                                onClick={() => setDeleteTarget(car)}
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

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Rental Car</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{deleteTarget?.models}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (!deleteTarget?.id) return;
                                router.delete(`/admin/rent-cars/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete Car
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
