import { Link, usePage } from '@inertiajs/react';
import { ArrowUp, ChevronRight, Globe, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react';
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
            return 'hover:border-[#1877F2]/60 hover:bg-[#1877F2] hover:text-white hover:shadow-[0_8px_20px_-6px_rgba(24,119,242,0.55)]';
        case 'youtube':
            return 'hover:border-[#FF0000]/60 hover:bg-[#FF0000] hover:text-white hover:shadow-[0_8px_20px_-6px_rgba(255,0,0,0.5)]';
        case 'instagram':
            return 'hover:border-[#E4405F]/60 hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white hover:shadow-[0_8px_20px_-6px_rgba(228,64,95,0.5)]';
        case 'whatsapp':
            return 'hover:border-[#25D366]/60 hover:bg-[#25D366] hover:text-[#07150d] hover:shadow-[0_8px_20px_-6px_rgba(37,211,102,0.45)]';
        case 'linkedin':
            return 'hover:border-[#0A66C2]/60 hover:bg-[#0A66C2] hover:text-white hover:shadow-[0_8px_20px_-6px_rgba(10,102,194,0.5)]';
        case 'tiktok':
        case 'x':
            return 'hover:border-white/50 hover:bg-[#f5f5f7] hover:text-[#1d1d1f] hover:shadow-[0_8px_20px_-6px_rgba(255,255,255,0.28)]';
        default:
            return 'hover:border-primary/60 hover:bg-primary hover:text-white hover:shadow-[0_8px_20px_-6px_rgba(217,35,46,0.5)]';
    }
}

