import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
    ShieldCheck,
    Sparkles,
    SprayCan,
    Trash2,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';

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
    const [deleteTarget, setDeleteTarget] = useState<ServiceDetail | null>(null);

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
            <Head title="Workshop Services — Super Admin" />

            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                {/* Header Card */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Dynamic Workshop Services
                            </CardTitle>
                            <CardDescription className="text-sm sm:text-base">
                                Manage the service pillars displayed on the homepage hero strip and individual `/services/:slug` detail pages.
                            </CardDescription>
                        </div>
                        <Button asChild className="h-10 gap-2 self-start rounded-full px-5 text-sm font-semibold sm:self-auto">
                            <Link href="/admin/services/create">
                                <Plus className="h-4 w-4" />
                                <span>Add Service</span>
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="grid gap-4 px-6 pb-6 sm:grid-cols-3 sm:px-7 sm:pb-7">
                        <div className="rounded-2xl border border-border bg-muted/30 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Services</p>
                            <p className="mt-1 font-mono text-3xl font-extrabold">{services.length}</p>
                        </div>
                        <div className="rounded-2xl border border-border bg-muted/30 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active on Homepage</p>
                            <p className="mt-1 font-mono text-3xl font-extrabold text-primary">{activeCount}</p>
                        </div>
                        <div className="rounded-2xl border border-border bg-muted/30 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hidden / Draft</p>
                            <p className="mt-1 font-mono text-3xl font-extrabold">{services.length - activeCount}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Services List */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="p-6 sm:p-7">
                        <CardTitle className="text-xl font-bold">Service Pillars Order &amp; Configuration</CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                            All 5 default services are preloaded. Reorder, edit on a dedicated page, toggle visibility, or add new workshop services.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 px-6 pb-6 sm:px-7 sm:pb-7">
                        {services.map((service, index) => (
                            <div
                                key={service.slug}
                                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="flex min-w-0 items-start gap-4">
                                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-primary/10 p-2.5">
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
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-base font-bold text-foreground">{service.title}</span>
                                            <span className="text-sm text-muted-foreground">({service.subtitle})</span>
                                            <Badge variant={service.isActive ? 'default' : 'secondary'}>
                                                {service.isActive ? 'Active' : 'Hidden'}
                                            </Badge>
                                        </div>
                                        <p className="line-clamp-1 text-sm text-muted-foreground">{service.description}</p>
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                            <span className="font-mono">/services/{service.slug}</span>
                                            <span>•</span>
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
                                        disabled={index === 0}
                                        onClick={() => handleMove(service, 'up')}
                                        title="Move Up"
                                    >
                                        <ArrowUp className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        disabled={index === services.length - 1}
                                        onClick={() => handleMove(service, 'down')}
                                        title="Move Down"
                                    >
                                        <ArrowDown className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleToggle(service)}
                                        className="h-9 gap-1.5 px-3.5"
                                    >
                                        {service.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                        <span>{service.isActive ? 'Hide' : 'Show'}</span>
                                    </Button>
                                    {service.isActive && (
                                        <Button variant="outline" size="sm" asChild className="h-9 gap-1.5 px-3.5">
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
