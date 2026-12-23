<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\JobCard;
use App\Models\JobCardItem;
use App\Models\PosInvoice;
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
        $jobCardModels = JobCard::query()
            ->with(['items', 'mechanic:id,name', 'booking.user:id,email'])
            ->latest()
            ->get();

        $jobCards = $jobCardModels
            ->map
            ->toFrontendArray()
            ->values();

        $linkedInvoices = PosInvoice::query()
            ->with('items')
            ->where('source_type', 'job_card')
            ->whereIn('source_id', $jobCardModels->pluck('id'))
            ->latest()
            ->get()
            ->unique('source_id')
            ->mapWithKeys(fn (PosInvoice $inv): array => [$inv->source_id => $inv->toFrontendArray()])
            ->all();

        $stats = [
            'totalAmount' => (int) $jobCardModels->where('stage', '!=', 'cancelled')->sum('total_amount'),
            'paidAmount' => (int) $jobCardModels->where('stage', '!=', 'cancelled')->sum('paid_amount'),
            'dueAmount' => (int) $jobCardModels->where('stage', '!=', 'cancelled')->sum(fn (JobCard $jc): int => max(0, $jc->total_amount - $jc->paid_amount)),
        ];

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
            ->with('user:id,email')
            ->where('division', 'workshop')
            ->whereIn('status', ['pending', 'confirmed'])
            ->whereNotIn('id', $assignedBookingIds)
            ->latest()
            ->limit(20)
            ->get(['id', 'user_id', 'reference_code', 'full_name', 'phone', 'email', 'service_or_vehicle', 'vehicle_model_or_pickup', 'preferred_date'])
            ->map(fn (Booking $b): array => [
                'id' => $b->id,
                'reference_code' => $b->reference_code,
                'full_name' => $b->full_name,
                'phone' => $b->phone,
                'email' => $b->email ?: ($b->user?->email ?? ''),
                'service_or_vehicle' => $b->service_or_vehicle,
                'vehicle_model_or_pickup' => $b->vehicle_model_or_pickup,
                'preferred_date' => $b->preferred_date,
            ])
            ->values();

        return Inertia::render('admin/job-cards', [
            'jobCards' => $jobCards,
            'linkedInvoices' => $linkedInvoices,
            'stats' => $stats,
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
            'customer_email' => ['nullable', 'email', 'max:255'],
            'send_email' => ['nullable', 'boolean'],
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
        $linkedBooking = ! empty($validated['booking_id'])
            ? Booking::with('user:id,email')->find($validated['booking_id'])
            : null;
        $resolvedEmail = trim((string) ($validated['customer_email'] ?? ''))
            ?: ($linkedBooking?->email ?: $linkedBooking?->user?->email);

        /** @var JobCard $jobCard */
        $jobCard = DB::transaction(function () use ($validated, $jobCode, $actorName, $resolvedEmail): JobCard {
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
                'customer_email' => $resolvedEmail ?: null,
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

            return $jobCard->load(['items', 'mechanic:id,name']);
        });

        $shouldSendEmail = array_key_exists('send_email', $validated) ? (bool) $validated['send_email'] : true;
        $emailed = false;
        if ($shouldSendEmail && filled($jobCard->customer_email)) {
            $emailed = $this->notifyCustomerStage($jobCard, $linkedBooking, isNewAssignment: true);
        }

        return back()->with('success', "Job Card {$jobCode} created".($emailed ? " and emailed to {$jobCard->customer_email}." : '.'));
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

            $booking->loadMissing('user:id,email');
            $jobCard = DB::transaction(function () use ($booking, $validated, $jobCode, $serviceCharge, $vehicleNumber): JobCard {
                $created = JobCard::create([
                    'job_code' => $jobCode,
                    'booking_id' => $booking->id,
                    'vehicle_number' => $vehicleNumber !== '' ? strtoupper($vehicleNumber) : $booking->reference_code,
                    'vehicle_model' => $booking->vehicle_model_or_pickup ?: $booking->service_or_vehicle,
                    'customer_name' => $booking->full_name,
                    'customer_phone' => $booking->phone,
                    'customer_email' => $booking->email ?: $booking->user?->email,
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
            'vehicle_number' => ['sometimes', 'required', 'string', 'max:60'],
            'vehicle_model' => ['sometimes', 'required', 'string', 'max:120'],
            'customer_name' => ['sometimes', 'required', 'string', 'max:120'],
            'customer_phone' => ['sometimes', 'required', 'string', 'max:30'],
            'customer_email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'assigned_mechanic_id' => ['sometimes', 'nullable', 'exists:users,id'],
            'service_charge' => ['sometimes', 'required', 'integer', 'min:0'],
            'discount' => ['sometimes', 'required', 'integer', 'min:0'],
            'paid_amount' => ['sometimes', 'required', 'integer', 'min:0'],
            'estimated_delivery' => ['sometimes', 'nullable', 'string', 'max:100'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'add_items' => ['sometimes', 'array'],
            'add_items.*.product_id' => ['nullable', 'exists:products,id'],
            'add_items.*.item_name' => ['required_with:add_items', 'string', 'max:200'],
            'add_items.*.unit_price' => ['required_with:add_items', 'integer', 'min:0'],
            'add_items.*.quantity' => ['required_with:add_items', 'integer', 'min:1', 'max:500'],
            'remove_item_ids' => ['sometimes', 'array'],
            'remove_item_ids.*' => ['integer'],
        ]);

        // Pre-validate stock for any newly added parts
        foreach ($validated['add_items'] ?? [] as $idx => $row) {
            if (! empty($row['product_id'])) {
                $product = Product::find($row['product_id']);
                $qty = (int) $row['quantity'];
                if ($product && $product->stock_qty < $qty) {
                    return back()->withErrors([
                        "add_items.{$idx}.quantity" => "Insufficient stock for {$product->name} (Available: {$product->stock_qty}).",
                    ]);
                }
            }
        }

        $previousStage = $jobCard->stage;
        $actorName = $request->user()?->name ?? 'Staff';

        DB::transaction(function () use ($jobCard, $validated, $previousStage, $actorName): void {
            // Remove any deleted line items and restore stock
            $removeIds = array_map('intval', $validated['remove_item_ids'] ?? []);
            if ($removeIds !== []) {
                $toRemove = $jobCard->items()->with('product')->whereIn('id', $removeIds)->get();
                foreach ($toRemove as $item) {
                    if ($item->product && $previousStage !== 'cancelled') {
                        $item->product->adjustStock(
                            delta: $item->quantity,
                            reason: "Removed from Job Card ({$jobCard->job_code})",
                            referenceCode: $jobCard->job_code,
                            actorName: $actorName,
                            type: 'in',
                        );
                    }
                    $item->delete();
                }
            }

            // Add any newly attached parts and deduct stock
            foreach ($validated['add_items'] ?? [] as $row) {
                $product = ! empty($row['product_id']) ? Product::lockForUpdate()->find($row['product_id']) : null;
                $qty = (int) $row['quantity'];
                $unitPrice = (int) $row['unit_price'];
                $unitCost = (int) ($product?->cost_price ?? 0);
                $lineTotal = $unitPrice * $qty;

                JobCardItem::create([
                    'job_card_id' => $jobCard->id,
                    'product_id' => $product?->id,
                    'item_name' => $product?->name ?? trim((string) $row['item_name']),
                    'quantity' => $qty,
                    'unit_cost' => $unitCost,
                    'unit_price' => $unitPrice,
                    'line_total' => $lineTotal,
                ]);

                if ($product instanceof Product && ($validated['stage'] ?? $previousStage) !== 'cancelled') {
                    $product->adjustStock(
                        delta: -$qty,
                        reason: "Job Card ({$jobCard->job_code} · {$jobCard->vehicle_number})",
                        referenceCode: $jobCard->job_code,
                        actorName: $actorName,
                        type: 'out',
                    );
                }
            }

            $partsTotal = ($removeIds !== [] || ! empty($validated['add_items']))
                ? (int) $jobCard->items()->sum('line_total')
                : $jobCard->parts_total;

            $serviceCharge = array_key_exists('service_charge', $validated)
                ? (int) $validated['service_charge']
                : $jobCard->service_charge;
            $gross = $serviceCharge + $partsTotal;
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
                'vehicle_number' => array_key_exists('vehicle_number', $validated)
                    ? strtoupper(trim((string) $validated['vehicle_number']))
                    : $jobCard->vehicle_number,
                'vehicle_model' => array_key_exists('vehicle_model', $validated)
                    ? trim((string) $validated['vehicle_model'])
                    : $jobCard->vehicle_model,
                'customer_name' => array_key_exists('customer_name', $validated)
                    ? trim((string) $validated['customer_name'])
                    : $jobCard->customer_name,
                'customer_phone' => array_key_exists('customer_phone', $validated)
                    ? trim((string) $validated['customer_phone'])
                    : $jobCard->customer_phone,
                'customer_email' => array_key_exists('customer_email', $validated)
                    ? (trim((string) ($validated['customer_email'] ?? '')) ?: null)
                    : $jobCard->customer_email,
                'assigned_mechanic_id' => array_key_exists('assigned_mechanic_id', $validated)
                    ? $validated['assigned_mechanic_id']
                    : $jobCard->assigned_mechanic_id,
                'service_charge' => $serviceCharge,
                'parts_total' => $partsTotal,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'payment_status' => $paymentStatus,
                'estimated_delivery' => array_key_exists('estimated_delivery', $validated)
                    ? ($validated['estimated_delivery'] ?: null)
                    : $jobCard->estimated_delivery,
                'notes' => array_key_exists('notes', $validated)
                    ? ($validated['notes'] ?: null)
                    : $jobCard->notes,
            ]);

            // Keep any linked POS invoice's payment status synced if payment was updated directly
            if (array_key_exists('paid_amount', $validated)) {
                PosInvoice::query()
                    ->where('source_type', 'job_card')
                    ->where('source_id', $jobCard->id)
                    ->get()
                    ->each(function (PosInvoice $inv) use ($paidAmount): void {
                        $syncedPaid = min($inv->total_amount, $paidAmount);
                        $inv->update([
                            'paid_amount' => $syncedPaid,
                            'payment_status' => $syncedPaid >= $inv->total_amount ? 'paid' : ($syncedPaid > 0 ? 'partial' : 'unpaid'),
                        ]);
                    });
            }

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

    private function notifyCustomerStage(JobCard $jobCard, ?Booking $booking, bool $isNewAssignment): bool
    {
        $email = $jobCard->customer_email ?: ($booking?->email ?: $booking?->user?->email);
        if (! filled($email)) {
            return false;
        }

        try {
            Notification::route('mail', $email)->notify(new JobCardStageMail($jobCard, $isNewAssignment));

            return true;
        } catch (\Throwable $e) {
            report($e);

            return false;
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
