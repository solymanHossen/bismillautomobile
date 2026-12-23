<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\PosInvoice;
use App\Models\RentCar;
use App\Models\RentCarBooking;
use App\Models\RentCarRoute;
use App\Notifications\RentBookingConfirmationMail;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RentBookingController extends Controller
{
    public function index(): Response
    {
        request()->user()?->markNotificationCategorySeen('rent_bookings');

        $allBookings = RentCarBooking::query()->with('user:id,email')->latest()->get();

        $paidRevenue = (int) $allBookings->where('payment_status', 'paid')->sum('fare_amount');
        $pendingCollection = (int) $allBookings
            ->where('payment_status', '!=', 'paid')
            ->where('trip_status', '!=', 'cancelled')
            ->sum('fare_amount');

        $linkedInvoices = PosInvoice::query()
            ->with('items')
            ->where('source_type', 'rent_booking')
            ->whereIn('source_id', $allBookings->pluck('id'))
            ->latest()
            ->get()
            ->unique('source_id')
            ->mapWithKeys(fn (PosInvoice $inv): array => [$inv->source_id => $inv->toFrontendArray()])
            ->all();

        return Inertia::render('admin/rent-bookings', [
            'bookings' => $allBookings->map->toFrontendArray()->values(),
            'linkedInvoices' => $linkedInvoices,
            'cars' => RentCar::query()->ordered()->get()->map->toFrontendArray()->values(),
            'routes' => RentCarRoute::query()->with('rentCar')->latest()->get()->map->toFrontendArray()->values(),
            'stats' => [
                'totalTrips' => $allBookings->count(),
                'activeTrips' => $allBookings->whereIn('trip_status', ['pending', 'confirmed', 'on_trip'])->count(),
                'completedTrips' => $allBookings->where('trip_status', 'completed')->count(),
                'paidRevenue' => $paidRevenue,
                'pendingCollection' => $pendingCollection,
            ],
        ]);
    }

    public function routesIndex(): Response
    {
        return Inertia::render('admin/rent-routes', [
            'routes' => RentCarRoute::query()->with('rentCar')->latest()->get()->map->toFrontendArray()->values(),
            'cars' => RentCar::query()->ordered()->get()->map->toFrontendArray()->values(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'rent_car_id' => ['nullable', 'exists:rent_cars,id'],
            'car_name' => ['nullable', 'string', 'max:150'],
            'from_location' => ['required', 'string', 'max:150'],
            'to_location' => ['required', 'string', 'max:150'],
            'trip_type' => ['required', Rule::in(['one_way', 'round_trip'])],
            'fare_amount' => ['required', 'integer', 'min:0'],
            'fuel_cost' => ['nullable', 'integer', 'min:0'],
            'toll_cost' => ['nullable', 'integer', 'min:0'],
            'driver_allowance' => ['nullable', 'integer', 'min:0'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'customer_email' => ['nullable', 'email', 'max:255'],
            'send_email' => ['nullable', 'boolean'],
            'pickup_date' => ['nullable', 'date'],
            'pickup_time' => ['nullable', 'string', 'max:20'],
            'trip_status' => ['required', Rule::in(['pending', 'confirmed', 'on_trip', 'completed', 'cancelled'])],
            'payment_status' => ['required', Rule::in(['unpaid', 'partial', 'paid'])],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $car = ! empty($validated['rent_car_id']) ? RentCar::find($validated['rent_car_id']) : null;
        $ref = 'SKY-'.strtoupper(Str::random(6));
        $customerEmail = trim((string) ($validated['customer_email'] ?? '')) ?: null;

        $booking = RentCarBooking::create([
            'reference_code' => $ref,
            'rent_car_id' => $car?->id,
            'car_name' => $car?->models ?? ($validated['car_name'] ?: 'Custom Vehicle'),
            'from_location' => $validated['from_location'],
            'to_location' => $validated['to_location'],
            'trip_type' => $validated['trip_type'],
            'fare_amount' => $validated['fare_amount'],
            'fuel_cost' => (int) ($validated['fuel_cost'] ?? 0),
            'toll_cost' => (int) ($validated['toll_cost'] ?? 0),
            'driver_allowance' => (int) ($validated['driver_allowance'] ?? 0),
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'customer_email' => $customerEmail,
            'pickup_date' => $validated['pickup_date'] ?? null,
            'pickup_time' => $validated['pickup_time'] ?? null,
            'trip_status' => $validated['trip_status'],
            'payment_status' => $validated['payment_status'],
            'notes' => $validated['notes'] ?? null,
        ]);

        $shouldSendEmail = array_key_exists('send_email', $validated) ? (bool) $validated['send_email'] : true;
        $emailed = false;
        if ($shouldSendEmail && filled($customerEmail)) {
            try {
                Notification::route('mail', $customerEmail)->notify(new RentBookingConfirmationMail($booking));
                $emailed = true;
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return back()->with('success', "Rental trip {$ref} recorded".($emailed ? " and emailed to {$customerEmail}." : '.'));
    }

    public function update(Request $request, RentCarBooking $rentCarBooking): RedirectResponse
    {
        $validated = $request->validate([
            'from_location' => ['sometimes', 'required', 'string', 'max:150'],
            'to_location' => ['sometimes', 'required', 'string', 'max:150'],
            'trip_type' => ['sometimes', 'required', Rule::in(['one_way', 'round_trip'])],
            'fare_amount' => ['sometimes', 'required', 'integer', 'min:0'],
            'fuel_cost' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'toll_cost' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'driver_allowance' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'customer_email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'trip_status' => ['sometimes', 'required', Rule::in(['pending', 'confirmed', 'on_trip', 'completed', 'cancelled'])],
            'payment_status' => ['sometimes', 'required', Rule::in(['unpaid', 'partial', 'paid'])],
            'pickup_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $previousStatus = $rentCarBooking->trip_status;
        $previousPayment = $rentCarBooking->payment_status;

        if (array_key_exists('customer_email', $validated)) {
            $validated['customer_email'] = trim((string) ($validated['customer_email'] ?? '')) ?: null;
        }

        $rentCarBooking->update($validated);

        if (array_key_exists('payment_status', $validated)) {
            $isPaid = $validated['payment_status'] === 'paid';
            $isUnpaid = $validated['payment_status'] === 'unpaid';
            PosInvoice::query()
                ->where('source_type', 'rent_booking')
                ->where('source_id', $rentCarBooking->id)
                ->get()
                ->each(function (PosInvoice $inv) use ($isPaid, $isUnpaid): void {
                    if ($isPaid) {
                        $inv->update(['paid_amount' => $inv->total_amount, 'payment_status' => 'paid']);
                    } elseif ($isUnpaid) {
                        $inv->update(['paid_amount' => 0, 'payment_status' => 'unpaid']);
                    }
                });
        }

        if (isset($validated['trip_status'])) {
            Booking::query()
                ->where('reference_code', $rentCarBooking->reference_code)
                ->update(['status' => $this->mapTripStatusToBookingStatus($validated['trip_status'])]);
        }

        $rentCarBooking->refresh()->load('user:id,email');
        $email = $rentCarBooking->customer_email ?: $rentCarBooking->user?->email;
        $becameCompletedOrPaid = ($rentCarBooking->trip_status === 'completed' && $previousStatus !== 'completed')
            || ($rentCarBooking->payment_status === 'paid' && $previousPayment !== 'paid');

        if ($becameCompletedOrPaid && filled($email)) {
            try {
                Notification::route('mail', $email)->notify(new RentBookingConfirmationMail($rentCarBooking));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return back()->with('success', "Trip {$rentCarBooking->reference_code} updated.");
    }

    public function destroy(RentCarBooking $rentCarBooking): RedirectResponse
    {
        $ref = $rentCarBooking->reference_code;
        $rentCarBooking->delete();

        return back()->with('success', "Trip {$ref} deleted.");
    }

    public function bulkAction(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:rent_car_bookings,id'],
            'action' => ['required', Rule::in([
                'confirm',
                'on_trip',
                'complete',
                'cancel',
                'mark_paid',
                'mark_unpaid',
                'delete',
            ])],
        ]);

        $ids = $validated['ids'];
        $count = count($ids);
        $query = RentCarBooking::query()->whereIn('id', $ids);
        $referenceCodes = (clone $query)->pluck('reference_code')->all();

        match ($validated['action']) {
            'confirm' => $query->update(['trip_status' => 'confirmed']),
            'on_trip' => $query->update(['trip_status' => 'on_trip']),
            'complete' => $query->update(['trip_status' => 'completed']),
            'cancel' => $query->update(['trip_status' => 'cancelled']),
            'mark_paid' => $query->update(['payment_status' => 'paid']),
            'mark_unpaid' => $query->update(['payment_status' => 'unpaid']),
            'delete' => $query->delete(),
        };

        $syncedBookingStatus = match ($validated['action']) {
            'confirm' => 'confirmed',
            'on_trip' => 'in_progress',
            'complete' => 'completed',
            'cancel' => 'cancelled',
            default => null,
        };

        if ($syncedBookingStatus !== null && $referenceCodes !== []) {
            Booking::query()
                ->whereIn('reference_code', $referenceCodes)
                ->update(['status' => $syncedBookingStatus]);
        }

        $label = match ($validated['action']) {
            'confirm' => 'confirmed',
            'on_trip' => 'marked as On Trip',
            'complete' => 'marked as Completed',
            'cancel' => 'cancelled',
            'mark_paid' => 'marked as Paid',
            'mark_unpaid' => 'marked as Unpaid',
            'delete' => 'deleted',
        };

        AuditLogger::log(
            event: 'bulk_action',
            module: 'rent_bookings',
            description: "Bulk action: {$count} trip(s) {$label}",
            newValues: ['ids' => $ids, 'action' => $validated['action']],
        );

        return back()->with('success', "{$count} trip(s) {$label}.");
    }

    public function storeRoute(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'rent_car_id' => ['nullable', 'exists:rent_cars,id'],
            'from_location' => ['required', 'string', 'max:150'],
            'to_location' => ['required', 'string', 'max:150'],
            'one_way_fare' => ['required', 'integer', 'min:0'],
            'round_trip_fare' => ['nullable', 'integer', 'min:0'],
            'estimated_duration' => ['nullable', 'string', 'max:60'],
        ]);

        RentCarRoute::create([
            'rent_car_id' => $validated['rent_car_id'] ?: null,
            'from_location' => $validated['from_location'],
            'to_location' => $validated['to_location'],
            'one_way_fare' => $validated['one_way_fare'],
            'round_trip_fare' => $validated['round_trip_fare'] ?? null,
            'estimated_duration' => $validated['estimated_duration'] ?? null,
            'is_active' => true,
        ]);

        return back()->with('success', "Route \"{$validated['from_location']} → {$validated['to_location']}\" added.");
    }

    public function destroyRoute(RentCarRoute $rentCarRoute): RedirectResponse
    {
        $rentCarRoute->delete();

        return back()->with('success', 'Route fare removed.');
    }

    private function mapTripStatusToBookingStatus(string $tripStatus): string
    {
        return match ($tripStatus) {
            'on_trip' => 'in_progress',
            default => $tripStatus,
        };
    }
}
