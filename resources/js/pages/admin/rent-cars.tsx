import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface AdminRentCarsProps {
    cars: RentalVehicle[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Rent Cars', href: '/admin/rent-cars' },
];

export default function AdminRentCars({ cars }: AdminRentCarsProps) {
    const [deleteTarget, setDeleteTarget] = useState<RentalVehicle | null>(null);

    const handleToggle = (car: RentalVehicle) => {
        router.patch(`/admin/rent-cars/${car.id}/toggle`, {}, { preserveScroll: true });
    };

    const handleMove = (car: RentalVehicle, direction: 'up' | 'down') => {
        router.patch(`/admin/rent-cars/${car.id}/move`, { direction }, { preserveScroll: true });
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        router.delete(`/admin/rent-cars/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const activeCount = cars.filter((c) => c.isActive).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Rent Cars — Management" />

            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Dynamic Rent Car Fleet
                            </CardTitle>
                            <CardDescription className="text-sm sm:text-base">
                                Manage Sky Net Rent A Car vehicles displayed on the public `/rent-car` page.
                            </CardDescription>
                        </div>
                        <Button asChild className="h-10 gap-2 self-start rounded-full px-5 text-sm font-semibold sm:self-auto">
                            <Link href="/admin/rent-cars/create">
                                <Plus className="h-4 w-4" />
                                <span>Add Rent Car</span>
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="grid gap-4 px-6 pb-6 sm:grid-cols-3 sm:px-7 sm:pb-7">
                        <div className="rounded-2xl border border-border bg-muted/30 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Vehicles</p>
                            <p className="mt-1 font-mono text-3xl font-extrabold">{cars.length}</p>
                        </div>
                        <div className="rounded-2xl border border-border bg-muted/30 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active on Website</p>
                            <p className="mt-1 font-mono text-3xl font-extrabold text-primary">{activeCount}</p>
                        </div>
                        <div className="rounded-2xl border border-border bg-muted/30 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hidden / Maintenance</p>
                            <p className="mt-1 font-mono text-3xl font-extrabold">{cars.length - activeCount}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="p-6 sm:p-7">
                        <CardTitle className="text-xl font-bold">Fleet Order &amp; Configuration</CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                            Reorder, edit on a dedicated page, toggle availability, or add new rental vehicles.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 px-6 pb-6 sm:px-7 sm:pb-7">
                        {cars.map((car, index) => (
                            <div
                                key={car.id}
                                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-4">
                                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                                        <img src={car.image} alt={car.models} className="h-full w-full object-cover" />
                                    </div>
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-base font-bold text-foreground">{car.models}</span>
                                            <Badge variant="outline">{car.category}</Badge>
                                            <Badge variant={car.isActive ? 'default' : 'secondary'}>
                                                {car.isActive ? 'Active' : 'Hidden'}
                                            </Badge>
                                        </div>
                                        <p className="line-clamp-1 text-sm text-muted-foreground">{car.desc}</p>
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                            <span>{car.passengers}</span>
                                            <span>•</span>
                                            <span>{car.luggage}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        disabled={index === 0}
                                        onClick={() => handleMove(car, 'up')}
                                        title="Move Up"
                                    >
                                        <ArrowUp className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        disabled={index === cars.length - 1}
                                        onClick={() => handleMove(car, 'down')}
                                        title="Move Down"
                                    >
                                        <ArrowDown className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => handleToggle(car)} className="h-9 gap-1.5 px-3.5">
                                        {car.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                        <span>{car.isActive ? 'Hide' : 'Show'}</span>
                                    </Button>
                                    {car.isActive && (
                                        <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 px-3.5">
                                            <a href="/rent-car" target="_blank" rel="noreferrer">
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
                                        title="Delete Rent Car"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Remove Rent Car</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove <strong>{deleteTarget?.models}</strong> from the rental fleet?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Remove Car
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
