import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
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
        return cars.filter((c) => c.models.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.bengali.toLowerCase().includes(q));
    }, [cars, carSearch]);

    const activeCount = cars.filter((c) => c.isActive !== false).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Rent Cars" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <DashboardPageTitle>Rent Cars</DashboardPageTitle>
                            <Badge variant="secondary" className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold">
                                {activeCount} Active / {cars.length} Total
                            </Badge>
                        </div>
                        <DashboardPageDescription>Add, edit, reorder, or hide rental vehicles shown on the website.</DashboardPageDescription>
                    </div>

                    <Button size="comfortable" asChild className="gap-1.5 self-start sm:self-center">
                        <Link href="/admin/rent-cars/create">
                            <Plus className="h-4 w-4" />
                            <span>Add Car</span>
                        </Link>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel" className="bg-card">
                    <CardContent className="space-y-4 p-6">
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                density="comfortable"
                                value={carSearch}
                                onChange={(e) => setCarSearch(e.target.value)}
                                placeholder="Search cars or category..."
                                className="pl-9"
                            />
                        </div>

                        {filteredCars.length === 0 ? (
                            <div className="text-muted-foreground py-12 text-center text-sm">No rental cars found.</div>
                        ) : (
                            <div className="divide-border border-border min-w-0 divide-y rounded-2xl border">
                                {filteredCars.map((car, index) => (
                                    <div
                                        key={car.slug}
                                        className="hover:bg-muted/40 flex min-w-0 flex-col gap-4 p-4.5 transition-colors lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <div className="border-border bg-muted h-14 w-18 shrink-0 overflow-hidden rounded-xl border">
                                                <img src={car.image} alt={car.models} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-foreground text-base font-bold">{car.models}</span>
                                                    <span className="text-muted-foreground text-sm">({car.category})</span>
                                                    <Badge
                                                        variant={car.isActive ? 'soft' : 'secondary'}
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                    >
                                                        {car.isActive ? 'Active' : 'Hidden'}
                                                    </Badge>
                                                    {car.expiringSoon && (
                                                        <Badge
                                                            variant="destructive"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                        >
                                                            Doc Expiring Soon
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-muted-foreground line-clamp-1 text-sm">{car.desc}</p>
                                                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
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

                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                            <Button
                                                aria-label="Move up"
                                                variant="outline"
                                                size="icon-lg"
                                                disabled={index === 0 || Boolean(carSearch)}
                                                onClick={() =>
                                                    router.patch(`/admin/rent-cars/${car.id}/move`, { direction: 'up' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                aria-label="Move down"
                                                variant="outline"
                                                size="icon-lg"
                                                disabled={index === filteredCars.length - 1 || Boolean(carSearch)}
                                                onClick={() =>
                                                    router.patch(`/admin/rent-cars/${car.id}/move`, { direction: 'down' }, { preserveScroll: true })
                                                }
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="comfortable"
                                                onClick={() => router.patch(`/admin/rent-cars/${car.id}/toggle`, {}, { preserveScroll: true })}
                                                className="gap-1.5"
                                            >
                                                {car.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{car.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            {car.isActive && (
                                                <Button variant="outline" size="comfortable" asChild className="gap-1.5">
                                                    <a href={`/rent-car/${car.slug}`} target="_blank" rel="noreferrer">
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>View</span>
                                                    </a>
                                                </Button>
                                            )}
                                            <Button variant="secondary" size="comfortable" asChild className="gap-1.5">
                                                <Link href={`/admin/rent-cars/${car.id}/edit`}>
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Link>
                                            </Button>
                                            <Button
                                                aria-label="Delete item"
                                                variant="destructive"
                                                size="icon-lg"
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
            </DashboardPage>

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Rental Car</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete <strong>{deleteTarget?.models}</strong>?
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
