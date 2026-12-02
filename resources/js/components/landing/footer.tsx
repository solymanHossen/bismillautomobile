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
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    const settings = siteSettings ?? DEFAULT_FOOTER_SETTINGS;
    const whatsappDigits = settings.whatsappNumber.replace(/[^0-9]/g, '') || '8801723955460';

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="text-foreground border-border relative overflow-hidden border-t font-sans shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.12)] dark:shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.45)]">
            {/* Mostly White Background with Very Subtle Delicate Primary Gradient */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(180deg, var(--background) 0%, color-mix(in oklch, var(--primary) 1.6%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 18% 90%, color-mix(in oklch, var(--primary) 2.5%, transparent) 0%, transparent 45%), radial-gradient(circle at 86% 20%, color-mix(in oklch, var(--primary) 2%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-10 pb-12 text-left sm:grid-cols-2 lg:grid-cols-12">
                    {/* Brand & Location */}
                    <div className="space-y-4 lg:col-span-5">
                        <BrandLogo />
                        <p className="text-muted-foreground max-w-sm text-[13.5px] leading-relaxed">
                            {settings.description}
                        </p>
                        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
                                <MapPin className="text-primary h-3.5 w-3.5 shrink-0" />
                                {settings.location}
                            </span>
                            {settings.proprietors && (
                                <span className="text-muted-foreground/80">
                                    Proprietors: {settings.proprietors}
                                </span>
                            )}
                        </div>

                        {settings.socialLinks && settings.socialLinks.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2.5 pt-2">
                                {settings.socialLinks.map((social, idx) => (
                                    <a
                                        key={`${social.platform}-${idx}`}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={social.label}
                                        aria-label={social.label}
                                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-md ${socialBrandClasses(social.platform)}`}
                                    >
                                        <SocialPlatformIcon platform={social.platform} />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Quick Navigation */}
                    <div className="space-y-3 lg:col-span-2">
                        <h4 className="text-foreground text-[11px] font-bold tracking-[0.16em] uppercase">Explore</h4>
                        <ul className="text-muted-foreground space-y-2 text-[13px]">
                            <li>
                                <Link href="/services" className="hover:text-primary transition-colors">
                                    Workshop Services
                                </Link>
                            </li>
                            <li>
                                <Link href="/rent-car" className="hover:text-primary transition-colors">
                                    Rent a Car
                                </Link>
                            </li>
                            <li>
                                <Link href="/products" className="hover:text-primary transition-colors">
                                    Genuine Auto Parts
                                </Link>
                            </li>
                            <li>
                                <Link href="/about" className="hover:text-primary transition-colors">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="hover:text-primary transition-colors">
                                    Contact
                                </Link>
                            </li>
                            <li>
                                <Link href="/privacy-policy" className="hover:text-primary transition-colors">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/my-account" className="hover:text-primary transition-colors">
                                    My Account
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Workshop Specialties (Dynamic & Clickable) */}
                    <div className="space-y-3 lg:col-span-2">
                        <h4 className="text-foreground text-[11px] font-bold tracking-[0.16em] uppercase">Specialties</h4>
                        <ul className="text-muted-foreground space-y-2 text-[13px]">
                            {settings.specialties.map((item, idx) => (
                                <li key={idx}>
                                    <Link href="/services" className="hover:text-primary transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Borderless Shadow-Driven Direct Contact Card */}
                    <div className="lg:col-span-3">
                        <div className="bg-card/95 space-y-3 rounded-2xl p-4 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.06),0_2px_8px_-2px_rgba(0,0,0,0.03)] backdrop-blur-xl">
                            <h4 className="text-foreground text-[11px] font-bold tracking-[0.16em] uppercase">
                                Direct Desk
                            </h4>

                            <div className="space-y-2">
                                <a
                                    href={toTelHref(settings.workshopPhone)}
                                    className="bg-muted/40 hover:bg-primary/10 group flex items-center justify-between rounded-xl px-3 py-2 transition-colors"
                                >
                                    <span className="text-muted-foreground text-xs font-medium">Workshop</span>
                                    <span className="text-foreground group-hover:text-primary inline-flex items-center gap-1.5 font-mono text-xs font-bold transition-colors">
                                        <Phone className="text-primary h-3 w-3" />
                                        {settings.workshopPhone}
                                    </span>
                                </a>

                                <a
                                    href={toTelHref(settings.rentalPhone)}
                                    className="bg-muted/40 hover:bg-primary/10 group flex items-center justify-between rounded-xl px-3 py-2 transition-colors"
                                >
                                    <span className="text-muted-foreground text-xs font-medium">Car Rental</span>
                                    <span className="text-foreground group-hover:text-primary inline-flex items-center gap-1.5 font-mono text-xs font-bold transition-colors">
                                        <Phone className="text-primary h-3 w-3" />
                                        {settings.rentalPhone}
                                    </span>
                                </a>

                                <a
                                    href={`https://wa.me/${whatsappDigits}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500 hover:text-white dark:text-emerald-400"
                                >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                    <span>Chat on WhatsApp</span>
                                </a>

                                {settings.youtubeChannelUrl && (
                                    <a
                                        href={settings.youtubeChannelUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-1.5 rounded-xl bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-600 hover:text-white dark:text-red-400"
                                    >
                                        <Youtube className="h-3.5 w-3.5" />
                                        <span>Watch on YouTube</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Minimal Bottom Bar */}
                <div className="text-muted-foreground flex flex-col items-center justify-between gap-4 pt-6 text-xs sm:flex-row">
                    <p>
                        © {new Date().getFullYear()} {settings.copyright}
                    </p>
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className="group inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <span>Back to top</span>
                        <span className="bg-muted/70 text-foreground group-hover:bg-primary group-hover:text-primary-foreground flex h-7 w-7 items-center justify-center rounded-full shadow-2xs transition-all duration-200 group-hover:-translate-y-0.5">
                            <ArrowUp className="h-3.5 w-3.5" />
                        </span>
                    </button>
                </div>
            </div>
        </footer>
    );
}
