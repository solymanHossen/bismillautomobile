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
import { ArrowRight, Car, CheckCircle2, Loader2, ShieldCheck, Wrench } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

interface QuickBookingModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialMode?: 'workshop' | 'rental';
    initialPreset?: string;
    services?: ServiceDetail[];
}

interface BookingSuccessPayload {
    reference_code: string;
    full_name: string;
    division: string;
    service_or_vehicle: string;
    phone: string;
}

const RENTAL_OPTIONS = [
    'Private Car',
    'Noah Microbus',
    'HiAce Van',
    'SUV / Prado',
    'Dhaka Airport Transfer',
    'Outstation Tour Package',
];

export function QuickBookingModal({
    open,
    onOpenChange,
    initialMode = 'workshop',
    initialPreset,
    services = WORKSHOP_SERVICES,
}: QuickBookingModalProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;

    const workshopOptions = useMemo(
        () => services.map((s) => s.title),
        [services],
    );

    const [confirmed, setConfirmed] = useState<BookingSuccessPayload | null>(null);

    const form = useForm({
        division: initialMode as 'workshop' | 'rental',
        service_or_vehicle: initialPreset || (initialMode === 'rental' ? RENTAL_OPTIONS[0] : workshopOptions[0] ?? 'Dent Removal & Chassis'),
        full_name: user?.name ?? '',
        phone: user?.phone ?? '',
        email: user?.email ?? '',
        vehicle_model_or_pickup: '',
        preferred_date: '',
        notes: '',
    });

    useEffect(() => {
        if (!open) return;
        setConfirmed(null);
        const defaultService = initialMode === 'rental' ? RENTAL_OPTIONS[0] : (workshopOptions[0] ?? 'Dent Removal & Chassis');
        form.setData((prev) => ({
            ...prev,
            division: initialMode,
            service_or_vehicle: initialPreset || defaultService,
            full_name: prev.full_name || user?.name || '',
            phone: prev.phone || user?.phone || '',
            email: prev.email || user?.email || '',
        }));
        form.clearErrors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, initialMode, initialPreset]);

    const currentOptions = form.data.division === 'rental' ? RENTAL_OPTIONS : workshopOptions;
    const activeOptions = currentOptions.includes(form.data.service_or_vehicle)
        ? currentOptions
        : [form.data.service_or_vehicle, ...currentOptions];

    const switchMode = (mode: 'workshop' | 'rental') => {
        const nextDefault = mode === 'rental' ? RENTAL_OPTIONS[0] : (workshopOptions[0] ?? 'Dent Removal & Chassis');
        form.setData((prev) => ({
            ...prev,
            division: mode,
            service_or_vehicle: nextDefault,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/bookings', {
            preserveScroll: true,
            onSuccess: (page) => {
                const flash = (page.props as { flash?: { bookingSuccess?: BookingSuccessPayload } }).flash;
                if (flash?.bookingSuccess) {
                    setConfirmed(flash.bookingSuccess);
                } else {
                    toast.success('Booking submitted successfully!');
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-2xl sm:p-7">
                {confirmed ? (
                    <div className="space-y-5 py-4 text-center">
                        <div className="bg-primary/10 text-primary mx-auto flex h-14 w-14 items-center justify-center rounded-full">
                            <CheckCircle2 className="h-8 w-8" />
                        </div>
                        <div className="space-y-1.5">
                            <Badge variant="outline" className="font-mono text-xs font-bold">
                                Ref: {confirmed.reference_code}
                            </Badge>
                            <DialogTitle className="text-xl font-extrabold">Booking Request Received!</DialogTitle>
                            <DialogDescription className="text-sm">
                                Thank you, <strong className="text-foreground">{confirmed.full_name}</strong>. Your{' '}
                                <strong className="text-foreground">{confirmed.service_or_vehicle}</strong> request has been sent to our dispatch team.
                            </DialogDescription>
                        </div>

                        <div className="border-border bg-muted/40 rounded-xl border p-3.5 text-left text-xs space-y-1">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Division</span>
                                <span className="font-semibold capitalize">{confirmed.division}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Phone</span>
                                <span className="font-mono font-semibold">{confirmed.phone}</span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2.5">
                            {user && (
                                <Button asChild className="rounded-full px-5">
                                    <Link href="/my-account?tab=requests" onClick={() => onOpenChange(false)}>
                                        View in My Account
                                    </Link>
                                </Button>
                            )}
                            <Button type="button" variant="outline" className="rounded-full px-5" onClick={() => onOpenChange(false)}>
                                Done
                            </Button>
                        </div>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="text-xl font-extrabold">
                                {form.data.division === 'rental' ? 'Book Sky Net Rent A Car' : 'Book Workshop Service'}
                            </DialogTitle>
                            <DialogDescription>
                                Submit your booking in seconds — our Porabari Bazar team will confirm shortly.
                            </DialogDescription>
                        </DialogHeader>

                        {/* Division Switch */}
                        <div className="bg-muted grid grid-cols-2 gap-1.5 rounded-xl p-1">
                            <button
                                type="button"
                                onClick={() => switchMode('workshop')}
                                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-all ${
                                    form.data.division === 'workshop'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <Wrench className="h-3.5 w-3.5 text-primary" />
                                <span>Workshop Service</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => switchMode('rental')}
                                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-all ${
                                    form.data.division === 'rental'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <Car className="h-3.5 w-3.5 text-primary" />
                                <span>Rent A Car</span>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>{form.data.division === 'rental' ? 'Select Vehicle Category' : 'Select Service'}</Label>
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
                                        {form.data.division === 'rental' ? 'Pickup & Destination' : 'Vehicle Model (Optional)'}
                                    </Label>
                                    <Input
                                        id="qb_pickup"
                                        value={form.data.vehicle_model_or_pickup}
                                        onChange={(e) => form.setData('vehicle_model_or_pickup', e.target.value)}
                                        placeholder={
                                            form.data.division === 'rental'
                                                ? 'e.g. Gazipur to Dhaka Airport'
                                                : 'e.g. Toyota Premio 2016'
                                        }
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
                                <Button type="submit" disabled={form.processing} className="gap-1.5 rounded-full px-6">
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
