import { WebpImageUpload } from '@/components/admin/webp-image-upload';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type RentalVehicle } from '@/pages/rent-car/index';
import { type BreadcrumbItem } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

interface RentCarFormProps {
    car: RentalVehicle | null;
}

const carSchema = z.object({
    models: z.string().min(2, 'Vehicle model name is required').max(120),
    slug: z.string().min(2, 'Slug is required').max(120),
    category: z.enum(['Private Car', 'Noah Microbus', 'HiAce Van', 'SUV']),
    seatGroup: z.enum(['4', '7-8', '11-14']),
    bengali: z.string().max(150).optional(),
    passengers: z.string().min(2, 'Passenger capacity is required').max(100),
    luggage: z.string().min(2, 'Luggage info is required').max(100),
    image: z.string().max(500).optional(),
    description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
    suitable: z.string().max(255).optional(),
    driverName: z.string().max(120).optional(),
    driverPhone: z.string().max(40).optional(),
    fitnessExpiry: z.string().max(20).optional(),
    taxTokenExpiry: z.string().max(20).optional(),
    insuranceExpiry: z.string().max(20).optional(),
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

export default function AdminRentCarForm({ car }: RentCarFormProps) {
    const isEditing = Boolean(car?.id);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Rent Cars', href: '/admin/rent-cars' },
        { title: isEditing ? `Edit ${car?.models}` : 'Add Rent Car', href: '#' },
    ];

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<CarFormValues>({
        resolver: zodResolver(carSchema),
        defaultValues: {
            models: car?.models ?? '',
            slug: car?.slug ?? '',
            category: car?.category ?? 'Private Car',
            seatGroup: car?.seatGroup ?? '4',
            bengali: car?.bengali ?? '',
            passengers: car?.passengers ?? '4 Passengers + Chauffeur',
            luggage: car?.luggage ?? '3 Luggage Suitcases',
            image:
                car?.image ??
                'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
            description: car?.desc ?? '',
            suitable: car?.suitable ?? '',
            driverName: car?.driverName ?? '',
            driverPhone: car?.driverPhone ?? '',
            fitnessExpiry: car?.fitnessExpiry ?? '',
            taxTokenExpiry: car?.taxTokenExpiry ?? '',
            insuranceExpiry: car?.insuranceExpiry ?? '',
            isActive: car?.isActive ?? true,
        },
    });

    const watchedSlug = toSlug(form.watch('slug') || form.watch('models') || 'new-car');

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
            image: values.image || null,
            description: values.description,
            suitable: values.suitable || null,
            driver_name: values.driverName || null,
            driver_phone: values.driverPhone || null,
            fitness_expiry: values.fitnessExpiry || null,
            tax_token_expiry: values.taxTokenExpiry || null,
            insurance_expiry: values.insuranceExpiry || null,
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

            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                {isEditing ? `Edit ${car?.models}` : 'Add Rent Car'}
                            </h1>
                            <Badge variant="default">WebP Auto-Pipeline</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground sm:text-base">
                            Uploaded photos auto-convert to WebP and save under{' '}
                            <span className="font-mono text-xs font-semibold">storage/rent-cars/{watchedSlug}/</span>.
                        </p>
                    </div>
                    <Button variant="outline" asChild className="h-10 gap-2 self-start rounded-full px-5 sm:self-auto">
                        <Link href="/admin/rent-cars">
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to Fleet</span>
                        </Link>
                    </Button>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-6 lg:col-span-2">
                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6">
                                    <CardTitle className="text-xl font-bold">Vehicle Details</CardTitle>
                                    <CardDescription className="text-sm">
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
                                                    <FormLabel>Vehicle Model(s)</FormLabel>
                                                    <FormControl>
                                                        <Input
                                                            className="h-10"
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
                                                    <FormLabel>Slug</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10 font-mono" placeholder="e.g. toyota-premio" {...field} />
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
                                                    <FormLabel>Category</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-10">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="Private Car">Private Car</SelectItem>
                                                            <SelectItem value="Noah Microbus">Noah Microbus</SelectItem>
                                                            <SelectItem value="HiAce Van">HiAce Van</SelectItem>
                                                            <SelectItem value="SUV">SUV</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="seatGroup"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Seat Capacity Group</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-10">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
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
                                                <FormLabel>Bengali Subtitle (Optional)</FormLabel>
                                                <FormControl>
                                                    <Input className="h-10" placeholder="e.g. প্রাইভেট কার (প্রিমিও, এলিয়ন)" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="passengers"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Passengers Label</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" placeholder="4 Passengers + Chauffeur" {...field} />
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
                                                    <FormLabel>Luggage Label</FormLabel>
                                                    <FormControl>
                                                        <Input className="h-10" placeholder="3 Luggage Suitcases" {...field} />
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
                                                <FormLabel>Vehicle Description</FormLabel>
                                                <FormControl>
                                                    <textarea
                                                        rows={4}
                                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2.5 text-sm focus-visible:ring-2 focus-visible:outline-none"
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
                                            <h3 className="text-sm font-bold text-foreground">Driver &amp; Document Compliance</h3>
                                            <p className="text-xs text-muted-foreground">
                                                Assign default driver and track Fitness, Tax Token &amp; Insurance expiry dates.
                                            </p>
                                        </div>

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <FormField
                                                control={form.control}
                                                name="driverName"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Driver Name (Optional)</FormLabel>
                                                        <FormControl>
                                                            <Input className="h-10" placeholder="e.g. Md. Rafiq" {...field} />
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
                                                        <FormLabel>Driver Phone (Optional)</FormLabel>
                                                        <FormControl>
                                                            <Input className="h-10" placeholder="017XXXXXXXX" {...field} />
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
                                                        <FormLabel>Fitness Expiry</FormLabel>
                                                        <FormControl>
                                                            <DatePicker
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
                                                        <FormLabel>Tax Token Expiry</FormLabel>
                                                        <FormControl>
                                                            <DatePicker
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
                                                        <FormLabel>Insurance Expiry</FormLabel>
                                                        <FormControl>
                                                            <DatePicker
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
                            <Card className="border-border bg-card shadow-xs">
                                <CardHeader className="p-6">
                                    <CardTitle className="text-xl font-bold">Vehicle Photo (WebP)</CardTitle>
                                    <CardDescription className="text-sm">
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
                                                    Active &amp; visible on Rent Car page
                                                </FormLabel>
                                            </FormItem>
                                        )}
                                    />

                                    <div className="flex flex-col gap-2.5 pt-2">
                                        <Button type="submit" disabled={submitting} className="h-11 w-full gap-2 rounded-full text-sm font-semibold">
                                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            <span>{submitting ? 'Saving...' : isEditing ? 'Save Vehicle Changes' : 'Add Vehicle'}</span>
                                        </Button>
                                        <Button type="button" variant="outline" asChild className="h-10 w-full rounded-full">
                                            <Link href="/admin/rent-cars">Cancel</Link>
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
