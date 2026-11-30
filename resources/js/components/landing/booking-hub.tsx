import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm, usePage } from '@inertiajs/react';
import { ArrowRight, Car, CheckCircle2, RotateCcw, ShieldCheck, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BookingHubProps {
    currentMode: 'workshop' | 'rental';
    presetSelection?: string;
    onModeChange: (mode: 'workshop' | 'rental') => void;
}

interface PageProps {
    flash?: {
        success?: boolean;
        booking?: {
            reference_code: string;
            full_name: string;
            division: string;
            service_or_vehicle: string;
            phone: string;
        };
    };
    [key: string]: unknown;
}

export function BookingHub({ currentMode, presetSelection, onModeChange }: BookingHubProps) {
    const { flash } = usePage<PageProps>().props;
    const [activeTab, setActiveTab] = useState<'workshop' | 'rental'>(currentMode);

    const { data, setData, post, processing, reset } = useForm({
        division: currentMode,
        service_or_vehicle: presetSelection || 'Dent Removal & Chassis',
        full_name: '',
        phone: '',
        email: '',
        vehicle_model_or_pickup: '',
        preferred_date: '',
        notes: '',
    });

    useEffect(() => {
        setActiveTab(currentMode);
        setData('division', currentMode);
        if (presetSelection) {
            setData('service_or_vehicle', presetSelection);
        } else {
            setData('service_or_vehicle', currentMode === 'workshop' ? 'Dent Removal & Chassis' : 'Private Car');
        }
    }, [currentMode, presetSelection, setData]);

    const handleTabChange = (mode: 'workshop' | 'rental') => {
        setActiveTab(mode);
        onModeChange(mode);
        setData((prev) => ({
            ...prev,
            division: mode,
            service_or_vehicle: mode === 'workshop' ? 'Dent Removal & Chassis' : 'Private Car',
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/bookings', {
            preserveScroll: true,
        });
    };

    const workshopOptions = [
        'Dent Removal & Chassis',
        'Oven Bake Spray Painting',
        'Engine Diagnostics & Rebuild',
        'Gearbox & Transmission',
        'Car Wash & Detailing',
        'Genuine Spare Parts Service',
    ];

    const rentalOptions = [
        'Private Car (Toyota Sedan)',
        'Noah Microbus (7-8 Seater)',
        'HiAce Van (11-14 Seater)',
        'Dhaka Airport Transfer',
        'Outstation Tour Package',
    ];

    return (
        <section id="booking" className="bg-muted/40 text-foreground border-border border-b py-24 font-sans">
            <div className="mx-auto max-w-4xl px-4 sm:px-6">
                <div className="mx-auto mb-14 max-w-xl space-y-3 text-center">
                    <Badge variant="outline" className="bg-background border-border text-foreground px-3 py-1 font-semibold">
                        Instant Online Dispatch
                    </Badge>
                    <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">Schedule Service or Hire a Car</h2>
                    <p className="text-muted-foreground text-base leading-relaxed">
                        Your reservation is logged directly with our Porabari Bazar supervisor.
                    </p>
                </div>

                <Card className="border-border bg-card overflow-hidden shadow-xl">
                    <div className="space-y-8 p-6 sm:p-10">
                        <div className="bg-muted mx-auto flex max-w-md rounded-xl p-1.5">
                            <Button
                                type="button"
                                variant={activeTab === 'workshop' ? 'default' : 'ghost'}
                                onClick={() => handleTabChange('workshop')}
                                className={`h-10 flex-1 rounded-lg text-xs font-bold transition-all ${
                                    activeTab === 'workshop'
                                        ? 'bg-primary text-primary-foreground shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <Wrench className="mr-1.5 h-3.5 w-3.5" />
                                <span>Workshop Service</span>
                            </Button>
                            <Button
                                type="button"
                                variant={activeTab === 'rental' ? 'default' : 'ghost'}
                                onClick={() => handleTabChange('rental')}
                                className={`h-10 flex-1 rounded-lg text-xs font-bold transition-all ${
                                    activeTab === 'rental'
                                        ? 'bg-secondary text-secondary-foreground shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <Car className="mr-1.5 h-3.5 w-3.5" />
                                <span>Sky Net Rental</span>
                            </Button>
                        </div>

                        {flash?.success && flash?.booking ? (
                            <div className="space-y-6 py-8 text-center">
                                <div className="bg-primary/10 border-primary text-primary mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-sm">
                                    <CheckCircle2 className="h-8 w-8" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-card-foreground text-2xl font-bold">Booking Received, {flash.booking.full_name}</h3>
                                    <div className="text-muted-foreground text-xs">
                                        Reference ID: <strong className="text-primary font-mono text-sm">{flash.booking.reference_code}</strong>
                                    </div>
                                </div>
                                <p className="text-muted-foreground mx-auto max-w-md text-sm leading-relaxed">
                                    Our dispatch team at Porabari Bazar has logged your request for{' '}
                                    <strong>{flash.booking.service_or_vehicle}</strong>. We will ring you shortly on {flash.booking.phone}.
                                </p>
                                <div className="flex justify-center gap-3 pt-2">
                                    <Button variant="outline" onClick={() => reset()} className="border-border text-foreground">
                                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                                        <span>New Reservation</span>
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5 text-left">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="full_name" className="text-foreground text-xs font-semibold">
                                            Full Name *
                                        </Label>
                                        <Input
                                            id="full_name"
                                            type="text"
                                            required
                                            value={data.full_name}
                                            onChange={(e) => setData('full_name', e.target.value)}
                                            placeholder="Your Full Name"
                                            className="border-input bg-background"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="phone" className="text-foreground text-xs font-semibold">
                                            Phone Number *
                                        </Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            required
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            placeholder="+880 17XX-XXXXXX"
                                            className="border-input bg-background"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="service_or_vehicle" className="text-foreground text-xs font-semibold">
                                            {activeTab === 'workshop' ? 'Service Required *' : 'Vehicle Category *'}
                                        </Label>
                                        <select
                                            id="service_or_vehicle"
                                            value={data.service_or_vehicle}
                                            onChange={(e) => setData('service_or_vehicle', e.target.value)}
                                            className="border-input bg-background text-foreground focus-visible:ring-ring flex h-10 w-full cursor-pointer rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-hidden"
                                        >
                                            {activeTab === 'workshop'
                                                ? workshopOptions.map((opt) => (
                                                      <option key={opt} value={opt}>
                                                          {opt}
                                                      </option>
                                                  ))
                                                : rentalOptions.map((opt) => (
                                                      <option key={opt} value={opt}>
                                                          {opt}
                                                      </option>
                                                  ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="vehicle_model_or_pickup" className="text-foreground text-xs font-semibold">
                                            {activeTab === 'workshop' ? 'Vehicle Make & Year' : 'Destination / Route'}
                                        </Label>
                                        <Input
                                            id="vehicle_model_or_pickup"
                                            type="text"
                                            value={data.vehicle_model_or_pickup}
                                            onChange={(e) => setData('vehicle_model_or_pickup', e.target.value)}
                                            placeholder={
                                                activeTab === 'workshop' ? 'e.g. Toyota Premio 2018' : 'e.g. Gazipur to Dhaka Airport / Cox’s Bazar'
                                            }
                                            className="border-input bg-background"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="preferred_date" className="text-foreground text-xs font-semibold">
                                            Preferred Date & Time
                                        </Label>
                                        <Input
                                            id="preferred_date"
                                            type="text"
                                            value={data.preferred_date}
                                            onChange={(e) => setData('preferred_date', e.target.value)}
                                            placeholder="e.g. Tomorrow at 10:00 AM"
                                            className="border-input bg-background"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email" className="text-foreground text-xs font-semibold">
                                            Email Address (Optional)
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="email@example.com"
                                            className="border-input bg-background"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="notes" className="text-foreground text-xs font-semibold">
                                        Additional Notes / Symptoms
                                    </Label>
                                    <textarea
                                        id="notes"
                                        rows={2}
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        placeholder="Briefly describe the vehicle symptom or rental requirements..."
                                        className="border-input bg-background text-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-hidden"
                                    />
                                </div>

                                <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                        <ShieldCheck className="text-primary h-4 w-4" />
                                        <span>
                                            Direct call hotline:{' '}
                                            <a href="tel:+8801723955460" className="text-foreground font-mono font-bold hover:underline">
                                                01723-955460
                                            </a>
                                        </span>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className={`h-11 w-full cursor-pointer px-8 font-bold text-white shadow-sm sm:w-auto ${
                                            activeTab === 'workshop'
                                                ? 'bg-primary hover:bg-primary/90 shadow-primary/20'
                                                : 'bg-secondary hover:bg-secondary/90 shadow-secondary/20'
                                        }`}
                                    >
                                        <span>{processing ? 'Logging...' : 'Confirm Reservation'}</span>
                                        <ArrowRight className="ml-1.5 h-4 w-4" />
                                    </Button>
                                </div>
                            </form>
                        )}
                    </div>
                </Card>
            </div>
        </section>
    );
}
