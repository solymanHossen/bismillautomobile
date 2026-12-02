import { Link, router, usePage } from '@inertiajs/react';
import { ArrowUpRight, CalendarCheck2, Car, ChevronRight, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { BrandLogo } from './brand-logo';

interface FloatingContactWidgetProps {
    onSelectBookingMode?: (mode: 'workshop' | 'rental', preset?: string) => void;
}

interface SiteSettingsProps {
    [key: string]: unknown;
    siteSettings?: {
        location?: string;
        workshopPhone?: string;
        whatsappNumber?: string;
    };
}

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

export function FloatingContactWidget({ onSelectBookingMode: _onSelectBookingMode }: FloatingContactWidgetProps) {
    const [open, setOpen] = useState(false);
    const { siteSettings } = usePage<SiteSettingsProps>().props;

    const workshopPhone = siteSettings?.workshopPhone || '01723-955460';
    const whatsappDigits = (siteSettings?.whatsappNumber || '8801723955460').replace(/[^0-9]/g, '');
    const location = siteSettings?.location || 'Porabari Bazar, Gazipur';

    const handleGoToLocation = () => {
        setOpen(false);
        const el = document.getElementById('contact');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        } else {
            router.visit('/#contact');
        }
    };

    return (
        <div className="fixed right-5 bottom-5 z-50 sm:right-6 sm:bottom-6">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        aria-label={open ? 'Close contact menu' : 'Open quick contact menu'}
                        className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_14px_32px_-6px_color-mix(in_oklch,var(--primary)_55%,transparent)] transition-all duration-300 hover:scale-105 hover:bg-primary/95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                        {open ? (
                            <X className="h-6 w-6 transition-transform duration-200" />
                        ) : (
                            <MessageCircle className="h-6 w-6 transition-transform duration-200 group-hover:scale-110" />
                        )}

                        {!open && (
                            <span className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-background bg-emerald-500" />
                            </span>
                        )}
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    side="top"
                    align="end"
                    sideOffset={14}
                    className="w-[336px] overflow-hidden rounded-3xl border-0 bg-card/95 p-0 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.22),0_4px_16px_-4px_rgba(0,0,0,0.08)] backdrop-blur-xl sm:w-[356px]"
                >
                    {/* Header with Project Logo */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-muted/40 via-card to-primary/[0.05] px-4 py-3.5">
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary via-primary/60 to-transparent" />
                        <div
                            className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-55 blur-2xl"
                            style={{
                                background: 'color-mix(in oklch, var(--primary) 16%, transparent)',
                            }}
                        />
                        <div className="relative flex items-center justify-between gap-3">
                            <BrandLogo className="origin-left scale-[0.84]" />
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close contact menu"
                                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-background/85 text-muted-foreground shadow-xs transition-all duration-200 hover:bg-background hover:text-foreground"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Borderless Shadow-Driven Quick Actions */}
                    <div className="space-y-2.5 p-3">
                        <div className="space-y-2">
                            <a
                                href={`https://wa.me/${whatsappDigits}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpen(false)}
                                className="group flex items-center gap-3.5 rounded-2xl bg-background/90 p-3 shadow-[0_4px_16px_-6px_rgba(0,0,0,0.07)] transition-all duration-300 hover:bg-emerald-500/[0.06] hover:shadow-[0_10px_24px_-8px_rgba(16,185,129,0.22)]"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-105">
                                    <MessageCircle className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold tracking-tight text-foreground">Chat on WhatsApp</p>
                                    <p className="text-[11px] font-medium text-muted-foreground">
                                        Instant reply for parts, service &amp; quotes
                                    </p>
                                </div>
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 transition-all duration-200 group-hover:bg-emerald-500 group-hover:text-white">
                                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </div>
                            </a>

                            <a
                                href={toTelHref(workshopPhone)}
                                onClick={() => setOpen(false)}
                                className="group flex items-center gap-3.5 rounded-2xl bg-background/90 p-3 shadow-[0_4px_16px_-6px_rgba(0,0,0,0.07)] transition-all duration-300 hover:bg-primary/[0.05] hover:shadow-[0_10px_24px_-8px_color-mix(in_oklch,var(--primary)_22%,transparent)]"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-105">
                                    <Phone className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold tracking-tight text-foreground">
                                        Call <span className="font-mono">{workshopPhone}</span>
                                    </p>
                                    <p className="text-[11px] font-medium text-muted-foreground">
                                        Speak directly with our workshop desk
                                    </p>
                                </div>
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
                                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </div>
                            </a>
                        </div>

                        <div className="space-y-1 rounded-2xl bg-muted/40 p-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
                            <Link
                                href="/services"
                                onClick={() => setOpen(false)}
                                className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-all duration-200 hover:bg-background hover:shadow-xs"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-2xs transition-colors group-hover:bg-primary/10">
                                    <CalendarCheck2 className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-foreground">Book Workshop Service</p>
                                    <p className="text-[11px] text-muted-foreground">Explore services &amp; book online</p>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
                            </Link>

                            <Link
                                href="/rent-car"
                                onClick={() => setOpen(false)}
                                className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-all duration-200 hover:bg-background hover:shadow-xs"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-2xs transition-colors group-hover:bg-primary/10">
                                    <Car className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-foreground">Rent a Car</p>
                                    <p className="text-[11px] text-muted-foreground">Browse Private Car, Noah &amp; HiAce</p>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
                            </Link>

                            <button
                                type="button"
                                onClick={handleGoToLocation}
                                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-all duration-200 hover:bg-background hover:shadow-xs"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-2xs transition-colors group-hover:bg-primary/10">
                                    <MapPin className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-foreground">{location}</p>
                                    <p className="text-[11px] text-muted-foreground">View workshop details &amp; contacts</p>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
                            </button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
