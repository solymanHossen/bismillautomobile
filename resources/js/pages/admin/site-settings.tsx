import { Head, useForm } from '@inertiajs/react';
import { Globe, MapPin, Phone, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface FooterSettingsData {
    description: string;
    location: string;
    proprietors: string;
    workshopPhone: string;
    rentalPhone: string;
    whatsappNumber: string;
    specialties: string[];
    specialtiesText: string;
    copyright: string;
}

interface SiteSettingsPageProps {
    footerSettings: FooterSettingsData;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Footer & Site Settings', href: '/admin/site-settings' },
];

export default function AdminSiteSettings({ footerSettings }: SiteSettingsPageProps) {
    const form = useForm({
        description: footerSettings.description,
        location: footerSettings.location,
        proprietors: footerSettings.proprietors,
        workshop_phone: footerSettings.workshopPhone,
        rental_phone: footerSettings.rentalPhone,
        whatsapp_number: footerSettings.whatsappNumber,
        specialties_text: footerSettings.specialtiesText,
        copyright: footerSettings.copyright,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.patch('/admin/site-settings', {
            preserveScroll: true,
            onSuccess: () => toast.success('Footer & site settings saved.'),
            onError: () => toast.error('Please review the highlighted fields.'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Footer & Site Settings" />

            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Card className="border-border bg-card shadow-xs">
                        <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Globe className="text-primary h-5 w-5" />
                                    <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                        Footer &amp; Site Settings
                                    </CardTitle>
                                </div>
                                <CardDescription className="text-sm">
                                    Super Admin control for public footer content, contact numbers, specialties, and copyright.
                                </CardDescription>
                            </div>

                            <Button type="submit" disabled={form.processing} className="h-10 gap-2 rounded-full px-5 font-semibold">
                                <Save className="h-4 w-4" />
                                <span>{form.processing ? 'Saving...' : 'Save Changes'}</span>
                            </Button>
                        </CardHeader>

                        <Separator />

                        <CardContent className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
                            {/* Brand & Location */}
                            <div className="border-border/70 bg-muted/20 space-y-4 rounded-2xl border p-5">
                                <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                                    <MapPin className="text-primary h-4 w-4" />
                                    <span>Brand &amp; Location</span>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="footer-description">Footer Description</Label>
                                    <textarea
                                        id="footer-description"
                                        rows={3}
                                        required
                                        value={form.data.description}
                                        onChange={(e) => form.setData('description', e.target.value)}
                                        className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                                    />
                                    {form.errors.description && <p className="text-xs text-destructive">{form.errors.description}</p>}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="footer-location">Location</Label>
                                        <Input
                                            id="footer-location"
                                            required
                                            value={form.data.location}
                                            onChange={(e) => form.setData('location', e.target.value)}
                                        />
                                        {form.errors.location && <p className="text-xs text-destructive">{form.errors.location}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="footer-proprietors">Proprietors</Label>
                                        <Input
                                            id="footer-proprietors"
                                            value={form.data.proprietors}
                                            onChange={(e) => form.setData('proprietors', e.target.value)}
                                            placeholder="e.g. Md. Arif Billah & Md. Foysal Ahmed"
                                        />
                                        {form.errors.proprietors && <p className="text-xs text-destructive">{form.errors.proprietors}</p>}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="footer-copyright">Copyright Text</Label>
                                    <Input
                                        id="footer-copyright"
                                        required
                                        value={form.data.copyright}
                                        onChange={(e) => form.setData('copyright', e.target.value)}
                                    />
                                    {form.errors.copyright && <p className="text-xs text-destructive">{form.errors.copyright}</p>}
                                </div>
                            </div>

                            {/* Contacts & Specialties */}
                            <div className="border-border/70 bg-muted/20 space-y-4 rounded-2xl border p-5">
                                <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                                    <Phone className="text-primary h-4 w-4" />
                                    <span>Direct Desk Contacts &amp; Specialties</span>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="footer-workshop-phone">Workshop Phone</Label>
                                        <Input
                                            id="footer-workshop-phone"
                                            required
                                            value={form.data.workshop_phone}
                                            onChange={(e) => form.setData('workshop_phone', e.target.value)}
                                            className="font-mono"
                                        />
                                        {form.errors.workshop_phone && (
                                            <p className="text-xs text-destructive">{form.errors.workshop_phone}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="footer-rental-phone">Car Rental Phone</Label>
                                        <Input
                                            id="footer-rental-phone"
                                            required
                                            value={form.data.rental_phone}
                                            onChange={(e) => form.setData('rental_phone', e.target.value)}
                                            className="font-mono"
                                        />
                                        {form.errors.rental_phone && <p className="text-xs text-destructive">{form.errors.rental_phone}</p>}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="footer-whatsapp">WhatsApp Number</Label>
                                        <Input
                                            id="footer-whatsapp"
                                            required
                                            value={form.data.whatsapp_number}
                                            onChange={(e) => form.setData('whatsapp_number', e.target.value)}
                                            placeholder="8801723955460"
                                            className="font-mono"
                                        />
                                        {form.errors.whatsapp_number && (
                                            <p className="text-xs text-destructive">{form.errors.whatsapp_number}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="footer-specialties">Workshop Specialties (one per line)</Label>
                                    <textarea
                                        id="footer-specialties"
                                        rows={5}
                                        required
                                        value={form.data.specialties_text}
                                        onChange={(e) => form.setData('specialties_text', e.target.value)}
                                        className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                                    />
                                    {form.errors.specialties_text && (
                                        <p className="text-xs text-destructive">{form.errors.specialties_text}</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
