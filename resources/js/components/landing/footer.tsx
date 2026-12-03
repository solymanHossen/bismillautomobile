import { Link, usePage } from '@inertiajs/react';
import { ArrowUp, Globe, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react';
import { BrandLogo } from './brand-logo';

interface SocialLinkItem {
    platform: string;
    label: string;
    url: string;
}

interface FooterSettings {
    description: string;
    location: string;
    proprietors: string;
    workshopPhone: string;
    rentalPhone: string;
    whatsappNumber: string;
    specialties: string[];
    copyright: string;
    youtubeChannelUrl?: string;
    socialLinks?: SocialLinkItem[];
}

function socialBrandClasses(platform: string): string {
    switch (platform.toLowerCase()) {
        case 'facebook':
            return 'bg-[#1877F2]/12 text-[#1877F2] hover:bg-[#1877F2] hover:text-white hover:shadow-[#1877F2]/30';
        case 'youtube':
            return 'bg-[#FF0000]/12 text-[#FF0000] hover:bg-[#FF0000] hover:text-white hover:shadow-[#FF0000]/30';
        case 'instagram':
            return 'bg-[#E4405F]/12 text-[#E4405F] hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white hover:shadow-[#E4405F]/30';
        case 'whatsapp':
            return 'bg-[#25D366]/15 text-[#16A34A] hover:bg-[#25D366] hover:text-white hover:shadow-[#25D366]/30 dark:text-[#25D366]';
        case 'linkedin':
            return 'bg-[#0A66C2]/12 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white hover:shadow-[#0A66C2]/30';
        case 'tiktok':
        case 'x':
            return 'bg-foreground/10 text-foreground hover:bg-foreground hover:text-background hover:shadow-foreground/20';
        default:
            return 'bg-primary/12 text-primary hover:bg-primary hover:text-primary-foreground hover:shadow-primary/30';
    }
}

function SocialPlatformIcon({ platform }: { platform: string }) {
    switch (platform.toLowerCase()) {
        case 'facebook':
            return (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M13.5 9H16l.5-3h-3V4.5c0-.9.3-1.5 1.5-1.5H16.5V.2C16.1.1 15 0 13.7 0 10.9 0 9 1.7 9 4.7V6H6v3h3v9h4.5V9z" />
                </svg>
            );
        case 'youtube':
            return <Youtube className="h-4 w-4" />;
        case 'instagram':
            return (
                <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-none stroke-current"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
            );
        case 'tiktok':
            return (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
                    <circle cx="4" cy="4" r="2" />
                </svg>
            );
        case 'x':
            return (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
            );
        case 'whatsapp':
            return <MessageCircle className="h-4 w-4" />;
        default:
            return <Globe className="h-4 w-4" />;
    }
}

const DEFAULT_FOOTER_SETTINGS: FooterSettings = {
    description: 'Flagship dual-division automotive care in Porabari Bazar, Gazipur — master workshop servicing & Sky Net Rent A Car.',
    location: 'Porabari Bazar, Gazipur',
    proprietors: 'Md. Arif Billah & Md. Foysal Ahmed',
    workshopPhone: '01723-955460',
    rentalPhone: '01946-949100',
    whatsappNumber: '8801723955460',
    specialties: ['Dent & Chassis', 'Oven Bake Paint', 'Engine Diagnostics', 'Gearbox Rebuild', 'Wash & Detailing'],
    copyright: 'Bismillah Automobile & Sky Net Rent A Car. All rights reserved.',
};

function toTelHref(phone: string): string {
    const digits = phone.replace(/[^0-9]/g, '');
    if (digits.startsWith('880')) {
        return `tel:+${digits}`;
    }
    if (digits.startsWith('0')) {
        return `tel:+88${digits}`;
    }
    return `tel:${digits}`;
}

export function Footer() {
    const { siteSettings } = usePage<{ siteSettings?: FooterSettings }>().props;
    const settings = { ...DEFAULT_FOOTER_SETTINGS, ...siteSettings };
    const whatsappDigits = settings.whatsappNumber.replace(/[^0-9]/g, '') || '8801723955460';
    const explore = [
        { label: 'Workshop services', href: '/services' },
        { label: 'Rent a car', href: '/rent-car' },
        { label: 'Auto parts', href: '/products' },
        { label: 'About us', href: '/about' },
        { label: 'Contact', href: '/contact' },
        { label: 'Privacy policy', href: '/privacy-policy' },
        { label: 'My account', href: '/my-account' },
    ];
    const focus = 'focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4';
    const scrollToTop = () =>
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    return (
        <footer aria-label="Site footer" className="bg-secondary/80 text-foreground border-primary/60 border-t-2 font-sans">
            <div className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:px-8">
                <div className="grid grid-cols-1 items-start gap-10 pb-10 sm:grid-cols-2 xl:grid-cols-12 xl:gap-10">
                    <div className="border-border/90 border-b pb-8 sm:border-b-0 sm:pb-0 xl:col-span-4 xl:self-stretch xl:border-r xl:pr-8">
                        <Link href="/" aria-label="Bismillah Automobile home" className={`inline-flex min-h-11 items-center rounded-lg ${focus}`}>
                            <BrandLogo />
                        </Link>
                        <p className="text-muted-foreground mt-5 max-w-sm text-base leading-7">{settings.description}</p>
                        <p className="mt-4 flex items-start gap-2 text-sm leading-6 font-semibold">
                            <MapPin className="text-primary mt-1 size-4 shrink-0" aria-hidden="true" />
                            {settings.location}
                        </p>
                        {settings.proprietors && <p className="text-muted-foreground mt-2 text-sm leading-6">Proprietors: {settings.proprietors}</p>}
                        {settings.socialLinks && settings.socialLinks.length > 0 && (
                            <div className="mt-5 flex flex-wrap gap-2">
                                {settings.socialLinks.map((social, index) => (
                                    <a
                                        key={`${social.platform}-${index}`}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        className={`flex size-11 items-center justify-center rounded-xl transition-colors motion-reduce:transition-none ${focus} ${socialBrandClasses(social.platform)}`}
                                    >
                                        <SocialPlatformIcon platform={social.platform} />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="border-border/90 grid grid-cols-2 gap-5 border-b pb-8 sm:border-b-0 sm:border-l sm:pb-0 sm:pl-8 xl:col-span-4 xl:border-l-0 xl:pl-0">
                        <nav aria-labelledby="footer-explore-heading">
                            <h2 id="footer-explore-heading" className="mb-3 text-sm font-extrabold">
                                Explore
                            </h2>
                            <ul className="text-muted-foreground space-y-1 text-sm">
                                {explore.map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className={`hover:text-primary flex min-h-11 items-center rounded-lg leading-6 ${focus}`}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                        <nav aria-labelledby="footer-specialties-heading">
                            <h2 id="footer-specialties-heading" className="mb-3 text-sm font-extrabold">
                                Specialties
                            </h2>
                            <ul className="text-muted-foreground space-y-1 text-sm">
                                {settings.specialties.map((item, index) => (
                                    <li key={`${item}-${index}`}>
                                        <Link
                                            href="/services"
                                            className={`hover:text-primary flex min-h-11 items-center rounded-lg leading-6 ${focus}`}
                                        >
                                            {item}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </div>
                    <div className="bg-card border-border/90 rounded-3xl border p-5 shadow-xs sm:col-span-2 sm:p-6 xl:col-span-4">
                        <h2 className="text-lg font-extrabold">Talk to our team</h2>
                        <p className="text-muted-foreground mt-2 mb-5 text-sm leading-6">Contact the workshop or plan your next journey.</p>
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                            {[
                                { label: 'Workshop', phone: settings.workshopPhone },
                                { label: 'Car rental', phone: settings.rentalPhone },
                            ].map((item) => (
                                <a
                                    key={item.label}
                                    href={toTelHref(item.phone)}
                                    className={`bg-muted/60 hover:bg-primary/7 flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl px-4 py-3 ${focus}`}
                                >
                                    <span className="text-muted-foreground text-sm">{item.label}</span>
                                    <span className="flex items-center gap-2 text-sm font-bold tabular-nums">
                                        <Phone className="text-primary size-4" aria-hidden="true" />
                                        {item.phone}
                                    </span>
                                </a>
                            ))}
                            <a
                                href={`https://wa.me/${whatsappDigits}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600/10 px-4 py-3 text-sm font-bold text-emerald-800 dark:text-emerald-300 ${focus}`}
                            >
                                <MessageCircle className="size-4" aria-hidden="true" />
                                Chat on WhatsApp
                            </a>
                            {settings.youtubeChannelUrl && (
                                <a
                                    href={settings.youtubeChannelUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`bg-primary/7 text-primary flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${focus}`}
                                >
                                    <Youtube className="size-4" aria-hidden="true" />
                                    Watch on YouTube
                                </a>
                            )}
                        </div>
                    </div>
                </div>
                <div className="text-muted-foreground border-border/90 flex flex-col items-start justify-between gap-4 border-t pt-6 pr-16 text-sm leading-6 sm:flex-row sm:items-center sm:pr-20">
                    <p>
                        © {new Date().getFullYear()} {settings.copyright}
                    </p>
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className={`hover:text-primary inline-flex min-h-11 shrink-0 items-center gap-3 rounded-lg text-sm font-semibold ${focus}`}
                    >
                        Back to top
                        <span className="bg-card flex size-11 items-center justify-center rounded-full" aria-hidden="true">
                            <ArrowUp className="size-4" />
                        </span>
                    </button>
                </div>
            </div>
        </footer>
    );
}
