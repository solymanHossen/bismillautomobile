import { Head, useForm } from '@inertiajs/react';
import { Globe, HelpCircle, MapPin, MessageSquareQuote, Phone, Plus, Save, Star, Trash2, Youtube } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
    youtubeChannelUrl?: string;
}

type FaqItem = {
    question: string;
    answer: string;
};

type ReviewItem = {
    name: string;
    role: string;
    rating: number;
    comment: string;
};

type YoutubeVideoItem = {
    title: string;
    url: string;
    category: string;
};

interface LandingContentData {
    faqs: FaqItem[];
    reviews: ReviewItem[];
    youtubeChannelUrl: string;
    youtubeVideos: YoutubeVideoItem[];
}

interface SiteSettingsPageProps {
    footerSettings: FooterSettingsData;
    landingContent: LandingContentData;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Site, FAQ & Media Settings', href: '/admin/site-settings' },
];

export default function AdminSiteSettings({ footerSettings, landingContent }: SiteSettingsPageProps) {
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
        faqs: landingContent.faqs ?? [],
        reviews: landingContent.reviews ?? [],
        youtube_videos: landingContent.youtubeVideos ?? [],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.patch('/admin/site-settings', {
            preserveScroll: true,
            onSuccess: () => toast.success('All site, FAQ, reviews & YouTube settings saved.'),
            onError: () => toast.error('Please review the highlighted fields.'),
        });
    };

    const addFaq = () => {
        form.setData('faqs', [...form.data.faqs, { question: '', answer: '' }]);
    };

    const removeFaq = (idx: number) => {
        if (form.data.faqs.length <= 1) return;
        form.setData('faqs', form.data.faqs.filter((_, i) => i !== idx));
    };

    const updateFaq = (idx: number, key: keyof FaqItem, val: string) => {
        const next = [...form.data.faqs];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('faqs', next);
    };

    const addReview = () => {
        form.setData('reviews', [...form.data.reviews, { name: '', role: '', rating: 5, comment: '' }]);
    };

    const removeReview = (idx: number) => {
        if (form.data.reviews.length <= 1) return;
        form.setData('reviews', form.data.reviews.filter((_, i) => i !== idx));
    };

    const updateReview = <K extends keyof ReviewItem>(idx: number, key: K, val: ReviewItem[K]) => {
        const next = [...form.data.reviews];
        next[idx] = { ...next[idx], [key]: val };
        form.setData('reviews', next);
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

                    {/* Customer Reviews */}
                    <Card className="border-border bg-card shadow-xs">
                        <CardHeader className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <MessageSquareQuote className="text-primary h-5 w-5" />
                                    <CardTitle className="text-lg font-extrabold">Client Reviews &amp; Ratings</CardTitle>
                                </div>
                                <CardDescription className="text-xs">
                                    Manage verified client testimonials and star ratings shown on the home page.
                                </CardDescription>
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={addReview} className="gap-1.5 rounded-full">
                                <Plus className="h-4 w-4" />
                                Add Review
                            </Button>
                        </CardHeader>
                        <Separator />
                        <CardContent className="space-y-3 p-6">
                            {form.data.reviews.map((review, idx) => (
                                <div key={idx} className="border-border/70 bg-muted/20 space-y-3 rounded-2xl border p-4">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                                        <div className="space-y-1 sm:col-span-4">
                                            <Label className="text-xs">Client Name</Label>
                                            <Input
                                                required
                                                value={review.name}
                                                onChange={(e) => updateReview(idx, 'name', e.target.value)}
                                                className="h-9 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-5">
                                            <Label className="text-xs">Vehicle / Role</Label>
                                            <Input
                                                required
                                                value={review.role}
                                                onChange={(e) => updateReview(idx, 'role', e.target.value)}
                                                placeholder="e.g. Toyota Premio Owner · Gazipur"
                                                className="h-9 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1 sm:col-span-2">
                                            <Label className="text-xs">Rating</Label>
                                            <Select
                                                value={String(review.rating)}
                                                onValueChange={(val) => updateReview(idx, 'rating', Number(val))}
                                            >
                                                <SelectTrigger className="h-9 text-xs">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {[5, 4, 3, 2, 1].map((n) => (
                                                        <SelectItem key={n} value={String(n)}>
                                                            <span className="inline-flex items-center gap-1">
                                                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                                                {n} Stars
                                                            </span>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="flex justify-end sm:col-span-1">
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={form.data.reviews.length <= 1}
                                                onClick={() => removeReview(idx)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Comment</Label>
                                        <textarea
                                            rows={2}
                                            required
                                            value={review.comment}
                                            onChange={(e) => updateReview(idx, 'comment', e.target.value)}
                                            className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-xs shadow-xs outline-none focus-visible:ring-[3px]"
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Frequently Asked Questions */}
                    <Card className="border-border bg-card shadow-xs">
                        <CardHeader className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <HelpCircle className="text-primary h-5 w-5" />
                                    <CardTitle className="text-lg font-extrabold">Frequently Asked Questions (FAQ)</CardTitle>
                                </div>
                                <CardDescription className="text-xs">
                                    Add, edit, or remove FAQ questions displayed right above the footer.
                                </CardDescription>
                            </div>
                            <Button type="button" variant="outline" size="sm" onClick={addFaq} className="gap-1.5 rounded-full">
                                <Plus className="h-4 w-4" />
                                Add Question
                            </Button>
                        </CardHeader>
                        <Separator />
                        <CardContent className="space-y-3 p-6">
                            {form.data.faqs.map((faq, idx) => (
                                <div key={idx} className="border-border/70 bg-muted/20 space-y-2.5 rounded-2xl border p-4">
                                    <div className="flex items-end gap-3">
                                        <div className="flex-1 space-y-1">
                                            <Label className="text-xs">Question #{idx + 1}</Label>
                                            <Input
                                                required
                                                value={faq.question}
                                                onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                                                className="h-9 text-xs font-semibold"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            className="h-9 w-9 shrink-0"
                                            disabled={form.data.faqs.length <= 1}
                                            onClick={() => removeFaq(idx)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Answer</Label>
                                        <textarea
                                            rows={2}
                                            required
                                            value={faq.answer}
                                            onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                                            className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full rounded-md border px-3 py-2 text-xs shadow-xs outline-none focus-visible:ring-[3px]"
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
