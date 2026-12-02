<?php

namespace App\Http\Controllers;

use App\Models\RentCar;
use App\Models\RentCarBooking;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RentBookingPublicController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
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

        $car = ! empty($validated['rent_car_id']) ? RentCar::find($validated['rent_car_id']) : null;
        $ref = 'SKY-' . strtoupper(Str::random(6));

        RentCarBooking::create([
            'user_id' => $request->user()?->id,
            'reference_code' => $ref,
            'rent_car_id' => $car?->id,
            'car_name' => $car?->models ?? $validated['car_name'],
            'from_location' => $validated['from_location'],
            'to_location' => $validated['to_location'],
            'trip_type' => $validated['trip_type'],
            'fare_amount' => (int) ($validated['fare_amount'] ?? 0),
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'pickup_date' => $validated['pickup_date'] ?? null,
            'pickup_time' => $validated['pickup_time'] ?? null,
            'trip_status' => 'pending',
            'payment_status' => 'unpaid',
            'notes' => $validated['notes'] ?? null,
        ]);

        return back()->with('success', "Booking {$ref} received! Sky Net dispatch will confirm shortly.");
    }
}
