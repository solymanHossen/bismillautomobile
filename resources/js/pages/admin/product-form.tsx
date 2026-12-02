import { WebpImageUpload } from '@/components/admin/webp-image-upload';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { type AutoProduct } from '@/data/products';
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

interface ProductFormProps {
    product: AutoProduct | null;
}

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

export default function AdminProductForm({ product }: ProductFormProps) {
    const isEditing = Boolean(product?.id);
    const galleryInputId = useId();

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

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema) as never,
        defaultValues: {
            name: product?.name ?? '',
            slug: product?.slug ?? '',
            itemType: product?.itemType ?? 'part',
            condition: product?.condition ?? 'new',
            category: product?.category ?? 'Lubricants & Fluids',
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
            image: product?.image ?? 'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=900&q=80',
            specsText: (product?.specs ?? []).map((s) => `${s.label}: ${s.value}`).join('\n'),
            highlightsText: (product?.highlights ?? []).join('\n'),
            isActive: product?.isActive ?? true,
        },
    });

    const watchedSlug = toSlug(form.watch('slug') || form.watch('name') || 'new-product');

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

            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                {isEditing ? `Edit ${product?.name}` : 'Add Product or Car'}
                            </h1>
                            <Badge variant="default">WebP Auto-Pipeline</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Images auto-convert to WebP and save under{' '}
                            <span className="font-mono text-xs font-semibold">storage/products/{watchedSlug}/</span>.
                        </p>
                    </div>
                    <Button variant="outline" asChild className="h-10 gap-2 self-start rounded-full px-5 sm:self-auto">
                        <Link href="/admin/products">
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Products</span>
                        </Link>
                    </Button>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6">
                                    <CardTitle className="text-xl font-bold">Product / Vehicle Details</CardTitle>
                                    <CardDescription>Sell car parts, accessories, or new &amp; used vehicles.</CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-5 p-6">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Name</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            className="h-10"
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
                                                    <FormLabel>URL Slug</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10 font-mono" {...field} />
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
                                                    <FormLabel>Type</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-10">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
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
                                                    <FormLabel>Condition</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-10">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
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
                                                    <FormLabel>SKU / Code</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10 font-mono" placeholder="BA-PRT-001" {...field} />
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
                                                    <FormLabel>Cost Price (৳)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" min={0} className="h-10 font-mono" {...field} />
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
                                                    <FormLabel>Selling Price (৳)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" min={0} className="h-10 font-mono" {...field} />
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
                                                    <FormLabel>Stock Qty</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" min={0} className="h-10 font-mono" {...field} />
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
                                                    <FormLabel>Stock Status</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-10">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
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
                                                    <FormLabel>Brand / Make</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" placeholder="Toyota / Denso / KYB" {...field} />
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
                                                    <FormLabel>Category</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" placeholder="Braking System / Sedan" {...field} />
                                                    </FormControl>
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
                                                    <FormLabel>Warranty / Authenticity</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" {...field} />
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
                                                    <FormLabel>Compatibility / Model Fit</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" {...field} />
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
                                                <FormLabel>Short Summary</FormLabel>
                                                <FormControl>
                                                    <Input className="h-10" {...field} />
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
                                                <FormLabel>Full Description</FormLabel>
                                                <FormControl>
                                                    <textarea
                                                        rows={4}
                                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:outline-none"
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
                                                    <FormLabel>Specs (Label: Value per line)</FormLabel>
                                                    <FormControl>
                                                        <textarea
                                                            rows={4}
                                                            placeholder="Origin: Made in Japan&#10;Grade: OEM Genuine"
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
                                            name="highlightsText"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Highlights (One per line)</FormLabel>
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
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6">
                                    <CardTitle className="text-xl font-bold">Product Media (WebP)</CardTitle>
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
                                            <Badge variant="outline" className="font-mono text-[11px]">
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

                                        <Button type="button" variant="outline" asChild className="h-10 w-full gap-2 rounded-xl border-dashed">
                                            <label htmlFor={galleryInputId} className="cursor-pointer">
                                                {convertingGallery ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                                                <span>{convertingGallery ? 'Converting...' : 'Add Gallery Photos (WebP)'}</span>
                                            </label>
                                        </Button>

                                        {(existingGallery.length > 0 || newGalleryFiles.length > 0) && (
                                            <div className="grid grid-cols-2 gap-2.5 pt-1">
                                                {existingGallery.map((url, idx) => (
                                                    <div key={`${url}-${idx}`} className="relative overflow-hidden rounded-xl border border-border">
                                                        <img src={url} alt="Gallery" className="h-20 w-full object-cover" />
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="destructive"
                                                            onClick={() => setExistingGallery((prev) => prev.filter((_, i) => i !== idx))}
                                                            className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                ))}
                                                {newGalleryFiles.map((item, idx) => (
                                                    <div key={item.preview} className="relative overflow-hidden rounded-xl border border-primary/40">
                                                        <img src={item.preview} alt="New gallery" className="h-20 w-full object-cover" />
                                                        <Badge className="bg-primary text-primary-foreground absolute bottom-1 left-1 gap-1 px-1.5 py-0 text-[10px]">
                                                            <Sparkles className="h-2.5 w-2.5" />
                                                            {formatFileSize(item.file.size)}
                                                        </Badge>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="destructive"
                                                            onClick={() => setNewGalleryFiles((prev) => prev.filter((_, i) => i !== idx))}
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
                                                    Active &amp; visible in store
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex flex-col gap-2.5 pt-2">
                                        <Button type="submit" disabled={submitting} className="h-11 w-full gap-2 rounded-full text-sm font-semibold">
                                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            <span>{submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}</span>
                                        </Button>
                                        <Button type="button" variant="outline" asChild className="h-10 w-full rounded-full">
                                            <Link href="/admin/products">Cancel</Link>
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
