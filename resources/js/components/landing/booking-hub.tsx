import { useState, useEffect } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Wrench, Car, Phone, CheckCircle2, RotateCcw, ArrowRight } from 'lucide-react';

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

    const { data, setData, post, processing, reset, wasSuccessful } = useForm({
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
        'Oven Bake Painting',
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
        <section id="booking" className="py-24 bg-[#090B0E] text-white border-b border-white/10">
            <div className="max-w-4xl mx-auto px-6">
                <div className="text-center max-w-xl mx-auto mb-14 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-500 font-semibold">
                        Online Reservation
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        Schedule Service or Hire a Car
                    </h2>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Direct reservation processed by our Porabari Bazar supervisor.
                    </p>
                </div>

                <div className="bg-[#10141C] rounded-3xl border border-white/10 p-8 sm:p-12 shadow-2xl">
                    <div className="flex rounded-xl bg-white/5 p-1 mb-8 max-w-md mx-auto">
                        <button
                            type="button"
                            onClick={() => handleTabChange('workshop')}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                activeTab === 'workshop'
                                    ? 'bg-rose-600 text-white shadow-md'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Wrench className="w-3.5 h-3.5" />
                            <span>Workshop Service</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleTabChange('rental')}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                activeTab === 'rental'
                                    ? 'bg-amber-400 text-slate-950 shadow-md font-bold'
                                    : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            <Car className="w-3.5 h-3.5" />
                            <span>Sky Net Car Rental</span>
                        </button>
                    </div>

                    {flash?.success && flash?.booking ? (
                        <div className="py-8 text-center space-y-6">
                            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                                <CheckCircle2 className="w-7 h-7" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold text-white">
                                    Booking Confirmed, {flash.booking.full_name}
                                </h3>
                                <p className="text-xs text-slate-400">
                                    Reference ID: <strong className="text-rose-400 font-mono">{flash.booking.reference_code}</strong>
                                </p>
                            </div>
                            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
                                Our dispatch team at Porabari Bazar has logged your request for <strong>{flash.booking.service_or_vehicle}</strong>. We will ring you shortly on {flash.booking.phone}.
                            </p>
                            <div className="pt-2 flex justify-center gap-3">
                                <button
                                    onClick={() => reset()}
                                    className="px-5 py-2 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>New Reservation</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5 text-left">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-slate-300">Full Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={data.full_name}
                                        onChange={(e) => setData('full_name', e.target.value)}
                                        placeholder="Your Name"
                                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-slate-300">Phone Number *</label>
                                    <input
                                        type="tel"
                                        required
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        placeholder="+880 17XX-XXXXXX"
                                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-slate-300">
                                        {activeTab === 'workshop' ? 'Service Required *' : 'Vehicle Category *'}
                                    </label>
                                    <select
                                        value={data.service_or_vehicle}
                                        onChange={(e) => setData('service_or_vehicle', e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-white focus:outline-none focus:border-rose-500 cursor-pointer"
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
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-slate-300">
                                        {activeTab === 'workshop' ? 'Vehicle Make & Year' : 'Destination / Route'}
                                    </label>
                                    <input
                                        type="text"
                                        value={data.vehicle_model_or_pickup}
                                        onChange={(e) => setData('vehicle_model_or_pickup', e.target.value)}
                                        placeholder={activeTab === 'workshop' ? 'e.g. Toyota Premio 2017' : 'e.g. Gazipur to Airport / Sylhet'}
                                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-slate-300">Preferred Date & Time</label>
                                    <input
                                        type="text"
                                        value={data.preferred_date}
                                        onChange={(e) => setData('preferred_date', e.target.value)}
                                        placeholder="e.g. Tomorrow at 10:00 AM"
                                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-slate-300">Email (Optional)</label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="email@example.com"
                                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-medium text-slate-300">Notes or Symptoms</label>
                                <textarea
                                    rows={2}
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Brief description of vehicle issue or trip requirements..."
                                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
                                />
                            </div>

                            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="text-xs text-slate-400">
                                    Direct call: <a href="tel:+8801723955460" className="text-rose-400 font-mono">01723-955460</a>
                                </div>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className={`w-full sm:w-auto px-7 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                        activeTab === 'workshop'
                                            ? 'bg-rose-600 hover:bg-rose-500 text-white'
                                            : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                    }`}
                                >
                                    <span>{processing ? 'Submitting...' : 'Confirm Reservation'}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}
