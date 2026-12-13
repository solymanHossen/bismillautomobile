import { ProductCategoryManager, type ProductCategoryItem } from '@/components/admin/product-category-manager';
import { WebpImageUpload } from '@/components/admin/webp-image-upload';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { type AutoProduct } from '@/data/products';
import AppLayout from '@/layouts/app-layout';
import { convertImageToWebP, formatFileSize } from '@/lib/webp-converter';
import { type BreadcrumbItem } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, FolderCog, ImagePlus, Loader2, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

interface ProductFormProps {
    product: AutoProduct | null;
    categories?: ProductCategoryItem[];
}

const FALLBACK_PRODUCT_CATEGORIES: ProductCategoryItem[] = [
    { id: 1, name: 'Lubricants & Fluids', slug: 'lubricants-fluids', sortOrder: 1, itemsCount: 0, itemNames: [] },
    { id: 2, name: 'Braking System', slug: 'braking-system', sortOrder: 2, itemsCount: 0, itemNames: [] },
    { id: 3, name: 'Ignition & Engine', slug: 'ignition-engine', sortOrder: 3, itemsCount: 0, itemNames: [] },
    { id: 4, name: 'Suspension & Steering', slug: 'suspension-steering', sortOrder: 4, itemsCount: 0, itemNames: [] },
    { id: 5, name: 'Filtration System', slug: 'filtration-system', sortOrder: 5, itemsCount: 0, itemNames: [] },
    { id: 6, name: 'Electrical & Battery', slug: 'electrical-battery', sortOrder: 6, itemsCount: 0, itemNames: [] },
    { id: 7, name: 'Transmission & Gearbox', slug: 'transmission-gearbox', sortOrder: 7, itemsCount: 0, itemNames: [] },
    { id: 8, name: 'Reconditioned Sedan', slug: 'reconditioned-sedan', sortOrder: 8, itemsCount: 0, itemNames: [] },
    { id: 9, name: 'SUV & Crossover', slug: 'suv-crossover', sortOrder: 9, itemsCount: 0, itemNames: [] },
];

