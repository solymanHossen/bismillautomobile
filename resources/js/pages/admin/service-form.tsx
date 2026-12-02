import { WebpImageUpload } from '@/components/admin/webp-image-upload';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { type ServiceDetail } from '@/data/services';
import AppLayout from '@/layouts/app-layout';
import { convertImageToWebP, formatFileSize } from '@/lib/webp-converter';
import { type BreadcrumbItem } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Loader2, Save, Sparkles, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

interface ServiceFormPageProps {
    service: ServiceDetail | null;
}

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

function toSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export default function AdminServiceForm({ service }: ServiceFormPageProps) {
    const isEditing = Boolean(service?.id);
    const galleryInputId = useId();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Workshop Services', href: '/admin/services' },
        { title: isEditing ? `Edit ${service?.title}` : 'Add Service', href: '#' },
    ];

    const [iconFile, setIconFile] = useState<File | null>(null);
    const [heroFile, setHeroFile] = useState<File | null>(null);
    const [existingGallery, setExistingGallery] = useState<{ url: string; caption: string }[]>(service?.gallery ?? []);
    const [newGalleryFiles, setNewGalleryFiles] = useState<{ file: File; preview: string; caption: string }[]>([]);
    const [convertingGallery, setConvertingGallery] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<ServiceFormValues>({
        resolver: zodResolver(serviceSchema),
        defaultValues: {
            title: service?.title ?? '',
            slug: service?.slug ?? '',
            subtitle: service?.subtitle ?? '',
            serviceKey: service?.serviceKey ?? '',
            iconName: service?.iconName || 'wrench',
            iconImage: service?.iconImage ?? '',
            headlineMain: service?.headlineMain ?? 'Precision care.',
            headlineAccent: service?.headlineAccent ?? 'Built to last.',
            description: service?.description ?? '',
            heroImage:
                service?.heroImage ??
                'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1600&q=85',
            turnaround: service?.turnaround ?? 'Same Day',
            warranty: service?.warranty ?? '1-Year Service Warranty',
            baySpec: service?.baySpec ?? 'Dedicated Workshop Bay',
            vehicleScope: service?.vehicleScope ?? 'All Sedans, SUVs, Noah & HiAce',
            includedChecksText:
                service?.includedChecks?.join('\n') ??
                'Full diagnostic inspection\nGenuine OEM parts & fluids\nSupervisor quality sign-off',
            equipmentText:
                service?.equipment?.join('\n') ?? 'Computerized Diagnostic Scanner\nOEM Precision Tooling',
            isActive: service?.isActive ?? true,
        },
    });

    const watchedSlug = toSlug(form.watch('slug') || form.watch('title') || 'new-service');

    const handleGalleryUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        setConvertingGallery(true);
        try {
            const converted: { file: File; preview: string; caption: string }[] = [];
            for (const file of Array.from(files)) {
                if (!file.type.startsWith('image/')) continue;
                const webp = await convertImageToWebP(file, { maxWidth: 1400, maxHeight: 1400, quality: 0.86 });
                converted.push({
                    file: webp,
                    preview: URL.createObjectURL(webp),
                    caption: `${form.getValues('title') || 'Workshop'} — Gallery`,
                });
            }

            if (converted.length > 0) {
                setNewGalleryFiles((prev) => [...prev, ...converted]);
                toast.success(`Converted ${converted.length} gallery image(s) to WebP.`);
            }
        } catch {
            toast.error('Failed to convert one or more gallery images to WebP.');
        } finally {
            setConvertingGallery(false);
        }
    };

    const removeNewGalleryItem = (index: number) => {
        setNewGalleryFiles((prev) => {
            const target = prev[index];
            if (target?.preview) URL.revokeObjectURL(target.preview);
            return prev.filter((_, idx) => idx !== index);
        });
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
            gallery: existingGallery,
            is_active: values.isActive ? 1 : 0,
        };

        if (iconFile) {
            payload.icon_image_file = iconFile;
        }
        if (heroFile) {
            payload.hero_image_file = heroFile;
        }
        if (newGalleryFiles.length > 0) {
            payload.gallery_files = newGalleryFiles.map((g) => g.file);
            payload.gallery_captions = newGalleryFiles.map((g) => g.caption);
        }

        const handleValidationErrors = (errors: Record<string, string>) => {
            const firstError = Object.values(errors)[0];
            if (firstError) {
                toast.error(String(firstError));
            }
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
        };

        if (isEditing && service?.id) {
            payload._method = 'PUT';
            router.post(`/admin/services/${service.id}`, payload as never, {
                forceFormData: true,
                onError: handleValidationErrors,
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/admin/services', payload as never, {
                forceFormData: true,
                onError: handleValidationErrors,
                onFinish: () => setSubmitting(false),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${isEditing ? `Edit ${service?.title}` : 'Add Service'} — Super Admin`} />

            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                {isEditing ? `Edit ${service?.title}` : 'Add Workshop Service'}
                            </h1>
                            <Badge variant="default">WebP Auto-Pipeline</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground sm:text-base">
                            Configure service details and upload images — all uploads are converted to WebP and stored in{' '}
                            <span className="font-mono text-xs font-semibold">storage/services/{watchedSlug}/</span>.
                        </p>
                    </div>
                    <Button variant="outline" asChild className="h-10 gap-2 self-start rounded-full px-5 sm:self-auto">
                        <Link href="/admin/services">
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Services</span>
                        </Link>
                    </Button>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
                        {/* Left 2 Columns: Service Details */}
                        <div className="space-y-6 lg:col-span-2">
                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6">
                                    <CardTitle className="text-xl font-bold">Service Identity &amp; Copy</CardTitle>
                                    <CardDescription className="text-sm">
                                        Appears in the homepage hero pillar strip and `/services/{watchedSlug}` page header.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-5 p-6">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="title"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Service Title</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            className="h-10"
                                                            placeholder="e.g. AC & Cooling"
                                                            {...field}
                                                            onChange={(e) => {
                                                                field.onChange(e);
                                                                if (!isEditing) {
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
                                                        <Input className="h-10 font-mono" placeholder="e.g. ac-cooling" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="subtitle"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Card Subtitle</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" placeholder="e.g. Gas Refill & Compressor" {...field} />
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
                                                            <SelectTrigger className="h-10">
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

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="headlineMain"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Detail Page Headline</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" placeholder="Precision dent." {...field} />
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
                                                        <Input className="h-10" placeholder="Factory alignment." {...field} />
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
                                                        rows={4}
                                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                                        placeholder="Describe what this workshop division delivers..."
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </CardContent>
                            </Card>

                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6">
                                    <CardTitle className="text-xl font-bold">Technical Specs &amp; Checklists</CardTitle>
                                    <CardDescription className="text-sm">
                                        Displayed on the service detail page alongside bay equipment.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-5 p-6">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="turnaround"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Turnaround Time</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" placeholder="Same Day – 48 Hours" {...field} />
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
                                                        <Input className="h-10" placeholder="2-Year Structural Integrity" {...field} />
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
                                                        <Input className="h-10" placeholder="Hydraulic Frame Puller" {...field} />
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
                                                        <Input className="h-10" placeholder="All Sedans, SUVs, Noah & HiAce" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="includedChecksText"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Included Checks (One per line)</FormLabel>
                                                    <FormControl>
                                                        <textarea
                                                            rows={5}
                                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:outline-none"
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
                                                            rows={5}
                                                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column: WebP Media & Publish */}
                        <div className="space-y-6">
                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6">
                                    <CardTitle className="text-xl font-bold">Media &amp; WebP Uploads</CardTitle>
                                    <CardDescription className="text-sm">
                                        Every uploaded image is converted to <span className="font-mono font-semibold">.webp</span> in your browser and saved to its dedicated folder.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-6 p-6">
                                    <WebpImageUpload
                                        label="Service Card Icon"
                                        description="Shown on the homepage 5-pillar strip"
                                        currentUrl={form.watch('iconImage')}
                                        onFileConverted={setIconFile}
                                        onUrlChange={(url) => form.setValue('iconImage', url)}
                                        maxWidth={512}
                                        maxHeight={512}
                                        aspectClassName="h-28"
                                        folderHint={`services/${watchedSlug}/icons`}
                                    />

                                    <Separator />

                                    <WebpImageUpload
                                        label="Detail Page Hero Image"
                                        description="Main banner photo on /services/:slug"
                                        currentUrl={form.watch('heroImage')}
                                        onFileConverted={setHeroFile}
                                        onUrlChange={(url) => form.setValue('heroImage', url)}
                                        maxWidth={1600}
                                        maxHeight={1200}
                                        aspectClassName="h-36"
                                        folderHint={`services/${watchedSlug}/hero`}
                                    />

                                    <Separator />

                                    {/* Gallery Multi-Upload */}
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <label htmlFor={galleryInputId} className="text-sm font-semibold text-foreground">
                                                    Workshop Gallery
                                                </label>
                                                <p className="text-xs text-muted-foreground">Upload multiple photos (auto WebP)</p>
                                            </div>
                                            <Badge variant="outline" className="font-mono text-[11px]">
                                                services/{watchedSlug}/gallery
                                            </Badge>
                                        </div>

                                        <input
                                            id={galleryInputId}
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className="sr-only"
                                            onChange={(e) => void handleGalleryUpload(e.target.files)}
                                        />

                                        <Button type="button" variant="outline" asChild className="h-10 w-full gap-2 rounded-xl border-dashed">
                                            <label htmlFor={galleryInputId} className="cursor-pointer">
                                                {convertingGallery ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <ImagePlus className="h-4 w-4" />
                                                )}
                                                <span>{convertingGallery ? 'Converting to WebP...' : 'Add Gallery Photos (WebP)'}</span>
                                            </label>
                                        </Button>

                                        {(existingGallery.length > 0 || newGalleryFiles.length > 0) && (
                                            <div className="grid grid-cols-2 gap-2.5 pt-1">
                                                {existingGallery.map((item, idx) => (
                                                    <div key={`${item.url}-${idx}`} className="group relative overflow-hidden rounded-xl border border-border">
                                                        <img src={item.url} alt={item.caption} className="h-20 w-full object-cover" />
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="destructive"
                                                            onClick={() =>
                                                                setExistingGallery((prev) => prev.filter((_, i) => i !== idx))
                                                            }
                                                            className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full opacity-90"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                ))}
                                                {newGalleryFiles.map((item, idx) => (
                                                    <div key={item.preview} className="group relative overflow-hidden rounded-xl border border-primary/40">
                                                        <img src={item.preview} alt={item.caption} className="h-20 w-full object-cover" />
                                                        <Badge className="bg-primary text-primary-foreground absolute bottom-1 left-1 gap-1 px-1.5 py-0 text-[10px]">
                                                            <Sparkles className="h-2.5 w-2.5" />
                                                            {formatFileSize(item.file.size)}
                                                        </Badge>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="destructive"
                                                            onClick={() => removeNewGalleryItem(idx)}
                                                            className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6 pb-4">
                                    <CardTitle className="text-lg font-bold">Publish Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-6 pt-0">
                                    <FormField
                                        control={form.control}
                                        name="isActive"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-row items-center gap-3 space-y-0 rounded-xl border border-border p-3.5">
                                                <FormControl>
                                                    <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                                                </FormControl>
                                                <FormLabel className="cursor-pointer text-sm font-semibold">
                                                    Active &amp; visible on homepage
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex flex-col gap-2.5 pt-2">
                                        <Button type="submit" disabled={submitting} className="h-11 w-full gap-2 rounded-full text-sm font-semibold">
                                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            <span>{submitting ? 'Saving...' : isEditing ? 'Save Service Changes' : 'Create Workshop Service'}</span>
                                        </Button>
                                        <Button type="button" variant="outline" asChild className="h-10 w-full rounded-full">
                                            <Link href="/admin/services">Cancel</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </form>
                </Form>
            </div>
        </AppLayout>
    );
}
