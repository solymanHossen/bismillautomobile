import { BookingProcessStepper } from '@/components/booking/booking-process-stepper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WORKSHOP_SERVICES, type ServiceDetail } from '@/data/services';
import { type SharedData } from '@/types';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Activity, ArrowRight, Check, CheckCircle2, Copy, Loader2, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState, type ComponentProps } from 'react';
import { toast } from 'sonner';

interface QuickBookingModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialMode?: 'workshop' | 'rental';
    initialPreset?: string;
    services?: ServiceDetail[];
    onCloseAutoFocus?: ComponentProps<typeof DialogContent>['onCloseAutoFocus'];
}

interface BookingSuccessPayload {
    reference_code: string;
    full_name: string;
    division: 'workshop' | 'rental' | string;
    service_or_vehicle: string;
    vehicle_model_or_pickup?: string | null;
    preferred_date?: string | null;
    phone: string;
    status?: string;
    track_url?: string;
}

const DEFAULT_RENTAL_CATEGORIES = ['Private Car', 'Noah Microbus', 'HiAce Van', 'SUV'];
const EXTRA_RENTAL_PACKAGES = ['Dhaka Airport Transfer', 'Outstation Tour Package'];

export function openQuickBooking(mode: 'workshop' | 'rental' = 'workshop', preset?: string) {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('open-quick-booking', { detail: { mode, preset } }));
    }
}

