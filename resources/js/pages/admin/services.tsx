import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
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
        return services.filter(
            (s) =>
                s.title.toLowerCase().includes(q) ||
                s.subtitle.toLowerCase().includes(q) ||
                s.slug.toLowerCase().includes(q),
        );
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

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Workshop Services
                                </CardTitle>
                                <Badge variant="secondary" className="font-mono text-xs">
                                    {services.length} total • {activeCount} active
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Reorder, hide or show, and manage all workshop service pages.
                            </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="relative w-full sm:w-56">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search services..."
                                    className="h-9 pl-9 text-sm"
                                />
                            </div>

                            <Button asChild className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold sm:text-sm">
                                <Link href="/admin/services/create">
                                    <Plus className="h-4 w-4" />
                                    <span>Add Service</span>
                                </Link>
                            </Button>
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="p-6">
                        {filteredServices.length === 0 ? (
                            <div className="py-12 text-center text-sm text-muted-foreground">No matching services found.</div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {filteredServices.map((service, index) => (
                                    <div
                                        key={service.slug}
                                        className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 p-2">
                                                {service.iconImage ? (
                                                    <img
                                                        src={service.iconImage}
                                                        alt={service.title}
                                                        className="h-full w-full object-contain"
                                                    />
                                                ) : (
                                                    renderIcon(service.iconName)
                                                )}
                                            </div>
                                            <div className="min-w-0 space-y-0.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-base font-bold text-foreground">{service.title}</span>
                                                    <span className="text-sm text-muted-foreground">({service.subtitle})</span>
                                                    <Badge variant={service.isActive ? 'default' : 'secondary'} className="text-[11px]">
                                                        {service.isActive ? 'Active' : 'Hidden'}
                                                    </Badge>
                                                </div>
                                                <p className="line-clamp-1 text-sm text-muted-foreground">{service.description}</p>
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    <span>{service.turnaround}</span>
                                                    <span>•</span>
                                                    <span>{service.warranty}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === 0 || Boolean(searchQuery)}
                                                onClick={() => handleMove(service, 'up')}
                                                title="Move Up"
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === filteredServices.length - 1 || Boolean(searchQuery)}
                                                onClick={() => handleMove(service, 'down')}
                                                title="Move Down"
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleToggle(service)}
                                                className="h-9 gap-1.5 px-3"
                                            >
                                                {service.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                                <span>{service.isActive ? 'Hide' : 'Show'}</span>
                                            </Button>
                                            {service.isActive && (
                                                <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 px-3">
                                                    <a href={`/services/${service.slug}`} target="_blank" rel="noreferrer">
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        <span>View</span>
                                                    </a>
                                                </Button>
                                            )}
                                            <Button variant="secondary" size="sm" asChild className="h-9 gap-1.5 px-3.5">
                                                <Link href={`/admin/services/${service.id}/edit`}>
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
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
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Service</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{deleteTarget?.title}</strong>? It will be removed from the website.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Delete Service
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
