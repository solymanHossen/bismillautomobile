import { RentCarCategoryManager, type RentCarCategoryItem } from '@/components/admin/rent-car-category-manager';
import {
    SortableDroppedBadge,
    SortableFloatingOverlayCard,
    SortableRankHandle,
    SortableToolbarStatus,
    useOptimisticReorder,
} from '@/components/admin/sortable-data-list';
import { DataList, DataListEmpty, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sortable, SortableContent, SortableItem, SortableOverlay } from '@/components/ui/sortable';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, FolderCog, Home, Pencil, Pin, Plus, RotateCcw, Search, Sparkles, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

interface HomeCarPreview {
    slot: number;
    id: number;
    models: string;
    category: string;
    image: string;
    isPinned: boolean;
    homeSlot: number | null;
}

interface AdminRentCarsProps {
    cars: RentalVehicle[];
    homeCars?: HomeCarPreview[];
    categories?: RentCarCategoryItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Rent Cars', href: '/admin/rent-cars' },
];

export default function AdminRentCars({ cars, homeCars = [], categories = [] }: AdminRentCarsProps) {
    const [carSearch, setCarSearch] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<RentalVehicle | null>(null);
    const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
    const [isSavingOrder, setIsSavingOrder] = useState(false);

    const isSearchFiltered = Boolean(carSearch.trim());

    const {
        orderedItems: orderedCars,
        setOrderedItems: setOrderedCars,
        activeDragId,
        setActiveDragId,
        overDragId,
        setOverDragId,
        recentlyDroppedId,
        commitVisibleReorder,
        moveVisibleByIndex,
    } = useOptimisticReorder({
        items: cars,
        onSaveOrder: (ids) => {
            setIsSavingOrder(true);
            router.patch(
                '/admin/rent-cars/reorder',
                { ids },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onError: () => setOrderedCars(cars),
                    onFinish: () => setIsSavingOrder(false),
                },
            );
        },
    });

    const homePreviewById = useMemo(() => {
        const map = new Map<number, HomeCarPreview>();
        for (const item of homeCars) {
            map.set(Number(item.id), item);
        }
        return map;
    }, [homeCars]);

    const handleHomeSlotChange = (carId: number | string, value: string) => {
        router.patch(
            `/admin/rent-cars/${carId}/home-slot`,
            { home_slot: value === 'auto' ? null : Number(value) },
            { preserveScroll: true },
        );
    };

    const filteredCars = useMemo(() => {
        const q = carSearch.trim().toLowerCase();
        if (!q) return orderedCars;
        return orderedCars.filter(
            (c) => c.models.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.bengali.toLowerCase().includes(q),
        );
    }, [orderedCars, carSearch]);

    const dragFromRank = useMemo(() => {
        if (activeDragId === null) return undefined;
        const idx = filteredCars.findIndex((c) => c.id === activeDragId);
        return idx >= 0 ? idx + 1 : undefined;
    }, [activeDragId, filteredCars]);

    const dragToRank = useMemo(() => {
        if (overDragId === null) return dragFromRank;
        const idx = filteredCars.findIndex((c) => c.id === overDragId);
        return idx >= 0 ? idx + 1 : dragFromRank;
    }, [overDragId, filteredCars, dragFromRank]);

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

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                        <Button
                            type="button"
                            variant="outline"
                            size="comfortable"
                            onClick={() => setCategoryManagerOpen(true)}
                            className="gap-1.5"
                        >
                            <FolderCog className="h-4 w-4" />
                            <span>Categories ({categories.length})</span>
                        </Button>
                        <Button size="comfortable" asChild className="gap-1.5">
                            <Link href="/admin/rent-cars/create">
                                <Plus className="h-4 w-4" />
                                <span>Add Car</span>
                            </Link>
                        </Button>
                    </div>
                </DashboardPageHeader>

                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="space-y-4 p-5">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                    <Home className="text-primary h-4 w-4" />
                                    <h2 className="text-foreground text-base font-bold">Homepage 3 Cards (Live Order)</h2>
                                </div>
                                <p className="text-muted-foreground text-sm">
                                    Latest added active cars appear automatically unless you pin a specific car to Card #1, #2, or #3.
                                </p>
                            </div>
                            <Button variant="outline" size="sm" asChild className="gap-1.5 self-start rounded-xl sm:self-center">
                                <a href="/#fleet" target="_blank" rel="noreferrer">
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    <span>Preview Homepage</span>
                                </a>
                            </Button>
                        </div>

                        <div className="grid gap-3 md:grid-cols-3">
                            {[1, 2, 3].map((slotNumber) => {
                                const slotCar = homeCars.find((item) => item.slot === slotNumber);
                                return (
                                    <div
                                        key={slotNumber}
                                        className="border-border/80 bg-muted/30 flex items-center justify-between gap-3 rounded-2xl border p-3"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            {slotCar ? (
                                                <div className="border-border bg-muted h-12 w-15 shrink-0 overflow-hidden rounded-xl border">
                                                    <img src={slotCar.image} alt={slotCar.models} className="h-full w-full object-cover" />
                                                </div>
                                            ) : (
                                                <div className="border-border bg-muted text-muted-foreground flex h-12 w-15 shrink-0 items-center justify-center rounded-xl border text-xs font-bold">
                                                    #{slotNumber}
                                                </div>
                                            )}
                                            <div className="min-w-0 space-y-0.5">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="text-primary text-xs font-extrabold uppercase">Card #{slotNumber}</span>
                                                    {slotCar && (
                                                        <Badge
                                                            variant={slotCar.isPinned ? 'soft' : 'secondary'}
                                                            className="gap-1 rounded-md px-1.5 py-0 text-[11px] font-semibold"
                                                        >
                                                            {slotCar.isPinned ? (
                                                                <>
                                                                    <Pin className="h-2.5 w-2.5" />
                                                                    Pinned
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Sparkles className="h-2.5 w-2.5" />
                                                                    Latest Auto
                                                                </>
                                                            )}
                                                        </Badge>
                                                    )}
                                                </div>
                                                {slotCar ? (
                                                    <>
                                                        <p className="text-foreground truncate text-sm font-bold">{slotCar.models}</p>
                                                        <p className="text-muted-foreground truncate text-xs">{slotCar.category}</p>
                                                    </>
                                                ) : (
                                                    <p className="text-muted-foreground text-xs">No active car available</p>
                                                )}
                                            </div>
                                        </div>

                                        {slotCar?.isPinned && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                title="Reset this slot to Latest Auto"
                                                aria-label={`Reset Card #${slotNumber} to auto`}
                                                onClick={() => handleHomeSlotChange(slotCar.id, 'auto')}
                                                className="text-muted-foreground hover:text-foreground h-8 w-8 shrink-0 rounded-lg"
                                            >
                                                <RotateCcw className="h-3.5 w-3.5" />
                                            </Button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        <DataListToolbar>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                                <SortableToolbarStatus
                                    isDragging={activeDragId !== null}
                                    isSaving={isSavingOrder}
                                    disabled={isSearchFiltered}
                                    fromRank={dragFromRank}
                                    toRank={dragToRank}
                                />
                            </div>
                        </DataListToolbar>

                        {filteredCars.length === 0 ? (
                            <DataListEmpty>No rental cars found.</DataListEmpty>
                        ) : (
                            <Sortable
                                value={filteredCars}
                                getItemValue={(car) => car.id}
                                onDragStart={(id) => setActiveDragId(id)}
                                onDragOver={(id) => setOverDragId(id)}
                                onDragEnd={() => {
                                    setActiveDragId(null);
                                    setOverDragId(null);
                                }}
                                onMove={({ items: reordered, activeIndex }) => {
                                    commitVisibleReorder(reordered, filteredCars[activeIndex]?.id);
                                }}
                            >
                                <SortableContent asChild>
                                    <DataList>
                                        {filteredCars.map((car, index) => {
                                            const homePreview = homePreviewById.get(Number(car.id));
                                            const isRecentlyDropped =
                                                recentlyDroppedId !== null && recentlyDroppedId === String(car.id);

                                            return (
                                                <SortableItem
                                                    key={car.slug}
                                                    value={car.id}
                                                    asHandle={!isSearchFiltered}
                                                    disabled={isSearchFiltered}
                                                    asChild
                                                >
                                                    <DataListRow
                                                        className={cn(
                                                            'group/row relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between',
                                                            'data-[dragging]:border-primary/45 data-[dragging]:bg-primary/[0.045] data-[dragging]:ring-primary/35 data-[dragging]:rounded-2xl data-[dragging]:opacity-35 data-[dragging]:ring-2 data-[dragging]:ring-inset',
                                                            isRecentlyDropped && 'bg-primary/[0.045] ring-primary/25 ring-1 ring-inset',
                                                        )}
                                                    >
                                                        <div className="flex min-w-0 items-start gap-3">
                                                            <SortableRankHandle
                                                                label={car.models}
                                                                rank={index + 1}
                                                                total={filteredCars.length}
                                                                currentIndex={index}
                                                                disabled={isSearchFiltered}
                                                                onMoveAction={(targetIdx) =>
                                                                    moveVisibleByIndex(filteredCars, index, targetIdx)
                                                                }
                                                            />
                                                            <div className="border-border bg-muted h-14 w-18 shrink-0 overflow-hidden rounded-xl border">
                                                                <img
                                                                    src={car.image}
                                                                    alt={car.models}
                                                                    draggable={false}
                                                                    className="h-full w-full object-cover select-none"
                                                                />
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
                                                                    {homePreview ? (
                                                                        <Badge
                                                                            variant={homePreview.isPinned ? 'default' : 'outline'}
                                                                            className="gap-1 rounded-lg px-2.5 py-1 text-xs leading-snug font-semibold"
                                                                        >
                                                                            <Home className="h-3 w-3" />
                                                                            <span>
                                                                                Home #{homePreview.slot}
                                                                                {homePreview.isPinned ? '' : ' (Latest)'}
                                                                            </span>
                                                                        </Badge>
                                                                    ) : car.homeSlot ? (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="text-muted-foreground rounded-lg px-2.5 py-1 text-xs leading-snug font-semibold"
                                                                        >
                                                                            Home #{car.homeSlot} (Hidden)
                                                                        </Badge>
                                                                    ) : null}
                                                                    {car.expiringSoon && (
                                                                        <Badge
                                                                            variant="destructive"
                                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                                        >
                                                                            Doc Expiring Soon
                                                                        </Badge>
                                                                    )}
                                                                    <SortableDroppedBadge visible={isRecentlyDropped} />
                                                                </div>
                                                                <p className="text-muted-foreground line-clamp-1 text-sm">{car.desc}</p>
                                                                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                                                    <span>{car.passengers}</span>
                                                                    <span>•</span>
                                                                    <span>{car.luggage}</span>
                                                                    {car.ac && (
                                                                        <>
                                                                            <span>•</span>
                                                                            <span>{car.ac}</span>
                                                                        </>
                                                                    )}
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
                                                            <Select
                                                                value={car.homeSlot ? String(car.homeSlot) : 'auto'}
                                                                onValueChange={(value) => handleHomeSlotChange(car.id, value)}
                                                            >
                                                                <SelectTrigger
                                                                    aria-label={`Homepage slot for ${car.models}`}
                                                                    className="bg-background h-11 w-[148px] rounded-xl text-sm font-semibold"
                                                                >
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent className="border-border rounded-xl shadow-lg">
                                                                    <SelectItem value="auto">Home: Auto</SelectItem>
                                                                    <SelectItem value="1">Home Card #1</SelectItem>
                                                                    <SelectItem value="2">Home Card #2</SelectItem>
                                                                    <SelectItem value="3">Home Card #3</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                            <Button
                                                                aria-label="Move up"
                                                                variant="outline"
                                                                size="icon-lg"
                                                                disabled={index === 0 || isSearchFiltered}
                                                                onClick={() => moveVisibleByIndex(filteredCars, index, index - 1)}
                                                            >
                                                                <ArrowUp className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                aria-label="Move down"
                                                                variant="outline"
                                                                size="icon-lg"
                                                                disabled={index === filteredCars.length - 1 || isSearchFiltered}
                                                                onClick={() => moveVisibleByIndex(filteredCars, index, index + 1)}
                                                            >
                                                                <ArrowDown className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="comfortable"
                                                                onClick={() =>
                                                                    router.patch(`/admin/rent-cars/${car.id}/toggle`, {}, { preserveScroll: true })
                                                                }
                                                                className="gap-1.5"
                                                            >
                                                                {car.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                                <span>{car.isActive ? 'Hide' : 'Show'}</span>
                                                            </Button>
                                                            {car.isActive && (
                                                                <Button variant="outline" size="comfortable" asChild className="gap-1.5">
                                                                    <a
                                                                        href={`/rent-car?category=${encodeURIComponent(car.category)}`}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                    >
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
                                                    </DataListRow>
                                                </SortableItem>
                                            );
                                        })}
                                    </DataList>
                                </SortableContent>

                                <SortableOverlay<RentalVehicle>>
                                    {({ item, fromIndex, toIndex }) =>
                                        item ? (
                                            <SortableFloatingOverlayCard
                                                image={item.image}
                                                title={item.models}
                                                subtitle={`${item.category} • ${item.passengers} • ${item.luggage}`}
                                                fromIndex={fromIndex}
                                                toIndex={toIndex}
                                            />
                                        ) : null
                                    }
                                </SortableOverlay>
                            </Sortable>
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
            <RentCarCategoryManager open={categoryManagerOpen} onOpenChange={setCategoryManagerOpen} categories={categories} />
        </AppLayout>
    );
}
