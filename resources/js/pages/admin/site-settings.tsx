import { WebpImageUpload } from '@/components/admin/webp-image-upload';
import { DEFAULT_HERO_CONTENT, type HeroContent } from '@/components/landing/hero';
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
import { cn } from '@/lib/utils';
import { convertImageToEmailPng } from '@/lib/webp-converter';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    Car,
    ExternalLink,
    Globe,
    Image as ImageIcon,
    LayoutTemplate,
    Loader2,
    MapPin,
    Phone,
    Plus,
    RotateCcw,
    Save,
    Share2,
    Sparkles,
    Trash2,
    Wrench,
    Youtube,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
    brandLogo?: string;
    brandLogoAlt?: string;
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
    hero?: HeroContent;
    youtubeChannelUrl: string;
    youtubeVideos: YoutubeVideoItem[];
}

interface DefaultsPayload {
    brandLogo: string;
    brandLogoAlt: string;
    hero: HeroContent;
}

interface SiteSettingsPageProps {
    footerSettings: FooterSettingsData;
    landingContent: LandingContentData;
    defaults?: DefaultsPayload;
}

type SettingsTab = 'brand-hero' | 'footer' | 'social';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Website Settings', href: '/admin/site-settings' },
];

export default function AdminSiteSettings({ footerSettings, landingContent, defaults }: SiteSettingsPageProps) {
    const fallbackBrandLogo = defaults?.brandLogo ?? '/images/main-logo.jpg';
    const fallbackBrandAlt = defaults?.brandLogoAlt ?? 'বিসমিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার';
    const fallbackHero = defaults?.hero ?? DEFAULT_HERO_CONTENT;
    const initialHero = { ...fallbackHero, ...(landingContent.hero ?? {}) };

    const [activeTab, setActiveTab] = useState<SettingsTab>('brand-hero');
    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
    const [isDirty, setIsDirty] = useState(false);

    const [brandLogoFile, setBrandLogoFile] = useState<File | null>(null);
    const [brandLogoEmailFile, setBrandLogoEmailFile] = useState<File | null>(null);
    const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
    const [logoUploadKey, setLogoUploadKey] = useState(0);
    const [heroUploadKey, setHeroUploadKey] = useState(0);

    const [data, setDataState] = useState({
        brand_logo: footerSettings.brandLogo ?? fallbackBrandLogo,
        brand_logo_alt: footerSettings.brandLogoAlt ?? fallbackBrandAlt,
        hero_eyebrow: initialHero.eyebrow,
        hero_title_line1: initialHero.titleLine1,
        hero_title_highlight: initialHero.titleHighlight,
        hero_description: initialHero.description,
        hero_primary_cta_label: initialHero.primaryCtaLabel,
        hero_secondary_cta_label: initialHero.secondaryCtaLabel,
        hero_location_label: initialHero.locationLabel,
        hero_image: initialHero.image,
        hero_image_alt: initialHero.imageAlt,
        hero_badge_1_title: initialHero.badge1Title,
        hero_badge_1_subtitle: initialHero.badge1Subtitle,
        hero_badge_2_title: initialHero.badge2Title,
        hero_badge_2_subtitle: initialHero.badge2Subtitle,
        hero_services_heading: initialHero.servicesHeading,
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

    const updateField = <K extends keyof typeof data>(key: K, value: (typeof data)[K]) => {
        setIsDirty(true);
        setServerErrors((prev) => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
        });
        setDataState((prev) => ({ ...prev, [key]: value }));
    };

    const logoPreviewUrl = useMemo(() => {
        if (brandLogoFile) return URL.createObjectURL(brandLogoFile);
        return data.brand_logo || fallbackBrandLogo;
    }, [brandLogoFile, data.brand_logo, fallbackBrandLogo]);

    const heroPreviewUrl = useMemo(() => {
        if (heroImageFile) return URL.createObjectURL(heroImageFile);
        return data.hero_image || fallbackHero.image;
    }, [heroImageFile, data.hero_image, fallbackHero.image]);

    useEffect(() => {
        return () => {
            if (logoPreviewUrl.startsWith('blob:')) URL.revokeObjectURL(logoPreviewUrl);
        };
    }, [logoPreviewUrl]);

    useEffect(() => {
        return () => {
            if (heroPreviewUrl.startsWith('blob:')) URL.revokeObjectURL(heroPreviewUrl);
        };
    }, [heroPreviewUrl]);

    const handleResetLogo = () => {
        setBrandLogoFile(null);
        setBrandLogoEmailFile(null);
        setLogoUploadKey((k) => k + 1);
        setDataState((prev) => ({
            ...prev,
            brand_logo: fallbackBrandLogo,
            brand_logo_alt: fallbackBrandAlt,
        }));
        setIsDirty(true);
        toast.info('Default logo restored in form. Click Save Changes to apply.');
    };

    const handleResetHeroImage = () => {
        setHeroImageFile(null);
        setHeroUploadKey((k) => k + 1);
        updateField('hero_image', fallbackHero.image);
        toast.info('Default hero image restored in form. Click Save Changes to apply.');
    };

    const handleResetAllHero = () => {
        setHeroImageFile(null);
        setHeroUploadKey((k) => k + 1);
        setDataState((prev) => ({
            ...prev,
            hero_eyebrow: fallbackHero.eyebrow,
            hero_title_line1: fallbackHero.titleLine1,
            hero_title_highlight: fallbackHero.titleHighlight,
            hero_description: fallbackHero.description,
            hero_primary_cta_label: fallbackHero.primaryCtaLabel,
            hero_secondary_cta_label: fallbackHero.secondaryCtaLabel,
            hero_location_label: fallbackHero.locationLabel,
            hero_image: fallbackHero.image,
            hero_image_alt: fallbackHero.imageAlt,
            hero_badge_1_title: fallbackHero.badge1Title,
            hero_badge_1_subtitle: fallbackHero.badge1Subtitle,
            hero_badge_2_title: fallbackHero.badge2Title,
            hero_badge_2_subtitle: fallbackHero.badge2Subtitle,
            hero_services_heading: fallbackHero.servicesHeading,
        }));
        setIsDirty(true);
        toast.info('Hero defaults restored in form. Click Save Changes to apply.');
    };

    const addSocialLink = () => {
        updateField('social_links', [...data.social_links, { platform: 'facebook', label: 'Facebook', url: '' }]);
    };

    const removeSocialLink = (idx: number) => {
        updateField(
            'social_links',
            data.social_links.filter((_, i) => i !== idx),
        );
    };

    const updateSocialLink = <K extends keyof SocialLinkItem>(idx: number, key: K, val: SocialLinkItem[K]) => {
        const next = [...data.social_links];
        next[idx] = { ...next[idx], [key]: val };
        if (key === 'platform') {
            const found = SOCIAL_PLATFORMS.find((p) => p.value === val);
            if (found) next[idx].label = found.label;
        }
        updateField('social_links', next);
    };

    const addVideo = () => {
        updateField('youtube_videos', [...data.youtube_videos, { title: '', url: '', category: 'Workshop' }]);
    };

    const removeVideo = (idx: number) => {
        updateField(
            'youtube_videos',
            data.youtube_videos.filter((_, i) => i !== idx),
        );
    };

    const updateVideo = (idx: number, key: keyof YoutubeVideoItem, val: string) => {
        const next = [...data.youtube_videos];
        next[idx] = { ...next[idx], [key]: val };
        updateField('youtube_videos', next);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setServerErrors({});

        const payload: Record<string, unknown> = {
            ...data,
            _method: 'PATCH',
            social_links_present: '1',
            youtube_videos_present: '1',
        };

        if (brandLogoFile) {
            payload.brand_logo_file = brandLogoFile;
        }
        if (brandLogoEmailFile) {
            payload.brand_logo_email_file = brandLogoEmailFile;
        }
        if (heroImageFile) {
            payload.hero_image_file = heroImageFile;
        }

        router.post('/admin/site-settings', payload as never, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const freshFooter = (page.props as { footerSettings?: FooterSettingsData }).footerSettings;
                const freshLanding = (page.props as { landingContent?: LandingContentData }).landingContent;

                setBrandLogoFile(null);
                setBrandLogoEmailFile(null);
                setHeroImageFile(null);
                setLogoUploadKey((k) => k + 1);
                setHeroUploadKey((k) => k + 1);
                setIsDirty(false);

                if (freshFooter || freshLanding) {
                    setDataState((prev) => ({
                        ...prev,
                        brand_logo: freshFooter?.brandLogo ?? prev.brand_logo,
                        brand_logo_alt: freshFooter?.brandLogoAlt ?? prev.brand_logo_alt,
                        hero_image: freshLanding?.hero?.image ?? prev.hero_image,
                    }));
                }
            },
            onError: (errors) => {
                setServerErrors(errors);
                const firstKey = Object.keys(errors)[0];
                const firstMessage = firstKey ? errors[firstKey] : null;
                if (firstKey) {
                    if (firstKey.startsWith('brand_') || firstKey.startsWith('hero_')) {
                        setActiveTab('brand-hero');
                    } else if (firstKey.startsWith('social_') || firstKey.startsWith('youtube_')) {
                        setActiveTab('social');
                    } else {
                        setActiveTab('footer');
                    }
                }
                toast.error(firstMessage ? String(firstMessage) : 'Please review the highlighted fields.');
            },
            onFinish: () => setSubmitting(false),
        });
    };

    const fieldError = (key: string) =>
        serverErrors[key] ? <p className="text-destructive text-xs font-medium">{serverErrors[key]}</p> : null;

    const tabs: { id: SettingsTab; label: string; icon: typeof LayoutTemplate }[] = [
        { id: 'brand-hero', label: 'Brand Logo & Hero', icon: LayoutTemplate },
        { id: 'footer', label: 'Footer & Contacts', icon: MapPin },
        { id: 'social', label: 'Social & YouTube', icon: Share2 },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Website Settings" />

            <DashboardPage>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Top Save Bar */}
                    <DashboardPageHeader>
                        <div className="min-w-0 space-y-1 sm:flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <Globe className="text-primary h-5 w-5" />
                                <DashboardPageTitle>Website Settings</DashboardPageTitle>
                                {isDirty && (
                                    <Badge variant="soft" className="rounded-lg px-2.5 py-0.5 text-xs font-semibold">
                                        Unsaved changes
                                    </Badge>
                                )}
                            </div>
                            <DashboardPageDescription>
                                Customize your brand logo, homepage hero section, contact details, social links and YouTube showcase.
                            </DashboardPageDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                            <Button variant="outline" size="comfortable" asChild className="gap-1.5">
                                <a href="/" target="_blank" rel="noreferrer">
                                    <ExternalLink className="h-4 w-4" />
                                    <span>View Live Site</span>
                                </a>
                            </Button>
                            <Button size="comfortable" type="submit" disabled={submitting} className="gap-2">
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                <span>{submitting ? 'Saving...' : 'Save Changes'}</span>
                            </Button>
                        </div>
                    </DashboardPageHeader>

                    {/* Navigation Tabs */}
                    <div
                        role="tablist"
                        aria-label="Website settings sections"
                        className="bg-card border-border/80 flex flex-wrap gap-2 rounded-2xl border p-2 shadow-xs"
                    >
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.id;
                            return (
                                <Button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    variant={active ? 'default' : 'ghost'}
                                    size="comfortable"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        'gap-2 rounded-xl',
                                        !active && 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{tab.label}</span>
                                </Button>
                            );
                        })}
                    </div>

                    {/* TAB 1: BRAND LOGO & HERO SECTION */}
                    {activeTab === 'brand-hero' && (
                        <div className="space-y-6">
                            {/* Brand Logo Card */}
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="flex flex-col gap-2 space-y-0 p-6 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="text-primary h-5 w-5" />
                                            <CardTitle className="text-lg leading-normal font-bold tracking-tight">Brand Logo</CardTitle>
                                        </div>
                                        <CardDescription className="text-sm leading-7">
                                            Updates across the website header, footer, admin sidebar, login pages, POS receipts and emails.
                                        </CardDescription>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleResetLogo}
                                        className="gap-1.5 self-start rounded-xl sm:self-center"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        <span>Reset Default Logo</span>
                                    </Button>
                                </CardHeader>
                                <Separator />
                                <CardContent className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
                                    <div className="space-y-4 lg:col-span-7">
                                        <WebpImageUpload
                                            key={`logo-upload-${logoUploadKey}`}
                                            label="Upload Brand Logo"
                                            description="PNG, JPG or WebP — auto-optimized to WebP before upload."
                                            currentUrl={data.brand_logo}
                                            onFileConverted={(file) => {
                                                setBrandLogoFile(file);
                                                setIsDirty(true);
                                                if (file) {
                                                    convertImageToEmailPng(file)
                                                        .then((png) => setBrandLogoEmailFile(png))
                                                        .catch(() => setBrandLogoEmailFile(null));
                                                } else {
                                                    setBrandLogoEmailFile(null);
                                                }
                                            }}
                                            onUrlChange={(url) => {
                                                setBrandLogoFile(null);
                                                setBrandLogoEmailFile(null);
                                                updateField('brand_logo', url);
                                            }}
                                            maxWidth={1200}
                                            maxHeight={800}
                                            aspectClassName="h-36"
                                            folderHint="branding/logo"
                                        />
                                        {fieldError('brand_logo')}
                                        {fieldError('brand_logo_file')}

                                        <div className="space-y-1.5">
                                            <Label className="text-sm leading-6 font-semibold" htmlFor="brand-logo-alt">
                                                Logo Alt Text (Accessibility &amp; SEO)
                                            </Label>
                                            <Input
                                                density="comfortable"
                                                id="brand-logo-alt"
                                                value={data.brand_logo_alt}
                                                onChange={(e) => updateField('brand_logo_alt', e.target.value)}
                                                placeholder="Bismillah Automobile & Servicing Center"
                                            />
                                            {fieldError('brand_logo_alt')}
                                        </div>
                                    </div>

                                    <div className="space-y-3 lg:col-span-5">
                                        <Label className="text-sm leading-6 font-semibold">Live Navbar &amp; Footer Preview</Label>
                                        <div className="border-border bg-muted/30 space-y-3 rounded-2xl border p-4">
                                            <div className="bg-card border-border/80 flex items-center justify-between rounded-xl border px-4 py-3 shadow-xs">
                                                <img
                                                    src={logoPreviewUrl}
                                                    alt={data.brand_logo_alt}
                                                    className="h-12 w-auto max-w-[180px] object-contain"
                                                />
                                                <div className="hidden items-center gap-2 sm:flex">
                                                    <span className="bg-muted text-muted-foreground rounded-lg px-2.5 py-1 text-xs font-semibold">
                                                        Services
                                                    </span>
                                                    <span className="bg-muted text-muted-foreground rounded-lg px-2.5 py-1 text-xs font-semibold">
                                                        Rent Car
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-muted-foreground text-xs leading-5">
                                                Tip: Transparent PNG or crisp white-background horizontal logos look sharpest in both the sticky header and POS receipts.
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Hero Section Editor + Live Preview */}
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="flex flex-col gap-2 space-y-0 p-6 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <ImageIcon className="text-primary h-5 w-5" />
                                            <CardTitle className="text-lg leading-normal font-bold tracking-tight">
                                                Homepage Hero Section (Image &amp; Text)
                                            </CardTitle>
                                        </div>
                                        <CardDescription className="text-sm leading-7">
                                            Edit the hero headline, description, buttons, showcase image and overlay cards with a real-time preview.
                                        </CardDescription>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleResetAllHero}
                                        className="gap-1.5 self-start rounded-xl sm:self-center"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" />
                                        <span>Reset Hero Defaults</span>
                                    </Button>
                                </CardHeader>
                                <Separator />
                                <CardContent className="space-y-6 p-6">
                                    {/* Real-Time Mini Hero Preview */}
                                    <div className="border-border bg-muted/20 rounded-3xl border p-4 sm:p-6">
                                        <div className="mb-3 flex items-center justify-between gap-2">
                                            <span className="text-muted-foreground text-xs font-bold tracking-wider uppercase">
                                                Live Homepage Hero Preview
                                            </span>
                                            <Badge variant="outline" className="rounded-lg text-[11px] font-semibold">
                                                Real-time
                                            </Badge>
                                        </div>

                                        <div className="bg-background border-border/80 grid items-center gap-6 rounded-2xl border p-5 shadow-xs lg:grid-cols-[1fr_1.05fr]">
                                            <div className="min-w-0 space-y-3">
                                                <p className="text-primary text-xs font-extrabold tracking-[0.08em] uppercase">
                                                    {data.hero_eyebrow || fallbackHero.eyebrow}
                                                </p>
                                                <h3 className="text-foreground text-2xl leading-[1.05] font-black tracking-tight sm:text-3xl">
                                                    {data.hero_title_line1 || fallbackHero.titleLine1}
                                                    <br />
                                                    <span className="text-primary">
                                                        {data.hero_title_highlight || fallbackHero.titleHighlight}
                                                    </span>
                                                </h3>
                                                <p className="text-muted-foreground line-clamp-3 text-sm leading-6">
                                                    {data.hero_description || fallbackHero.description}
                                                </p>
                                                <div className="flex flex-wrap gap-2 pt-1">
                                                    <span className="bg-primary text-primary-foreground inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold">
                                                        <Wrench className="h-3.5 w-3.5" />
                                                        {data.hero_primary_cta_label || fallbackHero.primaryCtaLabel}
                                                    </span>
                                                    <span className="bg-muted text-foreground inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold">
                                                        <Car className="text-primary h-3.5 w-3.5" />
                                                        {data.hero_secondary_cta_label || fallbackHero.secondaryCtaLabel}
                                                    </span>
                                                </div>
                                                <p className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-semibold">
                                                    <MapPin className="text-primary h-3.5 w-3.5" />
                                                    {data.hero_location_label || fallbackHero.locationLabel}
                                                </p>
                                            </div>

                                            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#171b23] text-white shadow-sm">
                                                <img
                                                    src={heroPreviewUrl}
                                                    alt={data.hero_image_alt || fallbackHero.imageAlt}
                                                    className="size-full object-cover object-[60%_center]"
                                                />
                                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-linear-to-t from-[#11151c]/95 via-[#11151c]/45 to-transparent" />
                                                <div className="absolute inset-x-0 bottom-0 grid grid-cols-2 gap-3 px-4 pb-3.5">
                                                    <div className="flex min-w-0 items-start gap-2">
                                                        <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
                                                        <div className="min-w-0">
                                                            <p className="truncate text-xs font-bold">
                                                                {data.hero_badge_1_title || fallbackHero.badge1Title}
                                                            </p>
                                                            <p className="truncate text-[11px] text-white/75">
                                                                {data.hero_badge_1_subtitle || fallbackHero.badge1Subtitle}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex min-w-0 items-start gap-2">
                                                        <Car className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
                                                        <div className="min-w-0">
                                                            <p className="truncate text-xs font-bold">
                                                                {data.hero_badge_2_title || fallbackHero.badge2Title}
                                                            </p>
                                                            <p className="truncate text-[11px] text-white/75">
                                                                {data.hero_badge_2_subtitle || fallbackHero.badge2Subtitle}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Hero Fields Grid */}
                                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                        {/* Left Column: Hero Copy & Buttons */}
                                        <div className="border-border/70 bg-muted/15 space-y-4 rounded-2xl border p-5">
                                            <h3 className="text-foreground text-sm font-bold">Headline &amp; Text Content</h3>

                                            <div className="space-y-1.5">
                                                <Label className="text-sm font-semibold" htmlFor="hero-eyebrow">
                                                    Top Eyebrow Tag
                                                </Label>
                                                <Input
                                                    density="comfortable"
                                                    id="hero-eyebrow"
                                                    value={data.hero_eyebrow}
                                                    onChange={(e) => updateField('hero_eyebrow', e.target.value)}
                                                    placeholder="Automotive care, Gazipur"
                                                />
                                                {fieldError('hero_eyebrow')}
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold" htmlFor="hero-title-line1">
                                                        Headline Line 1
                                                    </Label>
                                                    <Input
                                                        density="comfortable"
                                                        id="hero-title-line1"
                                                        value={data.hero_title_line1}
                                                        onChange={(e) => updateField('hero_title_line1', e.target.value)}
                                                        placeholder="Expert care."
                                                    />
                                                    {fieldError('hero_title_line1')}
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold" htmlFor="hero-title-highlight">
                                                        Highlighted Line 2 <span className="text-primary">(Red)</span>
                                                    </Label>
                                                    <Input
                                                        density="comfortable"
                                                        id="hero-title-highlight"
                                                        value={data.hero_title_highlight}
                                                        onChange={(e) => updateField('hero_title_highlight', e.target.value)}
                                                        placeholder="Every mile."
                                                    />
                                                    {fieldError('hero_title_highlight')}
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label className="text-sm font-semibold" htmlFor="hero-description">
                                                    Hero Subtitle / Description
                                                </Label>
                                                <Textarea
                                                    density="comfortable"
                                                    id="hero-description"
                                                    rows={3}
                                                    value={data.hero_description}
                                                    onChange={(e) => updateField('hero_description', e.target.value)}
                                                    className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full border outline-none focus-visible:ring-[3px]"
                                                />
                                                {fieldError('hero_description')}
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold" htmlFor="hero-primary-cta">
                                                        Primary Button Text
                                                    </Label>
                                                    <Input
                                                        density="comfortable"
                                                        id="hero-primary-cta"
                                                        value={data.hero_primary_cta_label}
                                                        onChange={(e) => updateField('hero_primary_cta_label', e.target.value)}
                                                        placeholder="Book a service"
                                                    />
                                                    {fieldError('hero_primary_cta_label')}
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold" htmlFor="hero-secondary-cta">
                                                        Secondary Button Text
                                                    </Label>
                                                    <Input
                                                        density="comfortable"
                                                        id="hero-secondary-cta"
                                                        value={data.hero_secondary_cta_label}
                                                        onChange={(e) => updateField('hero_secondary_cta_label', e.target.value)}
                                                        placeholder="Explore rentals"
                                                    />
                                                    {fieldError('hero_secondary_cta_label')}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold" htmlFor="hero-location-label">
                                                        Hero Location Label
                                                    </Label>
                                                    <Input
                                                        density="comfortable"
                                                        id="hero-location-label"
                                                        value={data.hero_location_label}
                                                        onChange={(e) => updateField('hero_location_label', e.target.value)}
                                                        placeholder="Porabari Bazar, Gazipur"
                                                    />
                                                    {fieldError('hero_location_label')}
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold" htmlFor="hero-services-heading">
                                                        Services Strip Heading
                                                    </Label>
                                                    <Input
                                                        density="comfortable"
                                                        id="hero-services-heading"
                                                        value={data.hero_services_heading}
                                                        onChange={(e) => updateField('hero_services_heading', e.target.value)}
                                                        placeholder="What can we help with?"
                                                    />
                                                    {fieldError('hero_services_heading')}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Column: Hero Image & Overlay Cards */}
                                        <div className="border-border/70 bg-muted/15 space-y-4 rounded-2xl border p-5">
                                            <div className="flex items-center justify-between gap-2">
                                                <h3 className="text-foreground text-sm font-bold">Hero Banner Image &amp; Overlay Cards</h3>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleResetHeroImage}
                                                    className="h-8 gap-1 rounded-lg px-2 text-xs"
                                                >
                                                    <RotateCcw className="h-3 w-3" />
                                                    <span>Default Image</span>
                                                </Button>
                                            </div>

                                            <WebpImageUpload
                                                key={`hero-upload-${heroUploadKey}`}
                                                label="Upload Hero Showcase Image"
                                                description="Recommended 4:3 or 16:10 landscape photo. Auto-converts to WebP."
                                                currentUrl={data.hero_image}
                                                onFileConverted={(file) => {
                                                    setHeroImageFile(file);
                                                    setIsDirty(true);
                                                }}
                                                onUrlChange={(url) => {
                                                    setHeroImageFile(null);
                                                    updateField('hero_image', url);
                                                }}
                                                maxWidth={1600}
                                                maxHeight={1200}
                                                aspectClassName="h-44"
                                                folderHint="branding/hero"
                                            />
                                            {fieldError('hero_image')}
                                            {fieldError('hero_image_file')}

                                            <div className="space-y-1.5">
                                                <Label className="text-sm font-semibold" htmlFor="hero-image-alt">
                                                    Hero Image Alt Text
                                                </Label>
                                                <Input
                                                    density="comfortable"
                                                    id="hero-image-alt"
                                                    value={data.hero_image_alt}
                                                    onChange={(e) => updateField('hero_image_alt', e.target.value)}
                                                />
                                                {fieldError('hero_image_alt')}
                                            </div>

                                            <Separator />

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="space-y-2 rounded-xl border border-border/60 bg-card p-3">
                                                    <p className="text-primary text-xs font-bold uppercase">Overlay Card #1</p>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs font-semibold" htmlFor="hero-badge1-title">
                                                            Title
                                                        </Label>
                                                        <Input
                                                            id="hero-badge1-title"
                                                            value={data.hero_badge_1_title}
                                                            onChange={(e) => updateField('hero_badge_1_title', e.target.value)}
                                                            placeholder="Workshop & servicing"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs font-semibold" htmlFor="hero-badge1-subtitle">
                                                            Subtitle
                                                        </Label>
                                                        <Input
                                                            id="hero-badge1-subtitle"
                                                            value={data.hero_badge_1_subtitle}
                                                            onChange={(e) => updateField('hero_badge_1_subtitle', e.target.value)}
                                                            placeholder="Care for your vehicle"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2 rounded-xl border border-border/60 bg-card p-3">
                                                    <p className="text-primary text-xs font-bold uppercase">Overlay Card #2</p>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs font-semibold" htmlFor="hero-badge2-title">
                                                            Title
                                                        </Label>
                                                        <Input
                                                            id="hero-badge2-title"
                                                            value={data.hero_badge_2_title}
                                                            onChange={(e) => updateField('hero_badge_2_title', e.target.value)}
                                                            placeholder="Sky Net Rent A Car"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs font-semibold" htmlFor="hero-badge2-subtitle">
                                                            Subtitle
                                                        </Label>
                                                        <Input
                                                            id="hero-badge2-subtitle"
                                                            value={data.hero_badge_2_subtitle}
                                                            onChange={(e) => updateField('hero_badge_2_subtitle', e.target.value)}
                                                            placeholder="A ride for your journey"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* TAB 2: FOOTER & CONTACTS */}
                    {activeTab === 'footer' && (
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
                                            value={data.description}
                                            onChange={(e) => updateField('description', e.target.value)}
                                            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full border outline-none focus-visible:ring-[3px]"
                                        />
                                        {fieldError('description')}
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
                                                value={data.location}
                                                onChange={(e) => updateField('location', e.target.value)}
                                            />
                                            {fieldError('location')}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-sm leading-6 font-semibold" htmlFor="footer-proprietors">
                                                Proprietors
                                            </Label>
                                            <Input
                                                density="comfortable"
                                                id="footer-proprietors"
                                                value={data.proprietors}
                                                onChange={(e) => updateField('proprietors', e.target.value)}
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
                                            value={data.copyright}
                                            onChange={(e) => updateField('copyright', e.target.value)}
                                        />
                                        {fieldError('copyright')}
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
                                                value={data.workshop_phone}
                                                onChange={(e) => updateField('workshop_phone', e.target.value)}
                                                className="font-mono"
                                            />
                                            {fieldError('workshop_phone')}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-sm leading-6 font-semibold" htmlFor="footer-rental-phone">
                                                Car Rental Phone
                                            </Label>
                                            <Input
                                                density="comfortable"
                                                id="footer-rental-phone"
                                                required
                                                value={data.rental_phone}
                                                onChange={(e) => updateField('rental_phone', e.target.value)}
                                                className="font-mono"
                                            />
                                            {fieldError('rental_phone')}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label className="text-sm leading-6 font-semibold" htmlFor="footer-whatsapp">
                                                WhatsApp Number
                                            </Label>
                                            <Input
                                                density="comfortable"
                                                id="footer-whatsapp"
                                                required
                                                value={data.whatsapp_number}
                                                onChange={(e) => updateField('whatsapp_number', e.target.value)}
                                                className="font-mono"
                                            />
                                            {fieldError('whatsapp_number')}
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
                                            value={data.specialties_text}
                                            onChange={(e) => updateField('specialties_text', e.target.value)}
                                            className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 flex w-full border outline-none focus-visible:ring-[3px]"
                                        />
                                        {fieldError('specialties_text')}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* TAB 3: SOCIAL & YOUTUBE */}
                    {activeTab === 'social' && (
                        <div className="space-y-6">
                            <Card variant="panel" className="bg-card">
                                <CardHeader className="flex flex-col gap-2 space-y-0 p-6 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Share2 className="text-primary h-5 w-5" />
                                            <CardTitle className="text-lg leading-normal font-bold tracking-tight">
                                                Footer Social Media Links
                                            </CardTitle>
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
                                    {data.social_links.length === 0 ? (
                                        <p className="text-muted-foreground py-6 text-center text-sm">
                                            No social links added yet. Click <strong>Add Social Link</strong> to add Facebook or other platforms.
                                        </p>
                                    ) : (
                                        data.social_links.map((social, idx) => (
                                            <div
                                                key={idx}
                                                className="border-border/70 bg-muted/20 grid grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-12 sm:items-end"
                                            >
                                                <div className="space-y-1 sm:col-span-3">
                                                    <Label className="text-sm leading-6 font-semibold">Platform</Label>
                                                    <Select
                                                        value={social.platform}
                                                        onValueChange={(val) =>
                                                            updateSocialLink(idx, 'platform', val as SocialLinkItem['platform'])
                                                        }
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
                                            value={data.youtube_channel_url}
                                            onChange={(e) => updateField('youtube_channel_url', e.target.value)}
                                            placeholder="https://www.youtube.com/@yourchannel"
                                        />
                                        {fieldError('youtube_channel_url')}
                                    </div>

                                    <div className="space-y-3">
                                        {data.youtube_videos.map((video, idx) => (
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
                        </div>
                    )}
                </form>
            </DashboardPage>
        </AppLayout>
    );
}