function SocialPlatformIcon({ platform }: { platform: string }) {
    switch (platform.toLowerCase()) {
        case 'facebook':
            return (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden="true">
                    <path d="M13.5 9H16l.5-3h-3V4.5c0-.9.3-1.5 1.5-1.5H16.5V.2C16.1.1 15 0 13.7 0 10.9 0 9 1.7 9 4.7V6H6v3h3v9h4.5V9z" />
                </svg>
            );
        case 'youtube':
            return <Youtube className="h-[18px] w-[18px]" />;
        case 'instagram':
            return (
                <svg
                    viewBox="0 0 24 24"
                    className="h-[18px] w-[18px] fill-none stroke-current"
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
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.26 8.26 0 0 0 4.76 1.5V6.86a4.82 4.82 0 0 1-1-.17z" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden="true">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
                    <circle cx="4" cy="4" r="2" />
                </svg>
            );
        case 'x':
            return (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
            );
        case 'whatsapp':
            return <MessageCircle className="h-[18px] w-[18px]" />;
        default:
            return <Globe className="h-[18px] w-[18px]" />;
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
        { label: 'My account', href: '/my-account' },
    ];

    const focus = 'focus-visible:outline-2 focus-visible:outline-[#ff453a] focus-visible:outline-offset-2';
    const scrollToTop = () =>
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

    return (
        <footer
            aria-label="Site footer"
            className="relative overflow-hidden border-t border-white/[0.12] bg-gradient-to-b from-[#232428] via-[#1d1d20] to-[#18191c] font-sans text-[#f5f5f7]"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff453a]/65 to-transparent"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(255,255,255,0.09),transparent_70%),radial-gradient(ellipse_50%_60%_at_90%_100%,rgba(220,38,38,0.08),transparent_75%)]"
            />

            <div className="relative mx-auto max-w-7xl px-4 pt-9 pb-5 sm:px-6 sm:pt-11 sm:pb-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 pb-7 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
                    <div className="sm:col-span-2 lg:col-span-4 lg:pr-5">
                        <Link
                            href="/"
                            aria-label="Bismillah Automobile home"
                            className={`inline-flex items-center rounded-xl transition-opacity hover:opacity-90 ${focus}`}
                        >
                            <BrandLogo className="[&_img]:h-14 [&_img]:w-auto [&_img]:rounded-xl" />
                        </Link>
                        <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#c7c7cc]">{settings.description}</p>
                        {settings.proprietors && (
                            <p className="mt-2.5 text-sm font-medium text-[#a1a1a6]">
                                Proprietors: <span className="text-[#f5f5f7]">{settings.proprietors}</span>
                            </p>
                        )}
                        {settings.socialLinks && settings.socialLinks.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                {settings.socialLinks.map((social, index) => (
                                    <a
                                        key={`${social.platform}-${index}`}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        className={`flex size-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.07] text-[#e5e5ea] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 motion-reduce:transition-none ${focus} ${socialBrandClasses(social.platform)}`}
                                    >
                                        <SocialPlatformIcon platform={social.platform} />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-6 sm:col-span-2 lg:col-span-5 lg:gap-8">
                        <nav aria-labelledby="footer-explore-heading">
                            <h2 id="footer-explore-heading" className="mb-3.5 text-[15px] font-semibold tracking-[-0.01em] text-white">
                                Quick Links
                            </h2>
                            <ul className="space-y-2 text-[15px]">
                                {explore.map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className={`group inline-flex items-center gap-1.5 rounded py-0.5 font-medium text-[#c7c7cc] transition-colors hover:text-white ${focus}`}
                                        >
                                            <ChevronRight
                                                className="size-4 shrink-0 text-[#ff453a] transition-transform duration-150 group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                            <span>{item.label}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>

                        <nav aria-labelledby="footer-specialties-heading">
                            <h2 id="footer-specialties-heading" className="mb-3.5 text-[15px] font-semibold tracking-[-0.01em] text-white">
                                Our Specialties
                            </h2>
                            <ul className="space-y-2 text-[15px]">
                                {settings.specialties.map((item, index) => (
                                    <li key={`${item}-${index}`}>
                                        <Link
                                            href="/services"
                                            className={`group inline-flex items-center gap-1.5 rounded py-0.5 font-medium text-[#c7c7cc] transition-colors hover:text-white ${focus}`}
                                        >
                                            <ChevronRight
                                                className="size-4 shrink-0 text-[#ff453a] transition-transform duration-150 group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                            <span>{item}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                        <h2 className="mb-3.5 text-[15px] font-semibold tracking-[-0.01em] text-white">Contact</h2>
                        <div className="space-y-2 text-[15px]">
                            <a
                                href={toTelHref(settings.workshopPhone)}
                                className={`flex items-center gap-2 rounded py-0.5 text-[#d1d1d6] transition-colors hover:text-white ${focus}`}
                            >
                                <Phone className="size-4 shrink-0 text-[#ff453a]" aria-hidden="true" />
                                <span className="text-sm text-[#a1a1a6]">Workshop:</span>
                                <span className="font-semibold text-[#f5f5f7] tabular-nums">{settings.workshopPhone}</span>
                            </a>
                            <a
                                href={toTelHref(settings.rentalPhone)}
                                className={`flex items-center gap-2 rounded py-0.5 text-[#d1d1d6] transition-colors hover:text-white ${focus}`}
                            >
                                <Phone className="size-4 shrink-0 text-[#ff453a]" aria-hidden="true" />
                                <span className="text-sm text-[#a1a1a6]">Rental:</span>
                                <span className="font-semibold text-[#f5f5f7] tabular-nums">{settings.rentalPhone}</span>
                            </a>
                            <a
                                href={`https://wa.me/${whatsappDigits}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex items-center gap-2 rounded py-0.5 font-semibold text-[#30d158] transition-colors hover:text-[#5eead4] ${focus}`}
                            >
                                <MessageCircle className="size-4 shrink-0 text-[#30d158]" aria-hidden="true" />
                                <span>WhatsApp</span>
                            </a>
                            {settings.youtubeChannelUrl && (
                                <a
                                    href={settings.youtubeChannelUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center gap-2 rounded py-0.5 font-medium text-[#c7c7cc] transition-colors hover:text-white ${focus}`}
                                >
                                    <Youtube className="size-4 shrink-0 text-[#ff453a]" aria-hidden="true" />
                                    <span>YouTube Channel</span>
                                </a>
                            )}
                            <p className="flex items-start gap-2 pt-0.5 text-[#c7c7cc]">
                                <MapPin className="mt-1 size-4 shrink-0 text-[#ff453a]" aria-hidden="true" />
                                <span className="leading-snug">{settings.location}</span>
                            </p>
                        </div>

                        <div className="mt-4 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
                            <p className="text-[11px] font-bold tracking-[0.12em] text-[#ff6961] uppercase">Working Hours</p>
                            <p className="mt-0.5 text-sm font-semibold text-[#f5f5f7]">Open Daily: 8:00 AM – 9:00 PM</p>
                            <p className="text-[13px] text-[#c7c7cc]">24/7 Rental &amp; Hotline Support</p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col items-start justify-between gap-3 border-t border-white/[0.1] pt-4 pr-16 text-[13.5px] text-[#a1a1a6] sm:flex-row sm:items-center sm:pr-20">
                    <p>
                        © {new Date().getFullYear()} {settings.copyright}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                        <Link href="/privacy-policy" className={`rounded font-medium text-[#c7c7cc] transition-colors hover:text-white ${focus}`}>
                            Privacy Policy
                        </Link>
                        <span aria-hidden="true" className="text-white/25">
                            ·
                        </span>
                        <Link href="/contact" className={`rounded font-medium text-[#c7c7cc] transition-colors hover:text-white ${focus}`}>
                            Contact
                        </Link>
                        <button
                            type="button"
                            onClick={scrollToTop}
                            className={`ml-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-[13px] font-semibold text-[#f5f5f7] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md transition-colors hover:border-white/25 hover:bg-white/[0.15] ${focus}`}
                        >
                            Back to top
                            <ArrowUp className="size-3.5" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
}
