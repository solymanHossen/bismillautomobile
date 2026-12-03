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

    const rowClass =
        'group bg-muted/30 hover:bg-muted/65 focus-visible:ring-ring flex min-h-20 w-full items-center gap-3 rounded-2xl border border-border/60 p-3 text-left outline-none transition-colors focus-visible:ring-2 motion-reduce:transition-none';
    const navigationClass =
        'group hover:bg-muted/65 focus-visible:ring-ring flex min-h-20 w-full items-center gap-3 rounded-xl px-3 py-3 text-left outline-none transition-colors focus-visible:ring-2 motion-reduce:transition-none';

    return (
        <div className="automobile-contact fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 sm:right-[max(1.5rem,env(safe-area-inset-right))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        aria-label={open ? 'Close contact menu' : 'Open quick contact menu'}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring flex size-13 items-center justify-center rounded-2xl border border-white/15 shadow-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none sm:size-14"
                    >
                        {open ? <X className="size-5" aria-hidden="true" /> : <MessageCircle className="size-5" aria-hidden="true" />}
                    </button>
                </PopoverTrigger>
                <PopoverContent
                    side="top"
                    align="end"
                    sideOffset={12}
                    collisionPadding={12}
                    aria-label="Contact Bismillah Automobile"
                    style={{ maxHeight: 'min(var(--radix-popover-content-available-height), calc(100dvh - 1.5rem))' }}
                    className="automobile-contact border-border/90 bg-card z-50 w-[380px] max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-3xl border p-0 shadow-xl"
                >
                    <div className="bg-card border-border/70 border-t-primary sticky top-0 z-10 border-t-2 border-b px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                            <BrandLogo className="gap-2 [&_img]:h-8" />
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close contact panel"
                                className="bg-muted/70 text-muted-foreground hover:text-foreground focus-visible:ring-ring flex size-11 shrink-0 items-center justify-center rounded-xl outline-none focus-visible:ring-2"
                            >
                                <X className="size-5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                    <div className="p-3">
                        <h2 className="px-1 pt-1 pb-3 text-base font-extrabold">How can we help?</h2>
                        <div className="space-y-2">
                            <a
                                href={`https://wa.me/${whatsappDigits}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpen(false)}
                                className={rowClass}
                            >
                                <span
                                    className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"
                                    aria-hidden="true"
                                >
                                    <MessageCircle className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="text-foreground block text-base leading-6 font-bold">Chat on WhatsApp</span>
                                    <span className="text-muted-foreground mt-0.5 block text-sm leading-5">Ask about parts, service or rentals</span>
                                </span>
                                <ArrowUpRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                            </a>
                            <a href={toTelHref(workshopPhone)} onClick={() => setOpen(false)} className={rowClass}>
                                <span
                                    className="bg-primary/7 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl"
                                    aria-hidden="true"
                                >
                                    <Phone className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="text-foreground block text-base leading-6 font-bold break-words tabular-nums">
                                        Call {workshopPhone}
                                    </span>
                                    <span className="text-muted-foreground mt-0.5 block text-sm leading-5">Speak with our workshop team</span>
                                </span>
                                <ArrowUpRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                            </a>
                        </div>
                        <div className="border-border/70 mt-4 border-t pt-3">
                            <p className="text-muted-foreground px-3 pb-1 text-xs leading-5 font-bold tracking-[0.08em] uppercase">
                                Services &amp; location
                            </p>
                            <Link href="/services" onClick={() => setOpen(false)} className={navigationClass}>
                                <span
                                    className="bg-primary/7 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl"
                                    aria-hidden="true"
                                >
                                    <CalendarCheck2 className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="text-foreground block text-sm leading-6 font-bold">Workshop services</span>
                                    <span className="text-muted-foreground block text-sm leading-5">Explore services &amp; booking</span>
                                </span>
                                <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                            </Link>
                            <Link href="/rent-car" onClick={() => setOpen(false)} className={navigationClass}>
                                <span
                                    className="bg-primary/7 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl"
                                    aria-hidden="true"
                                >
                                    <Car className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="text-foreground block text-sm leading-6 font-bold">Rent a car</span>
                                    <span className="text-muted-foreground block text-sm leading-5">Private Car, Noah &amp; HiAce</span>
                                </span>
                                <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                            </Link>
                            <button type="button" onClick={handleGoToLocation} className={navigationClass}>
                                <span
                                    className="bg-primary/7 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl"
                                    aria-hidden="true"
                                >
                                    <MapPin className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="text-foreground block text-sm leading-6 font-bold break-words">{location}</span>
                                    <span className="text-muted-foreground block text-sm leading-5">Workshop details &amp; contacts</span>
                                </span>
                                <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