export function QuickBookingModal({
    open,
    onOpenChange,
    initialMode = 'workshop',
    initialPreset,
    services = WORKSHOP_SERVICES,
    onCloseAutoFocus,
}: QuickBookingModalProps) {
    const { auth, rentCarCategories } = usePage<SharedData & { rentCarCategories?: string[] }>().props;
    const user = auth?.user;

    const rentalOptions = useMemo(() => {
        const base = rentCarCategories && rentCarCategories.length > 0 ? rentCarCategories : DEFAULT_RENTAL_CATEGORIES;
        return Array.from(new Set([...base, ...EXTRA_RENTAL_PACKAGES]));
    }, [rentCarCategories]);

    const workshopOptions = useMemo(() => services.map((s) => s.title), [services]);

    const [confirmed, setConfirmed] = useState<BookingSuccessPayload | null>(null);
    const [copiedRef, setCopiedRef] = useState(false);

    const form = useForm({
        division: initialMode as 'workshop' | 'rental',
        service_or_vehicle:
            initialPreset || (initialMode === 'rental' ? (rentalOptions[0] ?? 'Private Car') : (workshopOptions[0] ?? 'Dent Removal & Chassis')),
        full_name: user?.name ?? '',
        phone: user?.phone ?? '',
        email: user?.email ?? '',
        vehicle_model_or_pickup: '',
        preferred_date: '',
        notes: '',
    });

    // Always pre-fill logged-in user's details by default when opening the modal
    useEffect(() => {
        if (!open) return;
        setConfirmed(null);
        setCopiedRef(false);
        const defaultService =
            initialMode === 'rental' ? (rentalOptions[0] ?? 'Private Car') : (workshopOptions[0] ?? 'Dent Removal & Chassis');
        form.setData({
            division: initialMode,
            service_or_vehicle: initialPreset || defaultService,
            full_name: user?.name ?? '',
            phone: user?.phone ?? '',
            email: user?.email ?? '',
            vehicle_model_or_pickup: '',
            preferred_date: '',
            notes: '',
        });
        form.clearErrors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, initialMode, initialPreset, user?.id, user?.name, user?.phone, user?.email]);

    const currentOptions = form.data.division === 'rental' ? rentalOptions : workshopOptions;
    const activeOptions = currentOptions.includes(form.data.service_or_vehicle)
        ? currentOptions
        : [form.data.service_or_vehicle, ...currentOptions];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/bookings', {
            preserveScroll: true,
            onSuccess: (page) => {
                const flash = (page.props as { flash?: { bookingSuccess?: BookingSuccessPayload } }).flash;
                if (flash?.bookingSuccess) {
                    setConfirmed(flash.bookingSuccess);
                } else {
                    onOpenChange(false);
                }
                form.reset('vehicle_model_or_pickup', 'preferred_date', 'notes');
            },
            onError: (errors) => {
                const first = Object.values(errors)[0];
                if (first) toast.error(String(first));
            },
        });
    };

    const copyReference = (code: string) => {
        navigator.clipboard?.writeText(code);
        setCopiedRef(true);
        toast.success(`Copied ${code}`);
        window.setTimeout(() => setCopiedRef(false), 2000);
    };

    const isRental = form.data.division === 'rental';
    const trackUrl =
        confirmed?.track_url ||
        `/my-account?tab=${confirmed?.division === 'rental' ? 'rentals' : 'requests'}${confirmed?.reference_code ? `&highlight=${encodeURIComponent(confirmed.reference_code)}` : ''}`;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-2xl sm:p-7" onCloseAutoFocus={onCloseAutoFocus}>
                {confirmed ? (
                    <div className="space-y-5 py-2">
                        <div className="space-y-2 text-center">
                            <div className="bg-primary/10 text-primary mx-auto flex h-14 w-14 items-center justify-center rounded-full">
                                <CheckCircle2 className="h-8 w-8" />
                            </div>
                            <div className="flex items-center justify-center gap-2">
                                <Badge variant="outline" className="font-mono text-xs font-bold">
                                    Ref: {confirmed.reference_code}
                                </Badge>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => copyReference(confirmed.reference_code)}
                                    className="text-muted-foreground hover:text-foreground h-7 gap-1 rounded-full px-2.5 text-xs"
                                >
                                    {copiedRef ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                    <span>{copiedRef ? 'Copied' : 'Copy'}</span>
                                </Button>
                            </div>
                            <DialogTitle className="text-xl font-extrabold">Booking Request Received!</DialogTitle>
                            <DialogDescription className="text-sm">
                                Thank you, <strong className="text-foreground">{confirmed.full_name}</strong>. Your{' '}
                                <strong className="text-foreground">{confirmed.service_or_vehicle}</strong> request is now live in your account.
                            </DialogDescription>
                        </div>

                        <div className="border-border/80 bg-muted/30 rounded-2xl border p-4">
                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-foreground inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase">
                                    <Activity className="text-primary h-3.5 w-3.5" />
                                    Live Booking Process
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                    Tracking Active
                                </span>
                            </div>
                            <BookingProcessStepper
                                kind={confirmed.division === 'rental' ? 'rental' : 'workshop'}
                                status={confirmed.status || 'pending'}
                                compact
                            />
                        </div>

                        <div className="border-border bg-muted/35 space-y-1.5 rounded-xl border p-3.5 text-left text-xs">
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground">Division</span>
                                <span className="font-semibold capitalize">
                                    {confirmed.division === 'rental' ? 'Sky Net Rent A Car' : 'Workshop Service'}
                                </span>
                            </div>
                            {confirmed.vehicle_model_or_pickup && (
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">
                                        {confirmed.division === 'rental' ? 'Route / Pickup' : 'Vehicle'}
                                    </span>
                                    <span className="text-right font-semibold">{confirmed.vehicle_model_or_pickup}</span>
                                </div>
                            )}
                            {confirmed.preferred_date && (
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Preferred Date</span>
                                    <span className="font-semibold">{confirmed.preferred_date}</span>
                                </div>
                            )}
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground">Mobile</span>
                                <span className="font-mono font-semibold">{confirmed.phone}</span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                            <Button asChild className="h-11 gap-2 rounded-full px-6 font-bold shadow-none">
                                <Link href={trackUrl} onClick={() => onOpenChange(false)}>
                                    <Activity className="h-4 w-4" />
                                    <span>Track Live Progress</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                className="h-11 rounded-full px-5 font-semibold"
                                onClick={() => onOpenChange(false)}
                            >
                                Done
                            </Button>
                        </div>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold">
                                {isRental ? 'Book Sky Net Rent A Car' : 'Book Workshop Service'}
                            </DialogTitle>
                            <DialogDescription>
                                Submit your booking in seconds — our Porabari Bazar team will confirm shortly.
                            </DialogDescription>
                        </DialogHeader>

                        {user && (
                            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-2 text-xs text-emerald-800 dark:text-emerald-300">
                                <span className="inline-flex items-center gap-2 font-semibold">
                                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                    <span>
                                        Booking as <strong>{user.name}</strong> · Live status will appear in My Account
                                    </span>
                                </span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>{isRental ? 'Select Vehicle Category' : 'Select Service'}</Label>
                                <Select
                                    value={form.data.service_or_vehicle}
                                    onValueChange={(v) => form.setData('service_or_vehicle', v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {activeOptions.map((opt) => (
                                            <SelectItem key={opt} value={opt}>
                                                {opt}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="qb_name">Full Name</Label>
                                    <Input
                                        id="qb_name"
                                        required
                                        value={form.data.full_name}
                                        onChange={(e) => form.setData('full_name', e.target.value)}
                                        placeholder="Your full name"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="qb_phone">Mobile Number</Label>
                                    <Input
                                        id="qb_phone"
                                        required
                                        value={form.data.phone}
                                        onChange={(e) => form.setData('phone', e.target.value)}
                                        placeholder="017XXXXXXXX"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="qb_pickup">
                                        {isRental ? 'Pickup & Destination' : 'Vehicle Model (Optional)'}
                                    </Label>
                                    <Input
                                        id="qb_pickup"
                                        value={form.data.vehicle_model_or_pickup}
                                        onChange={(e) => form.setData('vehicle_model_or_pickup', e.target.value)}
                                        placeholder={isRental ? 'e.g. Gazipur to Dhaka Airport' : 'e.g. Toyota Premio 2016'}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Preferred Date</Label>
                                    <DatePicker
                                        value={form.data.preferred_date}
                                        onChange={(val) => form.setData('preferred_date', val)}
                                        placeholder="Select date"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="qb_notes">Notes (Optional)</Label>
                                <textarea
                                    id="qb_notes"
                                    rows={2}
                                    value={form.data.notes}
                                    onChange={(e) => form.setData('notes', e.target.value)}
                                    placeholder="Any special requirements or details..."
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                />
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
                                    <ShieldCheck className="text-primary h-3.5 w-3.5" />
                                    Instant Admin Dispatch
                                </span>
                                <Button type="submit" disabled={form.processing} className="gap-1.5 rounded-full px-6 font-bold">
                                    {form.processing ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Submitting...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Confirm Booking</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
