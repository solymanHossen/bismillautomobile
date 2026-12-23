<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\RentCar;
use App\Models\RentCarBooking;
use App\Notifications\RentBookingConfirmationMail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RentBookingPublicController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'rent_car_id' => ['nullable', 'exists:rent_cars,id'],
            'car_name' => ['required', 'string', 'max:150'],
            'from_location' => ['required', 'string', 'max:150'],
            'to_location' => ['required', 'string', 'max:150'],
            'trip_type' => ['required', Rule::in(['one_way', 'round_trip'])],
            'fare_amount' => ['nullable', 'integer', 'min:0'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'pickup_date' => ['nullable', 'date'],
            'pickup_time' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($user && ! filled($user->phone) && filled($validated['customer_phone'])) {
            $user->forceFill(['phone' => trim($validated['customer_phone'])])->saveQuietly();
        }

        $car = ! empty($validated['rent_car_id']) ? RentCar::find($validated['rent_car_id']) : null;
        $ref = 'SKY-'.strtoupper(Str::random(6));

        $booking = RentCarBooking::create([
            'user_id' => $user?->id,
            'reference_code' => $ref,
            'rent_car_id' => $car?->id,
            'car_name' => $car?->models ?? $validated['car_name'],
            'from_location' => $validated['from_location'],
            'to_location' => $validated['to_location'],
            'trip_type' => $validated['trip_type'],
            'fare_amount' => (int) ($validated['fare_amount'] ?? 0),
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'customer_email' => $user?->email,
            'pickup_date' => $validated['pickup_date'] ?? null,
            'pickup_time' => $validated['pickup_time'] ?? null,
            'trip_status' => 'pending',
            'payment_status' => 'unpaid',
            'notes' => $validated['notes'] ?? null,
        ]);

        if (filled($user?->email)) {
            try {
                Notification::route('mail', $user->email)->notify(new RentBookingConfirmationMail($booking));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        $payload = [
            'reference_code' => $booking->reference_code,
            'car_name' => $booking->car_name,
            'from_location' => $booking->from_location,
            'to_location' => $booking->to_location,
            'trip_type' => $booking->trip_type,
            'fare_amount' => $booking->fare_amount,
            'customer_name' => $booking->customer_name,
            'customer_phone' => $booking->customer_phone,
            'pickup_date' => $booking->pickup_date?->format('Y-m-d'),
            'trip_status' => $booking->trip_status,
            'track_url' => route('customer.account', ['tab' => 'rentals', 'highlight' => $booking->reference_code], false),
        ];

        return back()->with([
            'success' => "Booking {$ref} received! Track live trip status in My Account.",
            'rentBookingSuccess' => $payload,
        ]);
    }

    public function cancel(Request $request, RentCarBooking $rentCarBooking): RedirectResponse
    {
        $user = $request->user();

        if (! $user || (int) $rentCarBooking->user_id !== (int) $user->id) {
            abort(403, 'You can only cancel your own rental bookings.');
        }

        if ($rentCarBooking->trip_status !== 'pending') {
            return back()->with('error', 'This trip has already been processed by dispatch. Please call Sky Net Rent A Car to update it.');
        }

        DB::transaction(function () use ($rentCarBooking): void {
            $rentCarBooking->update(['trip_status' => 'cancelled']);

            Booking::query()
                ->where('reference_code', $rentCarBooking->reference_code)
                ->where('status', 'pending')
                ->update(['status' => 'cancelled']);
        });

        return back()->with('success', "Rental booking {$rentCarBooking->reference_code} has been cancelled.");
    }
}
