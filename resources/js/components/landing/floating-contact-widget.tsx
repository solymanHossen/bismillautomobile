import { router } from '@inertiajs/react';
import { CalendarCheck2, MapPin, MessageCircle, Phone, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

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
                    className="w-80 overflow-hidden rounded-2xl border border-border/70 bg-card p-0 shadow-2xl sm:w-[340px]"
                >
                    {/* Header */}
                    <div className="relative overflow-hidden border-b border-border/60 bg-muted/40 px-4 py-3.5">
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'radial-gradient(circle at 15% 20%, color-mix(in oklch, var(--primary) 10%, transparent) 0%, transparent 60%)',
                            }}
                        />
                        <div className="relative flex items-center justify-between gap-2">
                            <div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                    <p className="text-sm font-black tracking-tight text-foreground">
                                        Bismillah Automobile
                                    </p>
                                </div>
                                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                                    Direct Workshop, Parts &amp; Rental Support
                                </p>
                            </div>
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Sparkles className="h-4 w-4" />
                            </div>
                        </div>
                    </div>

                    {/* Quick Contact Actions */}
                    <div className="space-y-1.5 p-2.5">
                        <a
                            href="https://wa.me/8801723955460"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-emerald-500/10"
                        >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-xs">
                                <MessageCircle className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-foreground">Chat on WhatsApp</p>
                                <p className="text-[11px] font-medium text-muted-foreground">
                                    Instant reply for parts, service &amp; quotes
                                </p>
                            </div>
                        </a>

                        <a
                            href="tel:+8801723955460"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-primary/10"
                        >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Phone className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-foreground">
                                    Call <span className="font-mono">01723-955460</span>
                                </p>
                                <p className="text-[11px] font-medium text-muted-foreground">
                                    Speak directly with our workshop desk
                                </p>
                            </div>
                        </a>

                        <Separator className="my-1 bg-border/60" />

                        <button
                            type="button"
                            onClick={handleGoToBooking}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted/70"
                        >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                <CalendarCheck2 className="h-4 w-4 text-primary" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-foreground">Book Service or Rent Car</p>
                                <p className="text-[11px] text-muted-foreground">Open quick online booking form</p>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={handleGoToLocation}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-muted/70"
                        >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                <MapPin className="h-4 w-4 text-primary" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-foreground">Porabari Bazar, Gazipur</p>
                                <p className="text-[11px] text-muted-foreground">View workshop map &amp; hours</p>
                            </div>
                        </button>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
