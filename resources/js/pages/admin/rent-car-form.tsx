import { RentCarCategoryManager, type RentCarCategoryItem } from '@/components/admin/rent-car-category-manager';
import { WebpImageUpload } from '@/components/admin/webp-image-upload';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, FolderCog, Loader2, Plus, Save } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

interface RentCarFormProps {
    car: RentalVehicle | null;
    categories?: RentCarCategoryItem[];
}

const FALLBACK_CATEGORIES: RentCarCategoryItem[] = [
    { id: 1, name: 'Private Car', slug: 'private-car', sortOrder: 1, carsCount: 0, carModels: [] },
    { id: 2, name: 'Noah Microbus', slug: 'noah-microbus', sortOrder: 2, carsCount: 0, carModels: [] },
    { id: 3, name: 'HiAce Van', slug: 'hiace-van', sortOrder: 3, carsCount: 0, carModels: [] },
    { id: 4, name: 'SUV', slug: 'suv', sortOrder: 4, carsCount: 0, carModels: [] },
];

const carSchema = z.object({
    models: z.string().min(2, 'Vehicle model name is required').max(120),
    slug: z.string().min(2, 'Slug is required').max(120),
    category: z.string().min(2, 'Category is required').max(60),
    seatGroup: z.enum(['4', '7-8', '11-14']),
    bengali: z.string().max(150).optional(),
    passengers: z.string().min(2, 'Passenger capacity is required').max(100),
    luggage: z.string().min(2, 'Luggage info is required').max(100),
    acLabel: z.string().max(60).optional(),
    image: z.string().max(500).optional(),
    description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
    suitable: z.string().max(255).optional(),
    driverName: z.string().max(120).optional(),
    driverPhone: z.string().max(40).optional(),
    fitnessExpiry: z.string().max(20).optional(),
    taxTokenExpiry: z.string().max(20).optional(),
    insuranceExpiry: z.string().max(20).optional(),
    homeSlot: z.enum(['auto', '1', '2', '3']),
    isActive: z.boolean(),
});

type CarFormValues = z.infer<typeof carSchema>;

function toSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

