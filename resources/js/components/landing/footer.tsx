import { Link, usePage } from '@inertiajs/react';
import { ArrowUp, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react';
import { BrandLogo } from './brand-logo';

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
