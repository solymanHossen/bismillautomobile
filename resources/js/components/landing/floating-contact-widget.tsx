import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Link, router, usePage } from '@inertiajs/react';
import { ArrowUpRight, CalendarCheck2, Car, ChevronRight, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useState } from 'react';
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

export function FloatingContactWidget(props: FloatingContactWidgetProps) {
    void props;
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
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: y, behavior: reducedMotion ? 'instant' : 'smooth' });
        } else {
            router.visit('/#contact');
        }
    };

    return (
        <div className="automobile-contact fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 sm:right-[max(1.5rem,env(safe-area-inset-right))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        aria-label={open ? 'Close contact menu' : 'Open quick contact menu'}
                        className="group bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring relative flex h-13 w-13 cursor-pointer items-center justify-center rounded-2xl border border-white/15 shadow-lg transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:h-14 sm:w-14"
                    >
                        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <MessageCircle className="h-5 w-5" aria-hidden="true" />}
                    </button>
                </PopoverTrigger>

                <PopoverContent
                    side="top"
                    align="end"
                    sideOffset={12}
                    collisionPadding={12}
                    aria-label="Contact Bismillah Automobile"
                    style={{ maxHeight: 'min(var(--radix-popover-content-available-height), calc(100dvh - 1.5rem))' }}
                    className="automobile-contact border-border/80 bg-card z-50 w-[356px] max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl border p-0 shadow-xl"
                >
                    {/* Header with Project Logo */}
                    <div className="from-muted/40 via-card to-primary/[0.05] relative overflow-hidden bg-gradient-to-br px-4 py-3.5">
                        <div className="from-primary via-primary/60 pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r to-transparent" />
                        <div
                            className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-55 blur-2xl"
                            style={{
                                background: 'color-mix(in oklch, var(--primary) 16%, transparent)',
                            }}
                        />
                        <div className="relative flex items-center justify-between gap-3">
                            <BrandLogo className="gap-2 [&_img]:h-8" />
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close contact menu"
                                className="bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <X className="h-5 w-5" aria-hidden="true" />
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
                                className="group bg-background focus-visible:ring-ring flex items-center gap-3 rounded-xl p-3 shadow-xs transition-colors duration-200 hover:bg-emerald-500/[0.06] focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-105">
                                    <MessageCircle className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-foreground text-sm font-bold tracking-tight">Chat on WhatsApp</p>
                                    <p className="text-muted-foreground text-[11px] font-medium">Message us about parts, service &amp; quotes</p>
                                </div>
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 transition-all duration-200 group-hover:bg-emerald-500 group-hover:text-white">
                                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </div>
                            </a>

                            <a
                                href={toTelHref(workshopPhone)}
                                onClick={() => setOpen(false)}
                                className="group bg-background hover:bg-primary/[0.05] focus-visible:ring-ring flex items-center gap-3 rounded-xl p-3 shadow-xs transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105">
                                    <Phone className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-foreground text-sm font-bold tracking-tight">
                                        Call <span className="font-mono">{workshopPhone}</span>
                                    </p>
                                    <p className="text-muted-foreground text-[11px] font-medium">Speak directly with our workshop desk</p>
                                </div>
                                <div className="bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-200">
                                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </div>
                            </a>
                        </div>

                        <div className="bg-muted/40 space-y-1 rounded-2xl p-1.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]">
                            <Link
                                href="/services"
                                onClick={() => setOpen(false)}
                                className="group hover:bg-background focus-visible:ring-ring flex min-h-12 w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <div className="bg-background text-primary group-hover:bg-primary/10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-2xs transition-colors">
                                    <CalendarCheck2 className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-foreground text-xs font-bold">Book Workshop Service</p>
                                    <p className="text-muted-foreground text-[11px]">Explore services &amp; book online</p>
                                </div>
                                <ChevronRight className="text-muted-foreground/50 group-hover:text-foreground h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </Link>

                            <Link
                                href="/rent-car"
                                onClick={() => setOpen(false)}
                                className="group hover:bg-background focus-visible:ring-ring flex min-h-12 w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <div className="bg-background text-primary group-hover:bg-primary/10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-2xs transition-colors">
                                    <Car className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-foreground text-xs font-bold">Rent a Car</p>
                                    <p className="text-muted-foreground text-[11px]">Browse Private Car, Noah &amp; HiAce</p>
                                </div>
                                <ChevronRight className="text-muted-foreground/50 group-hover:text-foreground h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </Link>

                            <button
                                type="button"
                                onClick={handleGoToLocation}
                                className="group hover:bg-background focus-visible:ring-ring flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none"
                            >
                                <div className="bg-background text-primary group-hover:bg-primary/10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-2xs transition-colors">
                                    <MapPin className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-foreground text-xs font-bold">{location}</p>
                                    <p className="text-muted-foreground text-[11px]">View workshop details &amp; contacts</p>
                                </div>
                                <ChevronRight className="text-muted-foreground/50 group-hover:text-foreground h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