export default function AdminRentCarForm({ car, categories }: RentCarFormProps) {
    const isEditing = Boolean(car?.id);
    const activeCategories = categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Rent Cars', href: '/admin/rent-cars' },
        { title: isEditing ? `Edit ${car?.models}` : 'Add Rent Car', href: '#' },
    ];

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);

    const form = useForm<CarFormValues>({
        resolver: zodResolver(carSchema),
        defaultValues: {
            models: car?.models ?? '',
            slug: car?.slug ?? '',
            category: car?.category ?? activeCategories[0]?.name ?? 'Private Car',
            seatGroup: car?.seatGroup ?? '4',
            bengali: car?.bengali ?? '',
            passengers: car?.passengers ?? '4 Passengers + Chauffeur',
            luggage: car?.luggage ?? '3 Luggage Suitcases',
            acLabel: car?.acLabel ?? '',
            image: car?.image ?? '/images/stock/photo-1549399542-7e3f8b79c341.webp',
            description: car?.desc ?? '',
            suitable: car?.suitable ?? '',
            driverName: car?.driverName ?? '',
            driverPhone: car?.driverPhone ?? '',
            fitnessExpiry: car?.fitnessExpiry ?? '',
            taxTokenExpiry: car?.taxTokenExpiry ?? '',
            insuranceExpiry: car?.insuranceExpiry ?? '',
            homeSlot: car?.homeSlot ? (String(car.homeSlot) as '1' | '2' | '3') : 'auto',
            isActive: car?.isActive ?? true,
        },
    });

    const watchedCategory = form.watch('category');
    const watchedSlug = toSlug(form.watch('slug') || form.watch('models') || 'new-car');

    const categorySelectOptions = useMemo(() => {
        const names = activeCategories.map((item) => item.name);
        if (watchedCategory && !names.includes(watchedCategory)) {
            return [watchedCategory, ...names];
        }
        return names;
    }, [activeCategories, watchedCategory]);

    const onSubmit = (values: CarFormValues) => {
        setSubmitting(true);

        const payload: Record<string, unknown> = {
            models: values.models,
            slug: toSlug(values.slug || values.models),
            category: values.category,
            seat_group: values.seatGroup,
            bengali: values.bengali || null,
            passengers: values.passengers,
            luggage: values.luggage,
            ac_label: values.acLabel?.trim() || '',
            image: values.image || null,
            description: values.description,
            suitable: values.suitable || null,
            driver_name: values.driverName || null,
            driver_phone: values.driverPhone || null,
            fitness_expiry: values.fitnessExpiry || null,
            tax_token_expiry: values.taxTokenExpiry || null,
            insurance_expiry: values.insuranceExpiry || null,
            home_slot: values.homeSlot === 'auto' ? '' : Number(values.homeSlot),
            is_active: values.isActive ? 1 : 0,
        };

        if (imageFile) {
            payload.image_file = imageFile;
        }

        const handleErrors = (errors: Record<string, string>) => {
            const first = Object.values(errors)[0];
            if (first) toast.error(String(first));
        };

        if (isEditing && car?.id) {
            payload._method = 'PUT';
            router.post(`/admin/rent-cars/${car.id}`, payload as never, {
                forceFormData: true,
                onError: handleErrors,
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/admin/rent-cars', payload as never, {
                forceFormData: true,
                onError: handleErrors,
                onFinish: () => setSubmitting(false),
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${isEditing ? `Edit ${car?.models}` : 'Add Rent Car'} — Management`} />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex items-center gap-2.5">
                            <DashboardPageTitle>{isEditing ? `Edit ${car?.models}` : 'Add Rent Car'}</DashboardPageTitle>
                        </div>
                        <DashboardPageDescription>Keep vehicle details, rates, photos and availability up to date.</DashboardPageDescription>
                    </div>
                    <Button size="comfortable" variant="outline" asChild className="gap-2 self-start sm:self-auto">
                        <Link href="/admin/rent-cars">
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Fleet</span>
                        </Link>
                    </Button>
                </DashboardPageHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="gap-2 space-y-0 p-6">
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Vehicle Details</CardTitle>
                                    <CardDescription className="text-sm leading-7">
                                        Displayed on the `/rent-car` fleet page and booking modal.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-5 p-6">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="models"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Vehicle Model(s)</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            density="comfortable"
                                                            placeholder="e.g. Toyota Premio / Allion"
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
                                                    <FormLabel className="text-sm leading-6 font-semibold">Slug</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            density="comfortable"
                                                            className="font-mono"
                                                            placeholder="e.g. toyota-premio"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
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
                                                            aria-label="Manage categories"
                                                            title="Create or delete categories"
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

                                        <FormField
                                            control={form.control}
                                            name="seatGroup"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Seat Capacity Group</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger density="comfortable">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                            <SelectItem value="4">4–6 Passengers</SelectItem>
                                                            <SelectItem value="7-8">7–8 Passengers</SelectItem>
                                                            <SelectItem value="11-14">11–14 Passengers</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <FormField
                                        control={form.control}
                                        name="bengali"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm leading-6 font-semibold">Bengali Subtitle (Optional)</FormLabel>
                                                <FormControl>
                                                    <Input density="comfortable" placeholder="e.g. প্রাইভেট কার (প্রিমিও, এলিয়ন)" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid gap-5 sm:grid-cols-3">
                                        <FormField
                                            control={form.control}
                                            name="passengers"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Passengers Label</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" placeholder="4 Seats" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="luggage"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">Luggage Label</FormLabel>
                                                    <FormControl>
                                                        <Input density="comfortable" placeholder="3 Bags" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="acLabel"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm leading-6 font-semibold">AC Badge (Optional)</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            density="comfortable"
                                                            placeholder={
                                                                form.watch('category') === 'Private Car' ? 'Ice-Cold AC' : 'Dual AC'
                                                            }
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
                                        name="description"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm leading-6 font-semibold">Vehicle Description</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        density="comfortable"
                                                        rows={4}
                                                        className="border-input ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full border focus-visible:ring-2 focus-visible:outline-none"
                                                        placeholder="Describe comfort, AC, and ideal trip use cases..."
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <Separator />

                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-foreground text-sm font-bold">Driver &amp; Document Compliance</h3>
                                            <p className="text-muted-foreground text-sm">
                                                Assign default driver and track Fitness, Tax Token &amp; Insurance expiry dates.
                                            </p>
                                        </div>

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name="driverName"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm leading-6 font-semibold">Driver Name (Optional)</FormLabel>
                                                        <FormControl>
                                                            <Input density="comfortable" placeholder="e.g. Md. Rafiq" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="driverPhone"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm leading-6 font-semibold">Driver Phone (Optional)</FormLabel>
                                                        <FormControl>
                                                            <Input density="comfortable" placeholder="017XXXXXXXX" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>

                                        <div className="grid gap-5 sm:grid-cols-3">
                                            <FormField
                                                control={form.control}
                                                name="fitnessExpiry"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm leading-6 font-semibold">Fitness Expiry</FormLabel>
                                                        <FormControl>
                                                            <DatePicker
                                                                density="comfortable"
                                                                value={field.value ?? ''}
                                                                onChange={field.onChange}
                                                                placeholder="Select date"
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="taxTokenExpiry"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm leading-6 font-semibold">Tax Token Expiry</FormLabel>
                                                        <FormControl>
                                                            <DatePicker
                                                                density="comfortable"
                                                                value={field.value ?? ''}
                                                                onChange={field.onChange}
                                                                placeholder="Select date"
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <FormField
                                                control={form.control}
                                                name="insuranceExpiry"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm leading-6 font-semibold">Insurance Expiry</FormLabel>
                                                        <FormControl>
                                                            <DatePicker
                                                                density="comfortable"
                                                                value={field.value ?? ''}
                                                                onChange={field.onChange}
                                                                placeholder="Select date"
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="gap-2 space-y-0 p-6">
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Vehicle Photo (WebP)</CardTitle>
                                    <CardDescription className="text-sm leading-7">
                                        Auto-converted to <span className="font-mono font-semibold">.webp</span> before upload.
                                    </CardDescription>
                                </CardHeader>
                                <Separator />
                                <CardContent className="p-6">
                                    <WebpImageUpload
                                        label="Car Showcase Image"
                                        currentUrl={form.watch('image')}
                                        onFileConverted={setImageFile}
                                        onUrlChange={(url) => form.setValue('image', url)}
                                        maxWidth={1400}
                                        maxHeight={1000}
                                        aspectClassName="h-44"
                                        folderHint={`rent-cars/${watchedSlug}`}
                                    />
                                </CardContent>
                            </Card>

                            <Card variant="panel" className="bg-card">
                                <CardHeader className="gap-2 space-y-0 p-6">
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Publish Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-6 pt-0">
                                    <FormField
                                        control={form.control}
                                        name="homeSlot"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-sm leading-6 font-semibold">Homepage 3-Card Slot</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger density="comfortable">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                        <SelectItem value="auto">Auto (Latest Added)</SelectItem>
                                                        <SelectItem value="1">Pin to Home Card #1</SelectItem>
                                                        <SelectItem value="2">Pin to Home Card #2</SelectItem>
                                                        <SelectItem value="3">Pin to Home Card #3</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <p className="text-muted-foreground text-xs leading-5">
                                                    Leave on Auto to feature the latest added cars, or pin this vehicle to slot #1, #2, or #3.
                                                </p>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="isActive"
                                        render={({ field }) => (
                                            <FormItem className="border-border flex flex-row items-center gap-3 space-y-0 rounded-xl border p-3.5">
                                                <FormControl>
                                                    <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                                                </FormControl>
                                                <FormLabel className="cursor-pointer text-sm leading-6 font-semibold">
                                                    Active &amp; visible on website
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex flex-col gap-2.5 pt-2">
                                        <Button size="comfortable" type="submit" disabled={submitting} className="w-full gap-2">
                                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            <span>{submitting ? 'Saving...' : isEditing ? 'Save Vehicle Changes' : 'Add Vehicle'}</span>
                                        </Button>
                                        <Button size="comfortable" type="button" variant="outline" asChild className="w-full">
                                            <Link href="/admin/rent-cars">Cancel</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </form>
                </Form>
            </DashboardPage>

            <RentCarCategoryManager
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
