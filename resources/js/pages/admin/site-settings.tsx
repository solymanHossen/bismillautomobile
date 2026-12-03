import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Globe, MailCheck, MapPin, Phone, Plus, Save, Share2, ShieldCheck, Trash2, Youtube } from 'lucide-react';
import { toast } from 'sonner';

type SocialLinkItem = {
    platform: 'facebook' | 'youtube' | 'instagram' | 'tiktok' | 'linkedin' | 'x' | 'whatsapp' | 'website';
    label: string;
    url: string;
};

const SOCIAL_PLATFORMS: { value: SocialLinkItem['platform']; label: string }[] = [
    { value: 'facebook', label: 'Facebook' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'x', label: 'X (Twitter)' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'website', label: 'Website' },
];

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
    youtubeChannelUrl?: string;
    socialLinks?: SocialLinkItem[];
}

type YoutubeVideoItem = {
    title: string;
    url: string;
    category: string;
};

interface LandingContentData {
    youtubeChannelUrl: string;
    youtubeVideos: YoutubeVideoItem[];
}

interface SiteSettingsPageProps {
    footerSettings: FooterSettingsData;
    landingContent: LandingContentData;
    emailVerificationEnabled?: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Footer & Media Settings', href: '/admin/site-settings' },
];

export default function AdminSiteSettings({ footerSettings, landingContent, emailVerificationEnabled = true }: SiteSettingsPageProps) {
    const form = useForm({
        description: footerSettings.description,
        location: footerSettings.location,
        proprietors: footerSettings.proprietors,
        workshop_phone: footerSettings.workshopPhone,
        rental_phone: footerSettings.rentalPhone,
        whatsapp_number: footerSettings.whatsappNumber,
        specialties_text: footerSettings.specialtiesText,
        copyright: footerSettings.copyright,
        youtube_channel_url: landingContent.youtubeChannelUrl ?? footerSettings.youtubeChannelUrl ?? '',
        social_links: footerSettings.socialLinks ?? [],
        youtube_videos: landingContent.youtubeVideos ?? [],
    });

    const addSocialLink = () => {
        form.setData('social_links', [...form.data.social_links, { platform: 'facebook', label: 'Facebook', url: '' }]);
    };

    const removeSocialLink = (idx: number) => {
        form.setData(
            'social_links',
            form.data.social_links.filter((_, i) => i !== idx),
        );
    };

    const updateSocialLink = <K extends keyof SocialLinkItem>(idx: number, key: K, val: SocialLinkItem[K]) => {
        const next = [...form.data.social_links];
        next[idx] = { ...next[idx], [key]: val };
        if (key === 'platform') {
            const found = SOCIAL_PLATFORMS.find((p) => p.value === val);
            if (found) next[idx].label = found.label;
        }
        form.setData('social_links', next);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.patch('/admin/site-settings', {
            preserveScroll: true,
            onError: () => toast.error('Please review the highlighted fields.'),
        });
    };

    const addVideo = () => {
        form.setData('youtube_videos', [...form.data.youtube_videos, { title: '', url: '', category: 'Workshop' }]);
    };

    const removeVideo = (idx: number) => {
        form.setData(
            'youtube_videos',
            form.data.youtube_videos.filter((_, i) => i !== idx),
        );
    };

    const updateVideo = (idx: number, key: keyof YoutubeVideoItem, val: string) => {
        const next = [...form.data.youtube_videos];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('youtube_videos', next);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Site, FAQ & Media Settings" />

            <DashboardPage>
                {/* Super Admin Email Verification Toggle */}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Top Save Bar */}
                    <DashboardPageHeader>
                        <div className="min-w-0 space-y-1 sm:flex-1">
                            <div className="flex items-center gap-2">
                                <Globe className="text-primary h-5 w-5" />
                                <DashboardPageTitle>Site, FAQ, Reviews &amp; YouTube Settings</DashboardPageTitle>
                            </div>
                            <DashboardPageDescription>
                                Super Admin control for footer details, customer reviews, YouTube channel videos, and FAQ items.
                            </DashboardPageDescription>
                        </div>

                        <Button size="comfortable" type="submit" disabled={form.processing} className="gap-2">
                            <Save className="h-4 w-4" />
                            <span>{form.processing ? 'Saving...' : 'Save All Changes'}</span>
                        </Button>
                    </DashboardPageHeader>
                    <Card variant="panel" className="bg-card">
                        <CardHeader className="flex flex-col gap-2 space-y-0 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                    <MailCheck className="h-5 w-5" />
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-lg leading-normal font-bold tracking-tight">Customer Email Verification</CardTitle>
                                        <Badge
                                            variant={emailVerificationEnabled ? 'soft' : 'secondary'}
                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                        >
                                            {emailVerificationEnabled ? 'Enabled' : 'Disabled'}
                                        </Badge>
                                    </div>
                                    <CardDescription className="text-sm leading-7">
                                        When enabled, new customers must verify their email via SMTP link before accessing their account.
                                    </CardDescription>
                                </div>
                            </div>

                            <Button
                                size="comfortable"
                                type="button"
                                variant={emailVerificationEnabled ? 'outline' : 'default'}
                                onClick={() =>
                                    router.patch(
                                        '/admin/site-settings/email-verification',
                                        { enabled: !emailVerificationEnabled },
                                        { preserveScroll: true },
                                    )
                                }
                                className="shrink-0 gap-1.5"
                            >
                                <ShieldCheck className="h-3.5 w-3.5" />
                                <span>{emailVerificationEnabled ? 'Turn Off Verification' : 'Turn On Verification'}</span>
                            </Button>
                        </CardHeader>
                    </Card>

                    <Card variant="panel" className="bg-card">
                        <CardContent className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
                            {/* Brand & Location */}
                            <div className="border-border/70 bg-muted/20 space-y-4 rounded-2xl border p-5">
                                <div className="text-foreground flex items-center gap-2 text-sm font-bold">
                                    <MapPin className="text-primary h-4 w-4" />
                                    <span>Footer Brand &amp; Location</span>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-sm leading-6 font-semibold" htmlFor="footer-description">
                                        Footer Description
                                    </Label>
                                    <Textarea
                                        density="comfortable"
                                        id="footer-description"
                                        rows={3}
                                        required
                                        value={form.data.description}
                                        onChange={(e) => form.setData('description', e.target.value)}
                                        className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full border outline-none focus-visible:ring-[3px]"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label className="text-sm leading-6 font-semibold" htmlFor="footer-location">
                                            Location
                                        </Label>
                                        <Input
                                            density="comfortable"
                                            id="footer-location"
                                            required
                                            value={form.data.location}
                                            onChange={(e) => form.setData('location', e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-sm leading-6 font-semibold" htmlFor="footer-proprietors">
                                            Proprietors
                                        </Label>
                                        <Input
                                            density="comfortable"
                                            id="footer-proprietors"
                                            value={form.data.proprietors}
                                            onChange={(e) => form.setData('proprietors', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-sm leading-6 font-semibold" htmlFor="footer-copyright">
                                        Copyright Text
                                    </Label>
                                    <Input
                                        density="comfortable"
                                        id="footer-copyright"
                                        required
                                        value={form.data.copyright}
                                        onChange={(e) => form.setData('copyright', e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* Contacts & Specialties */}
                            <div className="border-border/70 bg-muted/20 space-y-4 rounded-2xl border p-5">
                                <div className="text-foreground flex items-center gap-2 text-sm font-bold">
                                    <Phone className="text-primary h-4 w-4" />
                                    <span>Direct Desk Contacts &amp; Specialties</span>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="space-y-1.5">
                                        <Label className="text-sm leading-6 font-semibold" htmlFor="footer-workshop-phone">
                                            Workshop Phone
                                        </Label>
                                        <Input
                                            density="comfortable"
                                            id="footer-workshop-phone"
                                            required
                                            value={form.data.workshop_phone}
                                            onChange={(e) => form.setData('workshop_phone', e.target.value)}
                                            className="font-mono"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-sm leading-6 font-semibold" htmlFor="footer-rental-phone">
                                            Car Rental Phone
                                        </Label>
                                        <Input
                                            density="comfortable"
                                            id="footer-rental-phone"
                                            required
                                            value={form.data.rental_phone}
                                            onChange={(e) => form.setData('rental_phone', e.target.value)}
                                            className="font-mono"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-sm leading-6 font-semibold" htmlFor="footer-whatsapp">
                                            WhatsApp Number
                                        </Label>
                                        <Input
                                            density="comfortable"
                                            id="footer-whatsapp"
                                            required
                                            value={form.data.whatsapp_number}
                                            onChange={(e) => form.setData('whatsapp_number', e.target.value)}
                                            className="font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-sm leading-6 font-semibold" htmlFor="footer-specialties">
                                        Workshop Specialties (one per line)
                                    </Label>
                                    <Textarea
                                        density="comfortable"
                                        id="footer-specialties"
                                        rows={5}
                                        required
                                        value={form.data.specialties_text}
                                        onChange={(e) => form.setData('specialties_text', e.target.value)}
                                        className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full border outline-none focus-visible:ring-[3px]"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Social Media Links (Dynamic Footer) */}
                    <Card variant="panel" className="bg-card">
                        <CardHeader className="flex flex-col gap-2 space-y-0 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Share2 className="text-primary h-5 w-5" />
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">Footer Social Media Links</CardTitle>
                                </div>
                                <CardDescription className="text-sm leading-7">
                                    Add Facebook, YouTube, Instagram, TikTok, or any social profile links displayed in the website footer.
                                </CardDescription>
                            </div>
                            <Button type="button" variant="outline" size="comfortable" onClick={addSocialLink} className="gap-1.5">
                                <Plus className="h-4 w-4" />
                                Add Social Link
                            </Button>
                        </CardHeader>
                        <Separator />
                        <CardContent className="space-y-3 p-6">
                            {form.data.social_links.length === 0 ? (
                                <p className="text-muted-foreground py-6 text-center text-sm">
                                    No social links added yet. Click <strong>Add Social Link</strong> to add Facebook or other platforms.
                                </p>
                            ) : (
                                form.data.social_links.map((social, idx) => (
                                    <div
                                        key={idx}
                                        className="border-border/70 bg-muted/20 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-12 sm:items-end"
                                    >
                                        <div className="space-y-1 sm:col-span-3">
                                            <Label className="text-sm leading-6 font-semibold">Platform</Label>
                                            <Select
                                                value={social.platform}
                                                onValueChange={(val) => updateSocialLink(idx, 'platform', val as SocialLinkItem['platform'])}
                                            >
                                                <SelectTrigger density="comfortable">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                    {SOCIAL_PLATFORMS.map((p) => (
                                                        <SelectItem key={p.value} value={p.value}>
                                                            {p.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1 sm:col-span-3">
                                            <Label className="text-sm leading-6 font-semibold">Label</Label>
                                            <Input
                                                density="comfortable"
                                                required
                                                value={social.label}
                                                onChange={(e) => updateSocialLink(idx, 'label', e.target.value)}
                                                placeholder="Facebook"
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-5">
                                            <Label className="text-sm leading-6 font-semibold">Profile / Page URL</Label>
                                            <Input
                                                density="comfortable"
                                                required
                                                type="url"
                                                value={social.url}
                                                onChange={(e) => updateSocialLink(idx, 'url', e.target.value)}
                                                placeholder="https://www.facebook.com/yourpage"
                                            />
                                        </div>
                                        <div className="flex justify-end sm:col-span-1">
                                            <Button
                                                aria-label="Delete item"
                                                type="button"
                                                variant="destructive"
                                                size="icon-lg"
                                                onClick={() => removeSocialLink(idx)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>

                    {/* YouTube Channel & Videos */}
                    <Card variant="panel" className="bg-card">
                        <CardHeader className="flex flex-col gap-2 space-y-0 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Youtube className="h-5 w-5 text-red-600" />
                                    <CardTitle className="text-lg leading-normal font-bold tracking-tight">
                                        YouTube Channel &amp; Video Showcase
                                    </CardTitle>
                                </div>
                                <CardDescription className="text-sm leading-7">
                                    Paste your YouTube channel link and any uploaded video URLs (`youtube.com/watch?v=...`, `youtu.be/...`, or
                                    Shorts).
                                </CardDescription>
                            </div>
                            <Button type="button" variant="outline" size="comfortable" onClick={addVideo} className="gap-1.5">
                                <Plus className="h-4 w-4" />
                                Add Video
                            </Button>
                        </CardHeader>
                        <Separator />
                        <CardContent className="space-y-4 p-6">
                            <div className="space-y-1.5">
                                <Label className="text-sm leading-6 font-semibold" htmlFor="yt-channel-url">
                                    YouTube Channel URL
                                </Label>
                                <Input
                                    density="comfortable"
                                    id="yt-channel-url"
                                    type="url"
                                    value={form.data.youtube_channel_url}
                                    onChange={(e) => form.setData('youtube_channel_url', e.target.value)}
                                    placeholder="https://www.youtube.com/@yourchannel"
                                />
                            </div>

                            <div className="space-y-3">
                                {form.data.youtube_videos.map((video, idx) => (
                                    <div
                                        key={idx}
                                        className="border-border/70 bg-muted/20 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-12 sm:items-end"
                                    >
                                        <div className="space-y-1 sm:col-span-5">
                                            <Label className="text-sm leading-6 font-semibold">Video Title</Label>
                                            <Input
                                                density="comfortable"
                                                required
                                                value={video.title}
                                                onChange={(e) => updateVideo(idx, 'title', e.target.value)}
                                                placeholder="e.g. Toyota Premio Paint Restoration"
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-4">
                                            <Label className="text-sm leading-6 font-semibold">YouTube Video URL</Label>
                                            <Input
                                                density="comfortable"
                                                required
                                                type="url"
                                                value={video.url}
                                                onChange={(e) => updateVideo(idx, 'url', e.target.value)}
                                                placeholder="https://www.youtube.com/watch?v=..."
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-2">
                                            <Label className="text-sm leading-6 font-semibold">Category</Label>
                                            <Input
                                                density="comfortable"
                                                required
                                                value={video.category}
                                                onChange={(e) => updateVideo(idx, 'category', e.target.value)}
                                                placeholder="Workshop"
                                            />
                                        </div>
                                        <div className="flex justify-end sm:col-span-1">
                                            <Button
                                                aria-label="Delete item"
                                                type="button"
                                                variant="destructive"
                                                size="icon-lg"
                                                onClick={() => removeVideo(idx)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </DashboardPage>
        </AppLayout>
    );
}
