<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\JobCard;
use App\Models\RentCar;
use App\Models\RentCarBooking;
use App\Notifications\BookingConfirmationMail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'division' => ['required', 'string', 'in:workshop,rental'],
            'service_or_vehicle' => ['required', 'string', 'max:255'],
            'full_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'vehicle_model_or_pickup' => ['nullable', 'string', 'max:255'],
            'preferred_date' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        if ($user && ! filled($user->phone) && filled($validated['phone'])) {
            $user->forceFill(['phone' => trim($validated['phone'])])->saveQuietly();
        }

        $referenceCode = 'BA-'.strtoupper(Str::random(6));

        $booking = Booking::create([
            'user_id' => $user?->id,
            'reference_code' => $referenceCode,
            'division' => $validated['division'],
            'service_or_vehicle' => $validated['service_or_vehicle'],
            'full_name' => $validated['full_name'],
            'phone' => $validated['phone'],
            'email' => $validated['email'] ?? $user?->email,
            'vehicle_model_or_pickup' => $validated['vehicle_model_or_pickup'] ?? null,
            'preferred_date' => $validated['preferred_date'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        if ($validated['division'] === 'rental') {
            $car = RentCar::query()
                ->where('category', $validated['service_or_vehicle'])
                ->orWhere('models', 'like', '%'.$validated['service_or_vehicle'].'%')
                ->first();

            $routeText = trim((string) ($validated['vehicle_model_or_pickup'] ?? ''));
            $fromLocation = 'Porabari Bazar, Gazipur';
            $toLocation = $routeText !== '' ? $routeText : 'To be confirmed';

            if (str_contains(strtolower($routeText), ' to ')) {
                [$fromPart, $toPart] = explode(' to ', $routeText, 2);
                $fromLocation = trim($fromPart) ?: $fromLocation;
                $toLocation = trim($toPart) ?: $toLocation;
            }

            RentCarBooking::create([
                'user_id' => $user?->id,
                'reference_code' => $referenceCode,
                'rent_car_id' => $car?->id,
                'car_name' => $car?->models ?? $validated['service_or_vehicle'],
                'from_location' => $fromLocation,
                'to_location' => $toLocation,
                'trip_type' => 'one_way',
                'fare_amount' => 0,
                'customer_name' => $validated['full_name'],
                'customer_phone' => $validated['phone'],
                'customer_email' => $validated['email'] ?? $user?->email,
                'pickup_date' => ! empty($validated['preferred_date']) ? $validated['preferred_date'] : null,
                'trip_status' => 'pending',
                'payment_status' => 'unpaid',
                'notes' => $validated['notes'] ?? null,
            ]);
        }

        $notifyEmail = $validated['email'] ?? $user?->email;
        if (filled($notifyEmail)) {
            try {
                Notification::route('mail', $notifyEmail)->notify(new BookingConfirmationMail($booking));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        $trackTab = $booking->division === 'rental' ? 'rentals' : 'requests';

        $payload = [
            'reference_code' => $booking->reference_code,
            'full_name' => $booking->full_name,
            'division' => $booking->division,
            'service_or_vehicle' => $booking->service_or_vehicle,
            'vehicle_model_or_pickup' => $booking->vehicle_model_or_pickup,
            'preferred_date' => $booking->preferred_date,
            'phone' => $booking->phone,
            'status' => $booking->status,
            'track_url' => route('customer.account', ['tab' => $trackTab, 'highlight' => $booking->reference_code], false),
        ];

        return back()->with([
            'success' => "Booking {$booking->reference_code} received! Track live progress in My Account.",
            'bookingSuccess' => $payload,
            'booking' => $payload,
        ]);
    }

    public function cancel(Request $request, Booking $booking): RedirectResponse
    {
        $user = $request->user();

        if (! $user || (int) $booking->user_id !== (int) $user->id) {
            abort(403, 'You can only cancel your own bookings.');
        }

        if ($booking->status !== 'pending') {
            return back()->with('error', 'This booking is already in progress. Please call our dispatch team to modify or cancel it.');
        }

        if (JobCard::query()->where('booking_id', $booking->id)->where('stage', '!=', 'cancelled')->exists()) {
            return back()->with('error', 'A workshop job card has already been assigned to this booking. Please call our workshop.');
        }

        DB::transaction(function () use ($booking): void {
            $booking->update(['status' => 'cancelled']);

            if ($booking->division === 'rental') {
                RentCarBooking::query()
                    ->where('reference_code', $booking->reference_code)
                    ->where('trip_status', 'pending')
                    ->update(['trip_status' => 'cancelled']);
            }
        });

        return back()->with('success', "Booking {$booking->reference_code} has been cancelled.");
    }

    public function updateStatus(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'])],
        ]);

        $booking->update(['status' => $validated['status']]);

        if ($booking->division === 'rental') {
            $mappedTripStatus = match ($validated['status']) {
                'in_progress' => 'on_trip',
                default => $validated['status'],
            };

            RentCarBooking::query()
                ->where('reference_code', $booking->reference_code)
                ->update(['trip_status' => $mappedTripStatus]);
        }

        return back()->with('success', "Booking {$booking->reference_code} marked as ".str_replace('_', ' ', $validated['status']).'.');
    }
}
