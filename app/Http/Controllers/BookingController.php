<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function store(Request $request)
    {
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

        $referenceCode = 'BA-'.strtoupper(Str::random(6));

        $booking = Booking::create([
            'user_id' => $request->user()?->id,
            'reference_code' => $referenceCode,
            'division' => $validated['division'],
            'service_or_vehicle' => $validated['service_or_vehicle'],
            'full_name' => $validated['full_name'],
            'phone' => $validated['phone'],
            'email' => $validated['email'] ?? null,
            'vehicle_model_or_pickup' => $validated['vehicle_model_or_pickup'] ?? null,
            'preferred_date' => $validated['preferred_date'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        $payload = [
            'reference_code' => $booking->reference_code,
            'full_name' => $booking->full_name,
            'division' => $booking->division,
            'service_or_vehicle' => $booking->service_or_vehicle,
            'phone' => $booking->phone,
        ];

        return back()->with([
            'success' => "Booking {$booking->reference_code} received! Our team will contact you shortly.",
            'bookingSuccess' => $payload,
            'booking' => $payload,
        ]);
    }
}
