import { router } from '@inertiajs/react';
import { ArrowUpRight, CalendarCheck2, ChevronRight, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { BrandLogo } from './brand-logo';

interface FloatingContactWidgetProps {
    onSelectBookingMode?: (mode: 'workshop' | 'rental', preset?: string) => void;
}

export function FloatingContactWidget({ onSelectBookingMode }: FloatingContactWidgetProps) {
    const [open, setOpen] = useState(false);

    const handleGoToBooking = () => {
        setOpen(false);
        onSelectBookingMode?.('workshop');
        const el = document.getElementById('booking');
        if (el) {
            const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: y, behavior: 'smooth' });
        } else {
            router.visit('/#booking');
        }
    };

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
                    className="w-[332px] overflow-hidden rounded-3xl border border-border/60 bg-card/95 p-0 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.22)] ring-1 ring-black/5 backdrop-blur-xl sm:w-[356px] dark:ring-white/10"
                >
                    {/* Header with Project Logo */}
                    <div className="relative overflow-hidden border-b border-border/50 bg-gradient-to-br from-muted/50 via-card to-primary/[0.06] px-4 py-3.5">
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary via-primary/60 to-transparent" />
                        <div
                            className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-60 blur-2xl"
                            style={{
                                background: 'color-mix(in oklch, var(--primary) 18%, transparent)',
                            }}
                        />
                        <div className="relative flex items-center justify-between gap-3">
                            <BrandLogo className="origin-left scale-[0.84]" />
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close contact menu"
                                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-background/80 text-muted-foreground ring-1 ring-border/60 transition-all duration-200 hover:bg-background hover:text-foreground hover:ring-border"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Quick Contact Actions */}
                    <div className="space-y-2.5 p-3">
                        <div className="space-y-2">
                            <a
                                href="https://wa.me/8801723955460"
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setOpen(false)}
                                className="group flex items-center gap-3.5 rounded-2xl border border-border/50 bg-background/70 p-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/30 hover:bg-emerald-500/[0.06] hover:shadow-sm"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-500/25 transition-transform duration-200 group-hover:scale-105">
                                    <MessageCircle className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold tracking-tight text-foreground">
                                        Chat on WhatsApp
                                    </p>
                                    <p className="text-[11px] font-medium text-muted-foreground">
                                        Instant reply for parts, service &amp; quotes
                                    </p>
                                </div>
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 transition-all duration-200 group-hover:bg-emerald-500 group-hover:text-white">
                                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </div>
                            </a>

                            <a
                                href="tel:+8801723955460"
                                onClick={() => setOpen(false)}
                                className="group flex items-center gap-3.5 rounded-2xl border border-border/50 bg-background/70 p-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-primary/[0.05] hover:shadow-sm"
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 transition-transform duration-200 group-hover:scale-105">
                                    <Phone className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold tracking-tight text-foreground">
                                        Call <span className="font-mono">01723-955460</span>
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

                        <div className="rounded-2xl bg-muted/40 p-1.5 ring-1 ring-border/40">
                            <button
                                type="button"
                                onClick={handleGoToBooking}
                                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-all duration-200 hover:bg-background hover:shadow-2xs"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background text-primary ring-1 ring-border/60 transition-colors group-hover:bg-primary/10 group-hover:ring-primary/20">
                                    <CalendarCheck2 className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-foreground">Book Service or Rent Car</p>
                                    <p className="text-[11px] text-muted-foreground">Open quick online booking form</p>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground" />
                            </button>

                            <Separator className="my-1 bg-border/40" />

                            <button
                                type="button"
                                onClick={handleGoToLocation}
                                className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-all duration-200 hover:bg-background hover:shadow-2xs"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background text-primary ring-1 ring-border/60 transition-colors group-hover:bg-primary/10 group-hover:ring-primary/20">
                                    <MapPin className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-foreground">Porabari Bazar, Gazipur</p>
                                    <p className="text-[11px] text-muted-foreground">View workshop map &amp; hours</p>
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
