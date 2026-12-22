<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\JobCard;
use App\Models\JobCardItem;
use App\Models\Product;
use App\Models\User;
use App\Notifications\JobCardStageMail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class JobCardController extends Controller
{
    public function index(): Response
    {
        $jobCards = JobCard::query()
            ->with(['items', 'mechanic:id,name'])
            ->latest()
            ->get()
            ->map
            ->toFrontendArray()
            ->values();

        $mechanics = User::query()
            ->whereIn('role', [UserRole::SuperAdmin->value, UserRole::Staff->value])
            ->orderBy('name')
            ->get(['id', 'name', 'role'])
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
            ])
            ->values();

        $products = Product::query()
            ->active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values();

        $assignedBookingIds = JobCard::query()
            ->whereNotNull('booking_id')
            ->pluck('booking_id');

        $pendingBookings = Booking::query()
            ->where('division', 'workshop')
            ->whereIn('status', ['pending', 'confirmed'])
            ->whereNotIn('id', $assignedBookingIds)
            ->latest()
            ->limit(20)
            ->get(['id', 'reference_code', 'full_name', 'phone', 'service_or_vehicle', 'vehicle_model_or_pickup', 'preferred_date']);

        return Inertia::render('admin/job-cards', [
            'jobCards' => $jobCards,
            'mechanics' => $mechanics,
            'products' => $products,
            'pendingBookings' => $pendingBookings,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'booking_id' => ['nullable', 'exists:bookings,id'],
            'vehicle_number' => ['required', 'string', 'max:60'],
            'vehicle_model' => ['required', 'string', 'max:120'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'assigned_mechanic_id' => ['nullable', 'exists:users,id'],
            'service_charge' => ['required', 'integer', 'min:0'],
            'discount' => ['nullable', 'integer', 'min:0'],
            'paid_amount' => ['nullable', 'integer', 'min:0'],
            'estimated_delivery' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'items' => ['nullable', 'array'],
            'items.*.product_id' => ['nullable', 'exists:products,id'],
            'items.*.item_name' => ['required_with:items', 'string', 'max:200'],
            'items.*.unit_price' => ['required_with:items', 'integer', 'min:0'],
            'items.*.quantity' => ['required_with:items', 'integer', 'min:1', 'max:500'],
        ]);

        foreach ($validated['items'] ?? [] as $idx => $row) {
            if (! empty($row['product_id'])) {
                $product = Product::find($row['product_id']);
                $qty = (int) $row['quantity'];
                if ($product && $product->stock_qty < $qty) {
                    return back()->withErrors([
                        "items.{$idx}.quantity" => "Insufficient stock for {$product->name} (Available: {$product->stock_qty}).",
                    ]);
                }
            }
        }

        $jobCode = 'JC-'.strtoupper(Str::random(6));
        $actorName = $request->user()?->name ?? 'Staff';

        DB::transaction(function () use ($validated, $jobCode, $actorName): void {
            $partsTotal = 0;
            $preparedItems = [];

            foreach ($validated['items'] ?? [] as $row) {
                $product = ! empty($row['product_id']) ? Product::lockForUpdate()->find($row['product_id']) : null;
                $qty = (int) $row['quantity'];
                $unitPrice = (int) $row['unit_price'];
                $unitCost = (int) ($product?->cost_price ?? 0);
                $lineTotal = $unitPrice * $qty;
                $partsTotal += $lineTotal;

                $preparedItems[] = [
                    'product' => $product,
                    'item_name' => $product?->name ?? trim((string) $row['item_name']),
                    'quantity' => $qty,
                    'unit_cost' => $unitCost,
                    'unit_price' => $unitPrice,
                    'line_total' => $lineTotal,
                ];
            }

            $serviceCharge = (int) $validated['service_charge'];
            $gross = $serviceCharge + $partsTotal;
            $discount = min($gross, (int) ($validated['discount'] ?? 0));
            $totalAmount = max(0, $gross - $discount);
            $paidAmount = min($totalAmount, (int) ($validated['paid_amount'] ?? 0));
            $paymentStatus = $paidAmount >= $totalAmount && $totalAmount > 0
                ? 'paid'
                : ($paidAmount > 0 ? 'partial' : 'unpaid');

            $jobCard = JobCard::create([
                'job_code' => $jobCode,
                'booking_id' => $validated['booking_id'] ?? null,
                'vehicle_number' => strtoupper(trim($validated['vehicle_number'])),
                'vehicle_model' => trim($validated['vehicle_model']),
                'customer_name' => trim($validated['customer_name']),
                'customer_phone' => trim($validated['customer_phone']),
                'assigned_mechanic_id' => $validated['assigned_mechanic_id'] ?? null,
                'stage' => 'inspection',
                'service_charge' => $serviceCharge,
                'parts_total' => $partsTotal,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'payment_status' => $paymentStatus,
                'estimated_delivery' => $validated['estimated_delivery'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($preparedItems as $item) {
                JobCardItem::create([
                    'job_card_id' => $jobCard->id,
                    'product_id' => $item['product']?->id,
                    'item_name' => $item['item_name'],
                    'quantity' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                    'unit_price' => $item['unit_price'],
                    'line_total' => $item['line_total'],
                ]);

                if ($item['product'] instanceof Product) {
                    $item['product']->adjustStock(
                        delta: -$item['quantity'],
                        reason: "Job Card ({$jobCode} · {$jobCard->vehicle_number})",
                        referenceCode: $jobCode,
                        actorName: $actorName,
                        type: 'out',
                    );
                }
            }

            if (! empty($validated['booking_id'])) {
                Booking::whereKey($validated['booking_id'])->update(['status' => 'confirmed']);
            }
        });

        return back()->with('success', "Job Card {$jobCode} created.");
    }

    public function assignFromBooking(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'assigned_mechanic_id' => ['required', 'exists:users,id'],
            'vehicle_number' => ['nullable', 'string', 'max:60'],
            'service_charge' => ['nullable', 'integer', 'min:0'],
            'estimated_delivery' => ['nullable', 'string', 'max:100'],
        ]);

        $existing = JobCard::where('booking_id', $booking->id)->first();

        if ($existing) {
            $existing->update([
                'assigned_mechanic_id' => (int) $validated['assigned_mechanic_id'],
            ]);
            $jobCard = $existing->fresh(['mechanic:id,name']);
        } else {
            $jobCode = 'JC-'.strtoupper(Str::random(6));
            $serviceCharge = (int) ($validated['service_charge'] ?? 0);
            $vehicleNumber = trim((string) ($validated['vehicle_number'] ?? ''));

            $jobCard = DB::transaction(function () use ($booking, $validated, $jobCode, $serviceCharge, $vehicleNumber): JobCard {
                $created = JobCard::create([
                    'job_code' => $jobCode,
                    'booking_id' => $booking->id,
                    'vehicle_number' => $vehicleNumber !== '' ? strtoupper($vehicleNumber) : $booking->reference_code,
                    'vehicle_model' => $booking->vehicle_model_or_pickup ?: $booking->service_or_vehicle,
                    'customer_name' => $booking->full_name,
                    'customer_phone' => $booking->phone,
                    'assigned_mechanic_id' => (int) $validated['assigned_mechanic_id'],
                    'stage' => 'inspection',
                    'service_charge' => $serviceCharge,
                    'parts_total' => 0,
                    'discount' => 0,
                    'total_amount' => $serviceCharge,
                    'paid_amount' => 0,
                    'payment_status' => 'unpaid',
                    'estimated_delivery' => $validated['estimated_delivery'] ?: $booking->preferred_date,
                    'notes' => $booking->notes ?: "Service: {$booking->service_or_vehicle}",
                ]);

                $booking->update(['status' => 'confirmed']);

                return $created;
            });

            $jobCard->load('mechanic:id,name');
        }

        return back()->with('success', "Assigned {$booking->reference_code} to {$jobCard->mechanic?->name} ({$jobCard->job_code}).");
    }

    public function update(Request $request, JobCard $jobCard): RedirectResponse
    {
        $validated = $request->validate([
            'stage' => ['sometimes', 'required', Rule::in(['inspection', 'working', 'painting', 'ready', 'delivered', 'cancelled'])],
            'assigned_mechanic_id' => ['sometimes', 'nullable', 'exists:users,id'],
            'service_charge' => ['sometimes', 'required', 'integer', 'min:0'],
            'discount' => ['sometimes', 'required', 'integer', 'min:0'],
            'paid_amount' => ['sometimes', 'required', 'integer', 'min:0'],
        ]);

        $previousStage = $jobCard->stage;

        DB::transaction(function () use ($jobCard, $validated, $previousStage): void {

            $serviceCharge = array_key_exists('service_charge', $validated)
                ? (int) $validated['service_charge']
                : $jobCard->service_charge;
            $gross = $serviceCharge + $jobCard->parts_total;
            $discount = array_key_exists('discount', $validated)
                ? min($gross, (int) $validated['discount'])
                : min($gross, $jobCard->discount);
            $totalAmount = max(0, $gross - $discount);
            $paidAmount = array_key_exists('paid_amount', $validated)
                ? min($totalAmount, (int) $validated['paid_amount'])
                : min($totalAmount, $jobCard->paid_amount);

            $paymentStatus = $paidAmount >= $totalAmount && $totalAmount > 0
                ? 'paid'
                : ($paidAmount > 0 ? 'partial' : 'unpaid');

            $newStage = $validated['stage'] ?? $jobCard->stage;

            $jobCard->update([
                'stage' => $newStage,
                'assigned_mechanic_id' => array_key_exists('assigned_mechanic_id', $validated)
                    ? $validated['assigned_mechanic_id']
                    : $jobCard->assigned_mechanic_id,
                'service_charge' => $serviceCharge,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'payment_status' => $paymentStatus,
            ]);

            if ($jobCard->booking_id) {
                $mappedStatus = match ($newStage) {
                    'inspection' => 'confirmed',
                    'working', 'painting', 'ready' => 'in_progress',
                    'delivered' => 'completed',
                    'cancelled' => 'cancelled',
                    default => null,
                };

                if ($mappedStatus !== null) {
                    Booking::whereKey($jobCard->booking_id)->update(['status' => $mappedStatus]);
                }
            }

            if ($previousStage !== 'cancelled' && $newStage === 'cancelled') {
                $jobCard->load('items.product');
                foreach ($jobCard->items as $item) {
                    if ($item->product) {
                        $item->product->adjustStock(
                            delta: $item->quantity,
                            reason: "Job Card Cancelled ({$jobCard->job_code})",
                            referenceCode: $jobCard->job_code,
                            type: 'in',
                        );
                    }
                }
            }
        });

        $jobCard->refresh()->load(['mechanic:id,name', 'booking.user:id,email']);
        $becameDone = ($jobCard->stage === 'ready' && $previousStage !== 'ready')
            || ($jobCard->stage === 'delivered' && ! in_array($previousStage, ['ready', 'delivered'], true));

        if ($becameDone) {
            $this->notifyCustomerStage($jobCard, $jobCard->booking, isNewAssignment: false);
        }

        return back()->with('success', "Job Card {$jobCard->job_code} updated.");
    }

    private function notifyCustomerStage(JobCard $jobCard, ?Booking $booking, bool $isNewAssignment): void
    {
        $email = $booking?->email ?: $booking?->user?->email;
        if (! filled($email)) {
            return;
        }

        try {
            Notification::route('mail', $email)->notify(new JobCardStageMail($jobCard, $isNewAssignment));
        } catch (\Throwable $e) {
            report($e);
        }
    }

    public function destroy(JobCard $jobCard): RedirectResponse
    {
        $code = $jobCard->job_code;
        DB::transaction(function () use ($jobCard, $code): void {
            if ($jobCard->stage !== 'cancelled') {
                $jobCard->load('items.product');
                foreach ($jobCard->items as $item) {
                    if ($item->product) {
                        $item->product->adjustStock(
                            delta: $item->quantity,
                            reason: "Job Card Deleted ({$code})",
                            referenceCode: $code,
                            type: 'in',
                        );
                    }
                }
            }
            $jobCard->delete();
        });

        return back()->with('success', "Job Card {$code} deleted.");
    }
}
