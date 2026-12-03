import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { type ServiceDetail } from '@/data/services';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Car,
    Cog,
    Cpu,
    Droplets,
    ExternalLink,
    Eye,
    EyeOff,
    Gauge,
    Hammer,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Sparkles,
    SprayCan,
    Trash2,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface AdminServicesProps {
    services: ServiceDetail[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Workshop Services', href: '/admin/services' },
];

function renderIcon(iconName: string) {
    const props = { className: 'h-5 w-5 text-primary', strokeWidth: 2 };
    switch (iconName) {
        case 'hammer':
            return <Hammer {...props} />;
        case 'spray-can':
            return <SprayCan {...props} />;
        case 'cpu':
            return <Cpu {...props} />;
        case 'cog':
            return <Cog {...props} />;
        case 'droplets':
            return <Droplets {...props} />;
        case 'car':
            return <Car {...props} />;
        case 'shield-check':
            return <ShieldCheck {...props} />;
        case 'sparkles':
            return <Sparkles {...props} />;
        case 'gauge':
            return <Gauge {...props} />;
        default:
            return <Wrench {...props} />;
    }
}

export default function AdminServices({ services }: AdminServicesProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<ServiceDetail | null>(null);

    const filteredServices = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return services;
        return services.filter((s) => s.title.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q));
    }, [services, searchQuery]);

    const handleToggle = (service: ServiceDetail) => {
        if (!service.id) return;
        router.patch(`/admin/services/${service.id}/toggle`, {}, { preserveScroll: true });
    };

    const handleMove = (service: ServiceDetail, direction: 'up' | 'down') => {
        if (!service.id) return;
        router.patch(`/admin/services/${service.id}/move`, { direction }, { preserveScroll: true });
    };

    const handleDelete = () => {
        if (!deleteTarget?.id) return;
        router.delete(`/admin/services/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const activeCount = services.filter((s) => s.isActive).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Workshop Services" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <DashboardPageTitle>Workshop Services</DashboardPageTitle>
                            <Badge
                                variant="secondary"
                                className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                            >
                                {services.length} total • {activeCount} active
                            </Badge>
                        </div>
                        <DashboardPageDescription>Reorder, hide or show, and manage all workshop service pages.</DashboardPageDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="relative w-full sm:w-56">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                            <Input
                                density="comfortable"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search services..."
                                className="pl-9"
                            />
                        </div>

                        <Button size="comfortable" asChild className="gap-1.5">
                            <Link href="/admin/services/create">
                                <Plus className="h-4 w-4" />
                                <span>Add Service</span>
                            </Link>
                        </Button>
                    </div>
                </DashboardPageHeader>
                <Card variant="panel" className="bg-card">
                    <CardContent className="p-6">
                        {filteredServices.length === 0 ? (
                            <div className="text-muted-foreground py-12 text-center text-sm">No matching services found.</div>
                        ) : (
                            <div className="divide-border border-border min-w-0 divide-y rounded-2xl border">
                                {filteredServices.map((service, index) => (
                                    <div
                                        key={service.slug}
                                        className="hover:bg-muted/40 flex min-w-0 flex-col gap-4 p-4.5 transition-colors lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <div className="bg-primary/10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl p-2">
                                                {service.iconImage ? (
                                                    <img src={service.iconImage} alt={service.title} className="h-full w-full object-contain" />
                                                ) : (
                                                    renderIcon(service.iconName)
                                                )}
                                            </div>
                                            <div className="min-w-0 space-y-0.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-foreground text-base font-bold">{service.title}</span>
                                                    <span className="text-muted-foreground text-sm">({service.subtitle})</span>
                                                    <Badge
                                                        variant={service.isActive ? 'soft' : 'secondary'}
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                    >
                                                        {service.isActive ? 'Active' : 'Hidden'}
                                                    </Badge>
                                                </div>
                                                <p className="text-muted-foreground line-clamp-1 text-sm">{service.description}</p>
                                                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                                    <span>{service.turnaround}</span>
                                                    <span>•</span>
                                                    <span>{service.warranty}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                                            <Button
                                                aria-label="Move up"
                                                variant="outline"
                                                size="icon-lg"
                                                disabled={index === 0 || Boolean(searchQuery)}
                                                onClick={() => handleMove(service, 'up')}
                                                title="Move Up"
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                aria-label="Move down"
                                                variant="outline"
                                                size="icon-lg"
                                                disabled={index === filteredServices.length - 1 || Boolean(searchQuery)}
                                                onClick={() => handleMove(service, 'down')}
                                                title="Move Down"
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button variant="outline" size="comfortable" onClick={() => handleToggle(service)} className="gap-1.5">
                                                {service.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{service.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            {service.isActive && (
                                                <Button variant="outline" size="comfortable" asChild className="gap-1.5">
                                                    <a href={`/services/${service.slug}`} target="_blank" rel="noreferrer">
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>View</span>
                                                    </a>
                                                </Button>
                                            )}
                                            <Button variant="secondary" size="comfortable" asChild className="gap-1.5">
                                                <Link href={`/admin/services/${service.id}/edit`}>
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Link>
                                            </Button>
                                            <Button
                                                aria-label="Delete item"
                                                variant="destructive"
                                                size="icon-lg"
                                                onClick={() => setDeleteTarget(service)}
                                                title="Delete Service"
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

            {/* Delete Confirmation Dialog */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Delete Service</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete <strong>{deleteTarget?.title}</strong>? It will be removed from the website.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button size="comfortable" variant="destructive" onClick={handleDelete}>
                            Delete Service
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