const productSchema = z.object({
    name: z.string().min(2, 'Product name is required').max(160),
    slug: z.string().min(2, 'Slug is required').max(180),
    itemType: z.enum(['part', 'car']),
    condition: z.enum(['new', 'reconditioned', 'used']),
    category: z.string().min(2, 'Category is required').max(100),
    brand: z.string().min(1, 'Brand is required').max(100),
    sku: z.string().min(2, 'SKU is required').max(60),
    price: z.coerce.number().min(0, 'Price must be 0 or higher'),
    costPrice: z.coerce.number().min(0, 'Cost price must be 0 or higher'),
    stockQty: z.coerce.number().min(0),
    stockStatus: z.enum(['In Stock', 'Limited Stock', 'Out of Stock']),
    warranty: z.string().min(2, 'Warranty is required').max(120),
    compatibility: z.string().min(2, 'Compatibility is required').max(255),
    shortDesc: z.string().min(5, 'Short description is required').max(500),
    description: z.string().min(10, 'Description is required').max(3000),
    image: z.string().max(500).optional(),
    specsText: z.string().optional(),
    highlightsText: z.string().optional(),
    isActive: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

function toSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export default function AdminProductForm({ product, categories }: ProductFormProps) {
    const isEditing = Boolean(product?.id);
    const galleryInputId = useId();
    const activeCategories = categories && categories.length > 0 ? categories : FALLBACK_PRODUCT_CATEGORIES;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Products & Orders', href: '/admin/products' },
        { title: isEditing ? `Edit ${product?.name}` : 'Add Product', href: '#' },
    ];

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [existingGallery, setExistingGallery] = useState<string[]>(product?.gallery ?? []);
    const [newGalleryFiles, setNewGalleryFiles] = useState<{ file: File; preview: string }[]>([]);
    const [convertingGallery, setConvertingGallery] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema) as never,
        defaultValues: {
            name: product?.name ?? '',
            slug: product?.slug ?? '',
            itemType: product?.itemType ?? 'part',
            condition: product?.condition ?? 'new',
            category: product?.category ?? activeCategories[0]?.name ?? 'Lubricants & Fluids',
            brand: product?.brand ?? 'Toyota Genuine',
            sku: product?.sku ?? '',
            price: product?.priceNumeric ?? 0,
            costPrice: product?.costPriceNumeric ?? 0,
            stockQty: product?.stockQty ?? 10,
            stockStatus: product?.stockStatus ?? 'In Stock',
            warranty: product?.warranty ?? 'Genuine Authenticity',
            compatibility: product?.compatibility ?? 'All Japanese Sedans & SUVs',
            shortDesc: product?.shortDesc ?? '',
            description: product?.description ?? '',
            image: product?.image ?? '/images/stock/photo-1635784063388-1ff609731d7d.webp',
            specsText: (product?.specs ?? []).map((s) => `${s.label}: ${s.value}`).join('\n'),
            highlightsText: (product?.highlights ?? []).join('\n'),
            isActive: product?.isActive ?? true,
        },
    });

    const watchedCategory = form.watch('category');
    const watchedSlug = toSlug(form.watch('slug') || form.watch('name') || 'new-product');

    const categorySelectOptions = useMemo(() => {
        const names = activeCategories.map((item) => item.name);
        if (watchedCategory && !names.includes(watchedCategory)) {
            return [watchedCategory, ...names];
        }
        return names;
    }, [activeCategories, watchedCategory]);

    const handleGalleryUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return;
        setConvertingGallery(true);
        try {
            const converted: { file: File; preview: string }[] = [];
            for (const file of Array.from(files)) {
                if (!file.type.startsWith('image/')) continue;
                const webp = await convertImageToWebP(file, { maxWidth: 1400, maxHeight: 1200, quality: 0.86 });
                converted.push({ file: webp, preview: URL.createObjectURL(webp) });
            }
            if (converted.length > 0) {
                setNewGalleryFiles((prev) => [...prev, ...converted]);
                toast.success(`Converted ${converted.length} gallery image(s) to WebP.`);
            }
        } catch {
            toast.error('Failed to convert image to WebP.');
        } finally {
            setConvertingGallery(false);
        }
    };

    const onSubmit = (values: ProductFormValues) => {
        setSubmitting(true);

        const specs = (values.specsText ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
                const [label, ...rest] = line.split(':');
                return { label: label?.trim() || 'Spec', value: rest.join(':').trim() || 'Standard' };
            });

        const highlights = (values.highlightsText ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

        const payload: Record<string, unknown> = {
            name: values.name,
            slug: toSlug(values.slug || values.name),
            item_type: values.itemType,
            condition: values.condition,
            category: values.category,
            brand: values.brand,
            sku: values.sku,
            price: values.price,
            cost_price: values.costPrice,
            stock_qty: values.stockQty,
            stock_status: values.stockStatus,
            warranty: values.warranty,
            compatibility: values.compatibility,
            short_desc: values.shortDesc,
            description: values.description,
            image: values.image || null,
            gallery: existingGallery,
            specs,
            highlights,
            is_active: values.isActive ? 1 : 0,
        };

        if (imageFile) payload.image_file = imageFile;
        if (newGalleryFiles.length > 0) payload.gallery_files = newGalleryFiles.map((g) => g.file);

        const handleErrors = (errors: Record<string, string>) => {
            const first = Object.values(errors)[0];
            if (first) toast.error(String(first));
        };

        if (isEditing && product?.id) {
            payload._method = 'PUT';
            router.post(`/admin/products/${product.id}`, payload as never, {
                forceFormData: true,
                onError: handleErrors,
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/admin/products', payload as never, {
                forceFormData: true,
                onError: handleErrors,
                onFinish: () => setSubmitting(false),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${isEditing ? `Edit ${product?.name}` : 'Add Product'} — Products & Orders`} />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex items-center gap-2.5">
                            <DashboardPageTitle>{isEditing ? `Edit ${product?.name}` : 'Add Product or Car'}</DashboardPageTitle>
                        </div>
                        <DashboardPageDescription>Manage product details, pricing, stock and the images customers see.</DashboardPageDescription>
                    </div>
                    <Button size="comfortable" variant="outline" asChild className="gap-2 self-start sm:self-auto">
                        <Link href="/admin/products">
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Products</span>
                        </Link>
                    </Button>
                </DashboardPageHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="gap-2 space-y-0 p-6">
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Product / Vehicle Details</CardTitle>
                                    <CardDescription className="text-sm leading-7">
                                        Sell car parts, accessories, or new &amp; used vehicles.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-5 p-6">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Name</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            density="comfortable"
                                                            placeholder="e.g. Toyota Premio F-EX 2018 or Brake Pads"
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
                                                    <FormLabel className="text-sm leading-6 font-semibold">URL Slug</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" className="font-mono" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-3">
                                        <FormField
                                            control={form.control}
                                            name="itemType"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Type</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger density="comfortable">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                            <SelectItem value="part">Car Part / Accessory</SelectItem>
                                                            <SelectItem value="car">Car (For Sale)</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="condition"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Condition</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger density="comfortable">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                            <SelectItem value="new">Brand New</SelectItem>
                                                            <SelectItem value="reconditioned">Reconditioned</SelectItem>
                                                            <SelectItem value="used">Used / Pre-Owned</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="sku"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">SKU / Code</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" className="font-mono" placeholder="BA-PRT-001" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-5">
                                        <FormField
                                            control={form.control}
                                            name="costPrice"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Cost Price (৳)</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" type="number" min={0} className="font-mono" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="price"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Selling Price (৳)</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" type="number" min={0} className="font-mono" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="stockQty"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Stock Qty</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" type="number" min={0} className="font-mono" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="stockStatus"
                                            render={({ field }) => (
                                                <FormItem className="sm:col-span-2">
                                                    <FormLabel className="text-sm leading-6 font-semibold">Stock Status</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger density="comfortable">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                            <SelectItem value="In Stock">In Stock</SelectItem>
                                                            <SelectItem value="Limited Stock">Limited Stock</SelectItem>
                                                            <SelectItem value="Out of Stock">Out of Stock</SelectItem>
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
                                            name="brand"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Brand / Make</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" placeholder="Toyota / Denso / KYB" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="category"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <FormLabel className="text-sm leading-6 font-semibold">Category</FormLabel>
                                                        <button
                                                            type="button"
                                                            onClick={() => setCategoryManagerOpen(true)}
                                                            className="text-primary hover:bg-primary/10 focus-visible:ring-ring inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold transition-colors outline-none focus-visible:ring-2"
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />
                                                            <span>New / Manage</span>
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Select onValueChange={field.onChange} value={field.value}>
                                                            <FormControl>
                                                                <SelectTrigger density="comfortable" className="flex-1">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                                {categorySelectOptions.map((catName) => (
                                                                    <SelectItem key={catName} value={catName}>
                                                                        {catName}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            aria-label="Manage product categories"
                                                            title="Create or delete product categories"
                                                            onClick={() => setCategoryManagerOpen(true)}
                                                            className="bg-card h-12 w-12 shrink-0 rounded-xl p-0 shadow-none"
                                                        >
                                                            <FolderCog className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="warranty"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Warranty / Authenticity</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="compatibility"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Compatibility / Model Fit</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="shortDesc"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm leading-6 font-semibold">Short Summary</FormLabel>
                                                <FormControl>
                                                    <Input density="comfortable" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="description"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm leading-6 font-semibold">Full Description</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        density="comfortable"
                                                        rows={4}
                                                        className="border-input ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full border focus-visible:ring-2 focus-visible:outline-none"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="specsText"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Specs (Label: Value per line)</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            density="comfortable"
                                                            rows={4}
                                                            placeholder="Origin: Made in Japan&#10;Grade: OEM Genuine"
                                                            className="border-input ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full border focus-visible:ring-2 focus-visible:outline-none"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="highlightsText"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Highlights (One per line)</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            density="comfortable"
                                                            rows={4}
                                                            className="border-input ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full border focus-visible:ring-2 focus-visible:outline-none"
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

                        <div className="space-y-6">
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="gap-2 space-y-0 p-6">
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Product Media (WebP)</CardTitle>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-6 p-6">
                                    <WebpImageUpload
                                        label="Main Photo"
                                        currentUrl={form.watch('image')}
                                        onFileConverted={setImageFile}
                                        onUrlChange={(url) => form.setValue('image', url)}
                                        maxWidth={1400}
                                        maxHeight={1200}
                                        aspectClassName="h-40"
                                        folderHint={`products/${watchedSlug}/main`}
                                    />

                                    <Separator />

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <label htmlFor={galleryInputId} className="text-sm font-semibold">
                                                Gallery Photos
                                            </label>
                                            <Badge
                                                variant="outline"
                                                className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                                            >
                                                products/{watchedSlug}/gallery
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

                                        <Button size="comfortable" type="button" variant="outline" asChild className="w-full gap-2 border-dashed">
                                            <label htmlFor={galleryInputId} className="cursor-pointer">
                                                {convertingGallery ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                                                <span>{convertingGallery ? 'Converting...' : 'Add Gallery Photos (WebP)'}</span>
                                            </label>
                                        </Button>

                                        {(existingGallery.length > 0 || newGalleryFiles.length > 0) && (
                                            <div className="grid grid-cols-2 gap-2.5 pt-1">
                                                {existingGallery.map((url, idx) => (
                                                    <div key={`${url}-${idx}`} className="border-border relative overflow-hidden rounded-xl border">
                                                        <img src={url} alt="Gallery" className="h-20 w-full object-cover" />
                                                        <Button
                                                            aria-label="Delete item"
                                                            type="button"
                                                            size="icon-lg"
                                                            variant="destructive"
                                                            onClick={() => setExistingGallery((prev) => prev.filter((_, i) => i !== idx))}
                                                            className="absolute top-1.5 right-1.5"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                ))}
                                                {newGalleryFiles.map((item, idx) => (
                                                    <div key={item.preview} className="border-primary/40 relative overflow-hidden rounded-xl border">
                                                        <img src={item.preview} alt="New gallery" className="h-20 w-full object-cover" />
                                                        <Badge
                                                            variant="soft"
                                                            className="absolute bottom-1 left-1 max-w-full gap-1 rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                        >
                                                            <Sparkles className="h-2.5 w-2.5" />
                                                            {formatFileSize(item.file.size)}
                                                        </Badge>
                                                        <Button
                                                            aria-label="Delete item"
                                                            type="button"
                                                            size="icon-lg"
                                                            variant="destructive"
                                                            onClick={() => setNewGalleryFiles((prev) => prev.filter((_, i) => i !== idx))}
                                                            className="absolute top-1.5 right-1.5"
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

                            <Card variant="panel" className="bg-card">
                                <CardHeader className="gap-2 space-y-0 p-6">
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Publish Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-6 pt-0">
                                    <FormField
                                        control={form.control}
                                        name="isActive"
                                        render={({ field }) => (
                                            <FormItem className="border-border flex flex-row items-center gap-3 space-y-0 rounded-xl border p-3.5">
                                                <FormControl>
                                                    <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                                                </FormControl>
                                                <FormLabel className="cursor-pointer text-sm leading-6 font-semibold">
                                                    Active &amp; visible in store
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex flex-col gap-2.5 pt-2">
                                        <Button size="comfortable" type="submit" disabled={submitting} className="w-full gap-2">
                                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            <span>{submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}</span>
                                        </Button>
                                        <Button size="comfortable" type="button" variant="outline" asChild className="w-full">
                                            <Link href="/admin/products">Cancel</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </form>
                </Form>
            </DashboardPage>

            <ProductCategoryManager
                open={categoryManagerOpen}
                onOpenChange={setCategoryManagerOpen}
                categories={activeCategories}
                selectedCategory={watchedCategory}
                onSelectCategory={(nextCategory) =>
                    form.setValue('category', nextCategory, {
                        shouldValidate: true,
                        shouldDirty: true,
                    })
                }
            />
        </AppLayout>
    );
}
