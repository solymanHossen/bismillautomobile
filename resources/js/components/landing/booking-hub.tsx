import { useState, useEffect } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Wrench, Car, Phone, CheckCircle2, RotateCcw, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    [key: string]: any;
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
            setData(
                'service_or_vehicle',
                currentMode === 'workshop' ? 'Dent Removal & Chassis' : 'Private Car'
            );
        }
    }, [currentMode, presetSelection]);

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
        <section id="booking" className="py-24 bg-slate-50/60 text-slate-900 border-b border-slate-200/80">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-xl mx-auto mb-14 space-y-3">
                    <Badge variant="outline" className="bg-white border-slate-200 text-slate-700 font-semibold px-3 py-1">
                        Instant Online Dispatch
                    </Badge>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 tracking-tight">
                        Schedule Service or Hire a Car
                    </h2>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Your reservation is logged directly with our Porabari Bazar supervisor.
                    </p>
                </div>

                <Card className="border-slate-200 bg-white shadow-xl overflow-hidden">
                    <div className="p-6 sm:p-10 space-y-8">
                        <div className="flex rounded-xl bg-slate-100 p-1.5 max-w-md mx-auto">
                            <Button
                                type="button"
                                variant={activeTab === 'workshop' ? 'default' : 'ghost'}
                                onClick={() => handleTabChange('workshop')}
                                className={`flex-1 h-10 font-bold text-xs rounded-lg transition-all ${
                                    activeTab === 'workshop'
                                        ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm'
                                        : 'text-slate-600 hover:text-slate-950'
                                }`}
                            >
                                <Wrench className="w-3.5 h-3.5 mr-1.5" />
                                <span>Workshop Service</span>
                            </Button>
                            <Button
                                type="button"
                                variant={activeTab === 'rental' ? 'default' : 'ghost'}
                                onClick={() => handleTabChange('rental')}
                                className={`flex-1 h-10 font-bold text-xs rounded-lg transition-all ${
                                    activeTab === 'rental'
                                        ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm'
                                        : 'text-slate-600 hover:text-slate-950'
                                }`}
                            >
                                <Car className="w-3.5 h-3.5 mr-1.5" />
                                <span>Sky Net Rental</span>
                            </Button>
                        </div>

                        {flash?.success && flash?.booking ? (
                            <div className="py-8 text-center space-y-6">
                                <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 mx-auto shadow-sm">
                                    <CheckCircle2 className="w-8 h-8" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-bold text-slate-950">
                                        Booking Received, {flash.booking.full_name}
                                    </h3>
                                    <div className="text-xs text-slate-500">
                                        Reference ID: <strong className="text-rose-600 font-mono text-sm">{flash.booking.reference_code}</strong>
                                    </div>
                                </div>
                                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                                    Our dispatch team at Porabari Bazar has logged your request for <strong>{flash.booking.service_or_vehicle}</strong>. We will ring you shortly on {flash.booking.phone}.
                                </p>
                                <div className="pt-2 flex justify-center gap-3">
                                    <Button
                                        variant="outline"
                                        onClick={() => reset()}
                                        className="border-slate-200 text-slate-700"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                                        <span>New Reservation</span>
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5 text-left">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="full_name" className="text-xs font-semibold text-slate-700">Full Name *</Label>
                                        <Input
                                            id="full_name"
                                            type="text"
                                            required
                                            value={data.full_name}
                                            onChange={(e) => setData('full_name', e.target.value)}
                                            placeholder="Your Full Name"
                                            className="border-slate-200 bg-white"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="phone" className="text-xs font-semibold text-slate-700">Phone Number *</Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            required
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            placeholder="+880 17XX-XXXXXX"
                                            className="border-slate-200 bg-white"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="service_or_vehicle" className="text-xs font-semibold text-slate-700">
                                            {activeTab === 'workshop' ? 'Service Required *' : 'Vehicle Category *'}
                                        </Label>
                                        <select
                                            id="service_or_vehicle"
                                            value={data.service_or_vehicle}
                                            onChange={(e) => setData('service_or_vehicle', e.target.value)}
                                            className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer"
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
                                        <Label htmlFor="vehicle_model_or_pickup" className="text-xs font-semibold text-slate-700">
                                            {activeTab === 'workshop' ? 'Vehicle Make & Year' : 'Destination / Route'}
                                        </Label>
                                        <Input
                                            id="vehicle_model_or_pickup"
                                            type="text"
                                            value={data.vehicle_model_or_pickup}
                                            onChange={(e) => setData('vehicle_model_or_pickup', e.target.value)}
                                            placeholder={activeTab === 'workshop' ? 'e.g. Toyota Premio 2018' : 'e.g. Gazipur to Dhaka Airport / Cox’s Bazar'}
                                            className="border-slate-200 bg-white"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="preferred_date" className="text-xs font-semibold text-slate-700">Preferred Date & Time</Label>
                                        <Input
                                            id="preferred_date"
                                            type="text"
                                            value={data.preferred_date}
                                            onChange={(e) => setData('preferred_date', e.target.value)}
                                            placeholder="e.g. Tomorrow at 10:00 AM"
                                            className="border-slate-200 bg-white"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email" className="text-xs font-semibold text-slate-700">Email Address (Optional)</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="email@example.com"
                                            className="border-slate-200 bg-white"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="notes" className="text-xs font-semibold text-slate-700">Additional Notes / Symptoms</Label>
                                    <textarea
                                        id="notes"
                                        rows={2}
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        placeholder="Briefly describe the vehicle symptom or rental requirements..."
                                        className="flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-rose-500"
                                    />
                                </div>

                                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                        <span>Direct call hotline: <a href="tel:+8801723955460" className="text-slate-900 font-mono font-bold hover:underline">01723-955460</a></span>
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className={`w-full sm:w-auto h-11 px-8 font-bold text-white shadow-sm cursor-pointer ${
                                            activeTab === 'workshop'
                                                ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
                                                : 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20'
                                        }`}
                                    >
                                        <span>{processing ? 'Logging...' : 'Confirm Reservation'}</span>
                                        <ArrowRight className="w-4 h-4 ml-1.5" />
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
