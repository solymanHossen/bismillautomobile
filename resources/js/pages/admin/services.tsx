import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { type ServiceDetail } from '@/data/services';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Car,
    CheckCircle2,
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
import { useForm } from 'react-hook-form';
import { z } from 'zod';

interface AdminServicesProps {
    services: ServiceDetail[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Workshop Services', href: '/admin/services' },
];

const ICON_OPTIONS = [
    { value: 'hammer', label: 'Hammer (Dent / Body)' },
    { value: 'spray-can', label: 'Spray Can (Paint Booth)' },
    { value: 'cpu', label: 'CPU (ECU / Engine)' },
    { value: 'cog', label: 'Cog (Gearbox / ATF)' },
    { value: 'droplets', label: 'Droplets (Car Wash)' },
    { value: 'wrench', label: 'Wrench (General Repair)' },
    { value: 'car', label: 'Car (Inspection)' },
    { value: 'shield-check', label: 'Shield (Warranty / Safety)' },
    { value: 'sparkles', label: 'Sparkles (Detailing)' },
    { value: 'gauge', label: 'Gauge (Diagnostics)' },
] as const;

const serviceSchema = z.object({
    title: z.string().min(2, 'Service title is required').max(80),
    slug: z.string().min(2, 'Slug is required').max(100),
    subtitle: z.string().min(2, 'Short subtitle is required').max(100),
    serviceKey: z.string().max(100).optional(),
    iconName: z.string().min(1, 'Select an icon'),
    iconImage: z.string().max(500).optional(),
    headlineMain: z.string().min(2, 'Headline main is required').max(120),
    headlineAccent: z.string().min(2, 'Headline accent is required').max(120),
    description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
    heroImage: z.string().max(500).optional(),
    turnaround: z.string().min(2, 'Turnaround time is required').max(80),
    warranty: z.string().min(2, 'Warranty info is required').max(80),
    baySpec: z.string().min(2, 'Bay spec is required').max(100),
    vehicleScope: z.string().min(2, 'Vehicle scope is required').max(120),
    includedChecksText: z.string().optional(),
    equipmentText: z.string().optional(),
    isActive: z.boolean(),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

function renderIcon(iconName: string) {
    const props = { className: 'h-4 w-4 text-primary', strokeWidth: 2 };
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

function toSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export default function AdminServices({ services }: AdminServicesProps) {
    const { flash } = usePage<SharedData & { flash?: { success?: string; error?: string } }>().props;
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingService, setEditingService] = useState<ServiceDetail | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ServiceDetail | null>(null);
    const [iconFile, setIconFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<ServiceFormValues>({
        resolver: zodResolver(serviceSchema),
        defaultValues: {
            title: '',
            slug: '',
            subtitle: '',
            serviceKey: '',
            iconName: 'wrench',
            iconImage: '',
            headlineMain: '',
            headlineAccent: '',
            description: '',
            heroImage: '',
            turnaround: 'Same Day',
            warranty: '1-Year Service Warranty',
            baySpec: 'Dedicated Workshop Bay',
            vehicleScope: 'All Sedans, SUVs, Noah & HiAce',
            includedChecksText: '',
            equipmentText: '',
            isActive: true,
        },
    });

    const openCreate = () => {
        setEditingService(null);
        setIconFile(null);
        form.reset({
            title: '',
            slug: '',
            subtitle: '',
            serviceKey: '',
            iconName: 'wrench',
            iconImage: '',
            headlineMain: 'Precision care.',
            headlineAccent: 'Built to last.',
            description: '',
            heroImage: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1600&q=85',
            turnaround: 'Same Day',
            warranty: '1-Year Service Warranty',
            baySpec: 'Dedicated Workshop Bay',
            vehicleScope: 'All Sedans, SUVs, Noah & HiAce',
            includedChecksText: 'Full diagnostic inspection\nGenuine OEM parts & fluids\nSupervisor quality sign-off',
            equipmentText: 'Computerized Diagnostic Scanner\nOEM Precision Tooling',
            isActive: true,
        });
        setDialogOpen(true);
    };

    const openEdit = (service: ServiceDetail) => {
        setEditingService(service);
        setIconFile(null);
        form.reset({
            title: service.title,
            slug: service.slug,
            subtitle: service.subtitle,
            serviceKey: service.serviceKey,
            iconName: service.iconName || 'wrench',
            iconImage: service.iconImage ?? '',
            headlineMain: service.headlineMain,
            headlineAccent: service.headlineAccent,
            description: service.description,
            heroImage: service.heroImage ?? '',
            turnaround: service.turnaround,
            warranty: service.warranty,
            baySpec: service.baySpec,
            vehicleScope: service.vehicleScope,
            includedChecksText: (service.includedChecks ?? []).join('\n'),
            equipmentText: (service.equipment ?? []).join('\n'),
            isActive: service.isActive ?? true,
        });
        setDialogOpen(true);
    };

    const onSubmit = (values: ServiceFormValues) => {
        setSubmitting(true);

        const includedChecks = (values.includedChecksText ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

        const equipment = (values.equipmentText ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

        const payload: Record<string, unknown> = {
            title: values.title,
            slug: toSlug(values.slug || values.title),
            subtitle: values.subtitle,
            service_key: values.serviceKey || values.title,
            icon_name: values.iconName,
            icon_image: values.iconImage || null,
            headline_main: values.headlineMain,
            headline_accent: values.headlineAccent,
            description: values.description,
            hero_image: values.heroImage || null,
            turnaround: values.turnaround,
            warranty: values.warranty,
            bay_spec: values.baySpec,
            vehicle_scope: values.vehicleScope,
            included_checks: includedChecks,
            equipment,
            is_active: values.isActive ? 1 : 0,
        };

        if (iconFile) {
            payload.icon_image_file = iconFile;
        }

        if (editingService?.id) {
            payload._method = 'PUT';
            router.post(`/admin/services/${editingService.id}`, payload as never, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
                onError: (errors) => {
                    Object.entries(errors).forEach(([key, msg]) => {
                        const fieldMap: Record<string, keyof ServiceFormValues> = {
                            title: 'title',
                            slug: 'slug',
                            subtitle: 'subtitle',
                            headline_main: 'headlineMain',
                            headline_accent: 'headlineAccent',
                            description: 'description',
                        };
                        const mapped = fieldMap[key];
                        if (mapped) {
                            form.setError(mapped, { message: String(msg) });
                        }
                    });
                },
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/admin/services', payload as never, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setDialogOpen(false),
                onError: (errors) => {
                    Object.entries(errors).forEach(([key, msg]) => {
                        const fieldMap: Record<string, keyof ServiceFormValues> = {
                            title: 'title',
                            slug: 'slug',
                            subtitle: 'subtitle',
                            headline_main: 'headlineMain',
                            headline_accent: 'headlineAccent',
                            description: 'description',
                        };
                        const mapped = fieldMap[key];
                        if (mapped) {
                            form.setError(mapped, { message: String(msg) });
                        }
                    });
                },
                onFinish: () => setSubmitting(false),
            });
        }
    };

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

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                {flash?.success && (
                    <Alert className="border-primary/30 bg-primary/5">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <AlertDescription className="text-foreground font-medium">{flash.success}</AlertDescription>
                    </Alert>
                )}

                {/* Header Card */}
                <Card>
                    <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <CardTitle className="text-xl font-bold">Dynamic Workshop Services</CardTitle>
                                <Badge variant="default">Super Admin</Badge>
                            </div>
                            <CardDescription>
                                Manage the service pillars displayed on the homepage hero strip and individual `/services/:slug` detail pages.
                            </CardDescription>
                        </div>
                        <Button onClick={openCreate} className="gap-2 self-start sm:self-auto">
                            <Plus className="h-4 w-4" />
                            <span>Add Service</span>
                        </Button>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-lg border border-border bg-muted/30 p-3.5">
                            <p className="text-xs font-medium text-muted-foreground">Total Services</p>
                            <p className="mt-1 text-2xl font-bold">{services.length}</p>
                        </div>
                        <div className="rounded-lg border border-border bg-muted/30 p-3.5">
                            <p className="text-xs font-medium text-muted-foreground">Active on Homepage</p>
                            <p className="mt-1 text-2xl font-bold text-primary">{activeCount}</p>
                        </div>
                        <div className="rounded-lg border border-border bg-muted/30 p-3.5">
                            <p className="text-xs font-medium text-muted-foreground">Hidden / Draft</p>
                            <p className="mt-1 text-2xl font-bold">{services.length - activeCount}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Services List */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base font-bold">Service Pillars Order &amp; Configuration</CardTitle>
                        <CardDescription>
                            All 5 default services are preloaded. Reorder, edit, toggle visibility, or add new workshop services.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {services.map((service, index) => (
                            <div
                                key={service.slug}
                                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                            >
                                <div className="flex items-start gap-3.5 min-w-0">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-2">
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
                                            <span className="font-bold text-foreground">{service.title}</span>
                                            <span className="text-xs text-muted-foreground">({service.subtitle})</span>
                                            <Badge variant={service.isActive ? 'default' : 'secondary'}>
                                                {service.isActive ? 'Active' : 'Hidden'}
                                            </Badge>
                                        </div>
                                        <p className="line-clamp-1 text-xs text-muted-foreground">{service.description}</p>
                                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                                            <span className="font-mono">/services/{service.slug}</span>
                                            <span>•</span>
                                            <span>{service.turnaround}</span>
                                            <span>•</span>
                                            <span>{service.warranty}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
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
                                        className="gap-1.5"
                                    >
                                        {service.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                        <span>{service.isActive ? 'Hide' : 'Show'}</span>
                                    </Button>
                                    {service.isActive && (
                                        <Button variant="outline" size="sm" asChild className="gap-1.5">
                                            <a href={`/services/${service.slug}`} target="_blank" rel="noreferrer">
                                                <ExternalLink className="h-3.5 w-3.5" />
                                                <span>View</span>
                                            </a>
                                        </Button>
                                    )}
                                    <Button variant="secondary" size="sm" onClick={() => openEdit(service)} className="gap-1.5">
                                        <Pencil className="h-3.5 w-3.5" />
                                        <span>Edit</span>
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="icon"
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

            {/* Create / Edit Modal */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingService ? `Edit ${editingService.title}` : 'Add Workshop Service'}</DialogTitle>
                        <DialogDescription>
                            Changes immediately update the homepage service strip and `/services/:slug` page.
                        </DialogDescription>
                    </DialogHeader>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Service Title</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="e.g. AC & Cooling"
                                                    {...field}
                                                    onChange={(e) => {
                                                        field.onChange(e);
                                                        if (!editingService) {
                                                            form.setValue('slug', toSlug(e.target.value));
                                                        }
                                                    }}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="slug"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>URL Slug</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. ac-cooling" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="subtitle"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Card Subtitle</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Gas Refill & Compressor" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="iconName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Fallback Icon</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Choose icon" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {ICON_OPTIONS.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="iconImage"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Icon Image Path / URL (Optional)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="/images/services/dent-repair.png" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="space-y-2">
                                    <label className="text-sm font-medium leading-none">Upload Custom Icon (PNG/WebP)</label>
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setIconFile(e.target.files?.[0] ?? null)}
                                    />
                                </div>
                            </div>

                            <Separator />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="headlineMain"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Detail Page Headline</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Precision dent." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="headlineAccent"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Headline Accent (Crimson)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Factory alignment." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Service Description</FormLabel>
                                        <FormControl>
                                            <textarea
                                                rows={3}
                                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                                placeholder="Describe what this workshop division delivers..."
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="turnaround"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Turnaround Time</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Same Day – 48 Hours" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="warranty"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Warranty</FormLabel>
                                            <FormControl>
                                                <Input placeholder="2-Year Structural Integrity" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="baySpec"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Workshop Bay Spec</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Hydraulic Frame Puller" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="vehicleScope"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Vehicle Scope</FormLabel>
                                            <FormControl>
                                                <Input placeholder="All Sedans, SUVs, Noah & HiAce" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="heroImage"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Detail Page Hero Image URL</FormLabel>
                                        <FormControl>
                                            <Input placeholder="https://images.unsplash.com/..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="includedChecksText"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Included Checks (One per line)</FormLabel>
                                            <FormControl>
                                                <textarea
                                                    rows={4}
                                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-xs focus-visible:ring-2 focus-visible:outline-none"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="equipmentText"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Equipment Used (One per line)</FormLabel>
                                            <FormControl>
                                                <textarea
                                                    rows={4}
                                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-xs focus-visible:ring-2 focus-visible:outline-none"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="isActive"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center gap-2.5 space-y-0 rounded-lg border border-border p-3">
                                        <FormControl>
                                            <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                                        </FormControl>
                                        <FormLabel className="cursor-pointer font-medium">
                                            Active &amp; visible on public homepage
                                        </FormLabel>
                                    </FormItem>
                                )}
                            />

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={submitting}>
                                    {submitting ? 'Saving...' : editingService ? 'Save Changes' : 'Create Service'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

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
