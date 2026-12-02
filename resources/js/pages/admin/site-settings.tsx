import { Head, router, useForm } from '@inertiajs/react';
import { Globe, MailCheck, MapPin, Phone, Plus, Save, Share2, ShieldCheck, Trash2, Youtube } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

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

export default function AdminSiteSettings({
    footerSettings,
    landingContent,
    emailVerificationEnabled = true,
}: SiteSettingsPageProps) {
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
        form.setData('social_links', [
            ...form.data.social_links,
            { platform: 'facebook', label: 'Facebook', url: '' },
        ]);
    };

    const removeSocialLink = (idx: number) => {
        form.setData('social_links', form.data.social_links.filter((_, i) => i !== idx));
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
        form.setData('youtube_videos', form.data.youtube_videos.filter((_, i) => i !== idx));
    };

    const updateVideo = (idx: number, key: keyof YoutubeVideoItem, val: string) => {
        const next = [...form.data.youtube_videos];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('youtube_videos', next);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Site, FAQ & Media Settings" />

            <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
                {/* Super Admin Email Verification Toggle */}
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                <MailCheck className="h-5 w-5" />
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <CardTitle className="text-base font-bold">Customer Email Verification</CardTitle>
                                    <Badge variant={emailVerificationEnabled ? 'default' : 'secondary'} className="text-[11px]">
                                        {emailVerificationEnabled ? 'Enabled' : 'Disabled'}
                                    </Badge>
                                </div>
                                <CardDescription className="text-xs sm:text-sm">
                                    When enabled, new customers must verify their email via SMTP link before accessing their account.
                                </CardDescription>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant={emailVerificationEnabled ? 'outline' : 'default'}
                            onClick={() =>
                                router.patch(
                                    '/admin/site-settings/email-verification',
                                    { enabled: !emailVerificationEnabled },
                                    { preserveScroll: true },
                                )
                            }
                            className="h-9 shrink-0 gap-1.5 rounded-full px-5 text-xs font-semibold"
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>{emailVerificationEnabled ? 'Turn Off Verification' : 'Turn On Verification'}</span>
                        </Button>
                    </CardHeader>
                </Card>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Top Save Bar */}
                    <Card className="border-border bg-card shadow-xs">
                        <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Globe className="text-primary h-5 w-5" />
                                    <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                        Site, FAQ, Reviews &amp; YouTube Settings
                                    </CardTitle>
                                </div>
                                <CardDescription className="text-sm">
                                    Super Admin control for footer details, customer reviews, YouTube channel videos, and FAQ items.
                                </CardDescription>
                            </div>

                            <Button type="submit" disabled={form.processing} className="h-10 gap-2 rounded-full px-5 font-semibold">
                                <Save className="h-4 w-4" />
                                <span>{form.processing ? 'Saving...' : 'Save All Changes'}</span>
                            </Button>
                        </CardHeader>

                        <Separator />

                        <CardContent className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
                            {/* Brand & Location */}
                            <div className="border-border/70 bg-muted/20 space-y-4 rounded-2xl border p-5">
                                <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                                    <MapPin className="text-primary h-4 w-4" />
                                    <span>Footer Brand &amp; Location</span>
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
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="footer-proprietors">Proprietors</Label>
                                        <Input
                                            id="footer-proprietors"
                                            value={form.data.proprietors}
                                            onChange={(e) => form.setData('proprietors', e.target.value)}
                                        />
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
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="footer-whatsapp">WhatsApp Number</Label>
                                        <Input
                                            id="footer-whatsapp"
                                            required
                                            value={form.data.whatsapp_number}
                                            onChange={(e) => form.setData('whatsapp_number', e.target.value)}
                                            className="font-mono"
                                        />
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
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Social Media Links (Dynamic Footer) */}
                    <Card className="border-border bg-card shadow-xs">
                        <CardHeader className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Share2 className="text-primary h-5 w-5" />
                                    <CardTitle className="text-lg font-extrabold">Footer Social Media Links</CardTitle>
                                </div>
                                <CardDescription className="text-xs">
                                    Add Facebook, YouTube, Instagram, TikTok, or any social profile links displayed in the website footer.
                                </CardDescription>
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={addSocialLink} className="gap-1.5 rounded-full">
                                <Plus className="h-4 w-4" />
                                Add Social Link
                            </Button>
                        </CardHeader>
                        <Separator />
                        <CardContent className="space-y-3 p-6">
                            {form.data.social_links.length === 0 ? (
                                <p className="py-6 text-center text-xs text-muted-foreground">
                                    No social links added yet. Click <strong>Add Social Link</strong> to add Facebook or other platforms.
                                </p>
                            ) : (
                                form.data.social_links.map((social, idx) => (
                                    <div
                                        key={idx}
                                        className="border-border/70 bg-muted/20 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-12 sm:items-end"
                                    >
                                        <div className="space-y-1 sm:col-span-3">
                                            <Label className="text-xs">Platform</Label>
                                            <Select
                                                value={social.platform}
                                                onValueChange={(val) =>
                                                    updateSocialLink(idx, 'platform', val as SocialLinkItem['platform'])
                                                }
                                            >
                                                <SelectTrigger className="h-9 text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {SOCIAL_PLATFORMS.map((p) => (
                                                        <SelectItem key={p.value} value={p.value}>
                                                            {p.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1 sm:col-span-3">
                                            <Label className="text-xs">Label</Label>
                                            <Input
                                                required
                                                value={social.label}
                                                onChange={(e) => updateSocialLink(idx, 'label', e.target.value)}
                                                placeholder="Facebook"
                                                className="h-9 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-5">
                                            <Label className="text-xs">Profile / Page URL</Label>
                                            <Input
                                                required
                                                type="url"
                                                value={social.url}
                                                onChange={(e) => updateSocialLink(idx, 'url', e.target.value)}
                                                placeholder="https://www.facebook.com/yourpage"
                                                className="h-9 text-xs"
                                            />
                                        </div>
                                        <div className="flex justify-end sm:col-span-1">
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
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
                    <Card className="border-border bg-card shadow-xs">
                        <CardHeader className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <Youtube className="h-5 w-5 text-red-600" />
                                    <CardTitle className="text-lg font-extrabold">YouTube Channel &amp; Video Showcase</CardTitle>
                                </div>
                                <CardDescription className="text-xs">
                                    Paste your YouTube channel link and any uploaded video URLs (`youtube.com/watch?v=...`, `youtu.be/...`, or Shorts).
                                </CardDescription>
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={addVideo} className="gap-1.5 rounded-full">
                                <Plus className="h-4 w-4" />
                                Add Video
                            </Button>
                        </CardHeader>
                        <Separator />
                        <CardContent className="space-y-4 p-6">
                            <div className="space-y-1.5">
                                <Label htmlFor="yt-channel-url">YouTube Channel URL</Label>
                                <Input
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
                                            <Label className="text-xs">Video Title</Label>
                                            <Input
                                                required
                                                value={video.title}
                                                onChange={(e) => updateVideo(idx, 'title', e.target.value)}
                                                placeholder="e.g. Toyota Premio Paint Restoration"
                                                className="h-9 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-4">
                                            <Label className="text-xs">YouTube Video URL</Label>
                                            <Input
                                                required
                                                type="url"
                                                value={video.url}
                                                onChange={(e) => updateVideo(idx, 'url', e.target.value)}
                                                placeholder="https://www.youtube.com/watch?v=..."
                                                className="h-9 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-2">
                                            <Label className="text-xs">Category</Label>
                                            <Input
                                                required
                                                value={video.category}
                                                onChange={(e) => updateVideo(idx, 'category', e.target.value)}
                                                placeholder="Workshop"
                                                className="h-9 text-xs"
                                            />
                                        </div>
                                        <div className="flex justify-end sm:col-span-1">
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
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
            </div>
        </AppLayout>
    );
}
