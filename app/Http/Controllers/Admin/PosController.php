<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\JobCard;
use App\Models\JobCardItem;
use App\Models\PosInvoice;
use App\Models\PosInvoiceItem;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\ProductOrderItem;
use App\Models\RentCarBooking;
use App\Models\WorkshopService;
use App\Notifications\PosInvoiceConfirmationMail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function index(Request $request): Response
    {
        $products = Product::query()
            ->active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values();

        $services = WorkshopService::query()
            ->active()
            ->ordered()
            ->get()
            ->map(fn (WorkshopService $service): array => [
                'id' => $service->id,
                'slug' => $service->slug,
                'title' => $service->title,
                'subtitle' => $service->subtitle,
                'serviceKey' => $service->service_key,
            ])
            ->values();

        $recentInvoices = PosInvoice::query()
            ->with('items')
            ->latest()
            ->limit(25)
            ->get()
            ->map
            ->toFrontendArray()
            ->values();

        $todayInvoices = PosInvoice::query()
            ->whereDate('created_at', today())
            ->get();

        $allInvoiceStats = PosInvoice::query()
            ->selectRaw('COUNT(*) as total_count, COALESCE(SUM(total_amount), 0) as total_sales, COALESCE(SUM(paid_amount), 0) as total_collected, COALESCE(SUM(CASE WHEN total_amount > paid_amount THEN total_amount - paid_amount ELSE 0 END), 0) as total_due')
            ->first();

        // Map already-linked invoices by "source_type:source_id" so cashiers immediately see what's billed
        $linkedInvoicesByKey = PosInvoice::query()
            ->with('items')
            ->whereNotNull('source_type')
            ->whereNotNull('source_id')
            ->latest()
            ->get()
            ->unique(fn (PosInvoice $inv): string => "{$inv->source_type}:{$inv->source_id}")
            ->keyBy(fn (PosInvoice $inv): string => "{$inv->source_type}:{$inv->source_id}");

        $billableRecords = $this->buildBillableRecords($linkedInvoicesByKey);

        $linkedInvoicesMap = $linkedInvoicesByKey
            ->mapWithKeys(fn (PosInvoice $inv): array => [$inv->id => $inv->toFrontendArray()])
            ->all();

        $initialSource = null;
        $reqSourceType = trim((string) $request->query('source_type', ''));
        $reqSourceId = (int) $request->query('source_id', 0);
        $reqRef = strtoupper(trim((string) $request->query('ref', '')));

        if ($reqSourceType !== '' && $reqSourceId > 0) {
            $initialSource = [
                'sourceType' => $reqSourceType,
                'sourceId' => $reqSourceId,
            ];
        } elseif ($reqRef !== '') {
            $matched = collect($billableRecords)->first(
                fn (array $rec): bool => strtoupper((string) $rec['referenceCode']) === $reqRef,
            );
            if ($matched) {
                $initialSource = [
                    'sourceType' => $matched['sourceType'],
                    'sourceId' => $matched['sourceId'],
                ];
            }
        }

        return Inertia::render('admin/pos', [
            'products' => $products,
            'services' => $services,
            'billableRecords' => $billableRecords,
            'linkedInvoicesMap' => $linkedInvoicesMap,
            'initialSource' => $initialSource,
            'recentInvoices' => $recentInvoices,
            'todayStats' => [
                'count' => $todayInvoices->count(),
                'salesTotal' => (int) $todayInvoices->sum('total_amount'),
                'collectedTotal' => (int) $todayInvoices->sum('paid_amount'),
                'dueTotal' => (int) $todayInvoices->sum(fn (PosInvoice $inv): int => max(0, $inv->total_amount - $inv->paid_amount)),
            ],
            'overallStats' => [
                'count' => (int) ($allInvoiceStats->total_count ?? 0),
                'salesTotal' => (int) ($allInvoiceStats->total_sales ?? 0),
                'collectedTotal' => (int) ($allInvoiceStats->total_collected ?? 0),
                'dueTotal' => (int) ($allInvoiceStats->total_due ?? 0),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'source_type' => ['nullable', Rule::in(['product_order', 'rent_booking', 'job_card', 'booking'])],
            'source_id' => ['nullable', 'integer', 'min:1'],
            'customer_name' => ['nullable', 'string', 'max:120'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'customer_email' => ['nullable', 'email', 'max:255'],
            'send_email' => ['nullable', 'boolean'],
            'return_back' => ['nullable', 'boolean'],
            'discount' => ['nullable', 'integer', 'min:0'],
            'discount_type' => ['required_with:discount_value', Rule::in(['fixed', 'percentage'])],
            'discount_value' => ['required_with:discount_type', 'numeric', 'min:0', ...($request->input('discount_type') === 'percentage' ? ['max:100', 'decimal:0,2'] : ['integer'])],
            'paid_amount' => ['required', 'integer', 'min:0'],
            'payment_method' => ['required', Rule::in(['cash', 'bkash', 'nagad', 'bank', 'due'])],
            'notes' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['nullable', 'exists:products,id'],
            'items.*.item_type' => ['nullable', Rule::in(['product', 'service', 'rental', 'custom'])],
            'items.*.item_name' => ['required', 'string', 'max:200'],
            'items.*.item_sku' => ['nullable', 'string', 'max:60'],
            'items.*.unit_price' => ['required', 'integer', 'min:0'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000'],
            'items.*.deduct_stock' => ['nullable', 'boolean'],
        ]);

        // Pre-validate stock availability ONLY for items that will deduct stock
        foreach ($validated['items'] as $idx => $row) {
            $shouldDeduct = array_key_exists('deduct_stock', $row) ? (bool) $row['deduct_stock'] : true;
            if ($shouldDeduct && ! empty($row['product_id'])) {
                $product = Product::find($row['product_id']);
                $qty = (int) $row['quantity'];
                if ($product && $product->stock_qty < $qty) {
                    return back()->withErrors([
                        "items.{$idx}.quantity" => "Insufficient stock for {$product->name} (Available: {$product->stock_qty}).",
                    ]);
                }
            }
        }

        $sourceType = $validated['source_type'] ?? null;
        $sourceId = isset($validated['source_id']) ? (int) $validated['source_id'] : null;
        $resolvedSource = $this->resolveSourceRecord($sourceType, $sourceId);

        if ($sourceType !== null && $resolvedSource === null) {
            return back()->withErrors([
                'source_id' => 'The selected Order / Rent / Job Card / Booking could not be found.',
            ]);
        }

        // Prevent duplicate POS invoices for the same linked Order / Rent / Job Card / Booking
        if ($sourceType !== null && $sourceId !== null) {
            $existingInvoice = PosInvoice::query()
                ->where('source_type', $sourceType)
                ->where('source_id', $sourceId)
                ->first();

            if ($existingInvoice) {
                return back()->withErrors([
                    'source_id' => "{$resolvedSource['reference']} is already billed under {$existingInvoice->invoice_code}. Use Collect Due or View Receipt on that invoice instead.",
                ]);
            }
        }

        $invoiceCode = 'INV-'.strtoupper(Str::random(6));
        $actorName = $request->user()?->name ?? 'Staff';

        $invoice = DB::transaction(function () use ($validated, $invoiceCode, $actorName, $sourceType, $sourceId, $resolvedSource): PosInvoice {
            $subtotal = 0;
            $preparedItems = [];

            foreach ($validated['items'] as $row) {
                $shouldDeduct = array_key_exists('deduct_stock', $row) ? (bool) $row['deduct_stock'] : true;
                $product = ! empty($row['product_id']) ? Product::lockForUpdate()->find($row['product_id']) : null;
                $qty = (int) $row['quantity'];
                $unitPrice = (int) $row['unit_price'];
                $unitCost = (int) ($product?->cost_price ?? 0);
                $lineTotal = $unitPrice * $qty;
                $subtotal += $lineTotal;

                $itemType = (string) ($row['item_type'] ?? ($product ? 'product' : 'custom'));

                $preparedItems[] = [
                    'product' => $product,
                    'item_type' => $itemType,
                    'item_name' => trim((string) $row['item_name']) ?: ($product?->name ?? 'Item'),
                    'item_sku' => trim((string) ($row['item_sku'] ?? '')) ?: $product?->sku,
                    'unit_cost' => $unitCost,
                    'unit_price' => $unitPrice,
                    'quantity' => $qty,
                    'line_total' => $lineTotal,
                    'deduct_stock' => $shouldDeduct && $product instanceof Product,
                ];
            }

            $discountValue = $validated['discount_value'] ?? $validated['discount'] ?? 0;
            // Store the actual whole-taka saving, including for percentage discounts.
            $discount = ($validated['discount_type'] ?? 'fixed') === 'percentage'
                ? min($subtotal, intdiv($subtotal * (int) round((float) $discountValue * 100) + 5000, 10000))
                : min($subtotal, (int) $discountValue);
            $totalAmount = max(0, $subtotal - $discount);
            $paidAmount = min($totalAmount, (int) $validated['paid_amount']);
            if ($validated['payment_method'] === 'due') {
                $paidAmount = 0;
            }

            $paymentStatus = $paidAmount >= $totalAmount
                ? 'paid'
                : ($paidAmount > 0 ? 'partial' : 'unpaid');

            $customerName = trim((string) ($validated['customer_name'] ?? ''))
                ?: ($resolvedSource['customer_name'] ?? '')
                ?: 'Walk-in Customer';
            $customerPhone = trim((string) ($validated['customer_phone'] ?? ''))
                ?: ($resolvedSource['customer_phone'] ?? null);
            $customerEmail = trim((string) ($validated['customer_email'] ?? ''))
                ?: ($resolvedSource['customer_email'] ?? null);

            $invoice = PosInvoice::create([
                'invoice_code' => $invoiceCode,
                'source_type' => $resolvedSource ? $sourceType : null,
                'source_id' => $resolvedSource ? $sourceId : null,
                'source_reference' => $resolvedSource['reference'] ?? null,
                'customer_name' => $customerName,
                'customer_phone' => $customerPhone ?: null,
                'customer_email' => $customerEmail ?: null,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'payment_method' => $validated['payment_method'],
                'payment_status' => $paymentStatus,
                'notes' => trim((string) ($validated['notes'] ?? '')) ?: null,
                'actor_name' => $actorName,
            ]);

            foreach ($preparedItems as $item) {
                PosInvoiceItem::create([
                    'pos_invoice_id' => $invoice->id,
                    'product_id' => $item['product']?->id,
                    'item_type' => $item['item_type'],
                    'item_name' => $item['item_name'],
                    'item_sku' => $item['item_sku'],
                    'unit_cost' => $item['unit_cost'],
                    'unit_price' => $item['unit_price'],
                    'quantity' => $item['quantity'],
                    'line_total' => $item['line_total'],
                    'deduct_stock' => $item['deduct_stock'],
                ]);

                if ($item['deduct_stock'] && $item['product'] instanceof Product) {
                    $item['product']->adjustStock(
                        delta: -$item['quantity'],
                        reason: "POS Sale ({$invoice->customer_name})",
                        referenceCode: $invoiceCode,
                        actorName: $actorName,
                        type: 'out',
                    );
                }
            }

            if ($resolvedSource) {
                $this->syncSourceAfterPosBilling($invoice, $resolvedSource['model'], $preparedItems);
            }

            return $invoice->load('items');
        });

        $shouldSendEmail = array_key_exists('send_email', $validated) ? (bool) $validated['send_email'] : true;
        $emailSent = false;
        if ($shouldSendEmail && filled($invoice->customer_email)) {
            $emailSent = $this->dispatchInvoiceEmail($invoice);
        }

        $message = "POS Invoice {$invoice->invoice_code} completed (৳".number_format($invoice->total_amount).')';
        if ($invoice->source_reference) {
            $message .= " • Linked to {$invoice->source_reference}";
        }
        if ($emailSent) {
            $message .= " • Receipt emailed to {$invoice->customer_email}.";
        } else {
            $message .= '.';
        }

        $redirect = ! empty($validated['return_back']) ? back() : to_route('admin.pos.index');

        return $redirect
            ->with('success', $message)
            ->with('posInvoice', $invoice->fresh('items')->toFrontendArray());
    }

    public function updatePayment(Request $request, PosInvoice $posInvoice): RedirectResponse
    {
        $validated = $request->validate([
            'paid_amount' => ['required', 'integer', 'min:0', 'max:'.$posInvoice->total_amount],
        ]);

        $paid = (int) $validated['paid_amount'];
        $status = $paid >= $posInvoice->total_amount ? 'paid' : ($paid > 0 ? 'partial' : 'unpaid');
        $wasPaid = $posInvoice->payment_status === 'paid';

        DB::transaction(function () use ($posInvoice, $paid, $status): void {
            $posInvoice->update([
                'paid_amount' => $paid,
                'payment_status' => $status,
            ]);

            $this->syncSourcePaymentOnly($posInvoice->fresh());
        });

        $emailSent = false;
        if (! $wasPaid && $status === 'paid' && filled($posInvoice->customer_email)) {
            $emailSent = $this->dispatchInvoiceEmail($posInvoice->fresh('items'));
        }

        return back()->with(
            'success',
            "Payment updated for {$posInvoice->invoice_code}".($emailSent ? " and receipt emailed to {$posInvoice->customer_email}." : '.'),
        );
    }

    public function sendEmail(Request $request, PosInvoice $posInvoice): RedirectResponse
    {
        $validated = $request->validate([
            'customer_email' => ['nullable', 'email', 'max:255'],
        ]);

        $targetEmail = trim((string) ($validated['customer_email'] ?? '')) ?: trim((string) ($posInvoice->customer_email ?? ''));
        if ($targetEmail === '') {
            return back()->withErrors([
                'customer_email' => 'Please enter a valid customer email address to send the invoice.',
            ]);
        }

        if ($targetEmail !== $posInvoice->customer_email) {
            $posInvoice->update(['customer_email' => $targetEmail]);
            $this->syncSourceEmailOnly($posInvoice->fresh(), $targetEmail);
        }

        $sent = $this->dispatchInvoiceEmail($posInvoice->fresh('items'));

        if (! $sent) {
            return back()->withErrors([
                'customer_email' => 'Could not deliver email right now. Please verify SMTP mail configuration.',
            ]);
        }

        return back()->with('success', "Invoice {$posInvoice->invoice_code} emailed to {$targetEmail}.");
    }

    public function destroy(PosInvoice $posInvoice): RedirectResponse
    {
        $code = $posInvoice->invoice_code;
        DB::transaction(function () use ($posInvoice, $code): void {
            $posInvoice->load('items.product');
            foreach ($posInvoice->items as $item) {
                if ($item->product && (bool) ($item->deduct_stock ?? true)) {
                    $item->product->adjustStock(
                        delta: $item->quantity,
                        reason: "POS Invoice Cancelled ({$code})",
                        referenceCode: $code,
                        type: 'in',
                    );
                }
            }
            $posInvoice->delete();
        });

        return back()->with('success', "POS Invoice {$code} deleted.");
    }

    /**
     * @param  \Illuminate\Support\Collection<string, PosInvoice>  $linkedInvoicesByKey
     * @return list<array<string, mixed>>
     */
    private function buildBillableRecords($linkedInvoicesByKey): array
    {
        $records = [];

        // 1. Product Orders
        $orders = ProductOrder::query()
            ->with(['items', 'user:id,email'])
            ->where('order_status', '!=', 'cancelled')
            ->latest()
            ->limit(60)
            ->get();

        foreach ($orders as $order) {
            $linked = $linkedInvoicesByKey->get("product_order:{$order->id}");
            $items = [];

            if ($order->items->isNotEmpty()) {
                foreach ($order->items as $line) {
                    /** @var ProductOrderItem $line */
                    $items[] = [
                        'productId' => $line->product_id,
                        'itemType' => 'product',
                        'itemName' => $line->product_name,
                        'sku' => $line->product_sku ?: $order->order_code,
                        'unitPrice' => (int) $line->unit_price,
                        'quantity' => (int) $line->quantity,
                        'deductStock' => false,
                    ];
                }
            } else {
                $items[] = [
                    'productId' => $order->product_id,
                    'itemType' => 'product',
                    'itemName' => $order->product_name,
                    'sku' => $order->product_sku ?: $order->order_code,
                    'unitPrice' => (int) $order->unit_price,
                    'quantity' => max(1, (int) $order->quantity),
                    'deductStock' => false,
                ];
            }

            if ((int) ($order->delivery_fee ?? 0) > 0) {
                $items[] = [
                    'productId' => null,
                    'itemType' => 'custom',
                    'itemName' => 'Delivery Charge',
                    'sku' => 'DELIVERY',
                    'unitPrice' => (int) $order->delivery_fee,
                    'quantity' => 1,
                    'deductStock' => false,
                ];
            }

            $total = (int) $order->total_amount;
            $paid = $order->payment_status === 'paid' ? $total : (int) ($order->paid_amount ?? 0);

            $records[] = [
                'sourceType' => 'product_order',
                'sourceId' => $order->id,
                'referenceCode' => $order->order_code,
                'title' => $order->product_name,
                'subtitle' => trim(count($items).' line(s)'.($order->delivery_address ? " · {$order->delivery_address}" : '')),
                'customerName' => $order->customer_name,
                'customerPhone' => $order->customer_phone,
                'customerEmail' => $order->customer_email ?: ($order->user?->email ?? ''),
                'status' => $order->order_status,
                'paymentStatus' => $order->payment_status,
                'totalAmount' => $total,
                'paidAmount' => $paid,
                'dueAmount' => max(0, $total - $paid),
                'discount' => (int) ($order->discount ?? 0),
                'linkedInvoiceId' => $linked?->id,
                'linkedInvoiceCode' => $linked?->invoice_code ?? '',
                'linkedInvoiceStatus' => $linked?->payment_status ?? '',
                'linkedInvoiceTotal' => $linked ? (int) $linked->total_amount : 0,
                'linkedInvoiceDue' => $linked ? max(0, (int) $linked->total_amount - (int) $linked->paid_amount) : 0,
                'createdAt' => $order->created_at?->format('d M Y') ?? '',
                'items' => $items,
            ];
        }

        // 2. Rent Car Bookings
        $rentBookings = RentCarBooking::query()
            ->with('user:id,email')
            ->where('trip_status', '!=', 'cancelled')
            ->latest()
            ->limit(60)
            ->get();

        $rentRefEmails = Booking::query()
            ->whereIn('reference_code', $rentBookings->pluck('reference_code')->filter()->all())
            ->whereNotNull('email')
            ->pluck('email', 'reference_code');

        foreach ($rentBookings as $rent) {
            $linked = $linkedInvoicesByKey->get("rent_booking:{$rent->id}");
            $tripLabel = $rent->trip_type === 'round_trip' ? 'Round Trip' : 'One Way';
            $total = (int) $rent->fare_amount;
            $paid = $rent->payment_status === 'paid' ? $total : 0;
            $email = $rent->customer_email
                ?: ($rent->user?->email ?? '')
                ?: (string) ($rentRefEmails->get($rent->reference_code) ?? '');

            $records[] = [
                'sourceType' => 'rent_booking',
                'sourceId' => $rent->id,
                'referenceCode' => $rent->reference_code,
                'title' => $rent->car_name,
                'subtitle' => "{$rent->from_location} → {$rent->to_location} ({$tripLabel})",
                'customerName' => $rent->customer_name,
                'customerPhone' => $rent->customer_phone,
                'customerEmail' => $email,
                'status' => $rent->trip_status,
                'paymentStatus' => $rent->payment_status,
                'totalAmount' => $total,
                'paidAmount' => $paid,
                'dueAmount' => max(0, $total - $paid),
                'discount' => 0,
                'linkedInvoiceId' => $linked?->id,
                'linkedInvoiceCode' => $linked?->invoice_code ?? '',
                'linkedInvoiceStatus' => $linked?->payment_status ?? '',
                'linkedInvoiceTotal' => $linked ? (int) $linked->total_amount : 0,
                'linkedInvoiceDue' => $linked ? max(0, (int) $linked->total_amount - (int) $linked->paid_amount) : 0,
                'createdAt' => $rent->pickup_date?->format('d M Y') ?? ($rent->created_at?->format('d M Y') ?? ''),
                'items' => [[
                    'productId' => null,
                    'itemType' => 'rental',
                    'itemName' => "{$rent->car_name} — {$rent->from_location} → {$rent->to_location} ({$tripLabel})",
                    'sku' => $rent->reference_code,
                    'unitPrice' => $total,
                    'quantity' => 1,
                    'deductStock' => false,
                ]],
            ];
        }

        // 3. Workshop Job Cards
        $jobCards = JobCard::query()
            ->with(['items', 'mechanic:id,name', 'booking.user:id,email'])
            ->where('stage', '!=', 'cancelled')
            ->latest()
            ->limit(60)
            ->get();

        foreach ($jobCards as $jc) {
            $linked = $linkedInvoicesByKey->get("job_card:{$jc->id}");
            $items = [];

            if ((int) $jc->service_charge > 0) {
                $items[] = [
                    'productId' => null,
                    'itemType' => 'service',
                    'itemName' => "Workshop Service — {$jc->vehicle_model} ({$jc->vehicle_number})",
                    'sku' => $jc->job_code,
                    'unitPrice' => (int) $jc->service_charge,
                    'quantity' => 1,
                    'deductStock' => false,
                ];
            }

            foreach ($jc->items as $line) {
                /** @var JobCardItem $line */
                $items[] = [
                    'productId' => $line->product_id,
                    'itemType' => 'product',
                    'itemName' => $line->item_name,
                    'sku' => $jc->job_code,
                    'unitPrice' => (int) $line->unit_price,
                    'quantity' => (int) $line->quantity,
                    'deductStock' => false,
                ];
            }

            if ($items === []) {
                $items[] = [
                    'productId' => null,
                    'itemType' => 'service',
                    'itemName' => "Workshop Service — {$jc->vehicle_model} ({$jc->vehicle_number})",
                    'sku' => $jc->job_code,
                    'unitPrice' => (int) $jc->total_amount,
                    'quantity' => 1,
                    'deductStock' => false,
                ];
            }

            $email = $jc->customer_email
                ?: ($jc->booking?->email ?? '')
                ?: ($jc->booking?->user?->email ?? '');

            $records[] = [
                'sourceType' => 'job_card',
                'sourceId' => $jc->id,
                'referenceCode' => $jc->job_code,
                'title' => "{$jc->vehicle_model} ({$jc->vehicle_number})",
                'subtitle' => 'Mechanic: '.($jc->mechanic?->name ?? 'Unassigned').' · Stage: '.ucfirst($jc->stage),
                'customerName' => $jc->customer_name,
                'customerPhone' => $jc->customer_phone,
                'customerEmail' => $email,
                'status' => $jc->stage,
                'paymentStatus' => $jc->payment_status,
                'totalAmount' => (int) $jc->total_amount,
                'paidAmount' => (int) $jc->paid_amount,
                'dueAmount' => max(0, (int) $jc->total_amount - (int) $jc->paid_amount),
                'discount' => (int) $jc->discount,
                'linkedInvoiceId' => $linked?->id,
                'linkedInvoiceCode' => $linked?->invoice_code ?? '',
                'linkedInvoiceStatus' => $linked?->payment_status ?? '',
                'linkedInvoiceTotal' => $linked ? (int) $linked->total_amount : 0,
                'linkedInvoiceDue' => $linked ? max(0, (int) $linked->total_amount - (int) $linked->paid_amount) : 0,
                'createdAt' => $jc->created_at?->format('d M Y') ?? '',
                'items' => $items,
            ];
        }

        // 4. Workshop Bookings (not yet converted to a Job Card)
        $assignedBookingIds = JobCard::query()->whereNotNull('booking_id')->pluck('booking_id');
        $workshopBookings = Booking::query()
            ->with('user:id,email')
            ->where('division', 'workshop')
            ->where('status', '!=', 'cancelled')
            ->whereNotIn('id', $assignedBookingIds)
            ->latest()
            ->limit(40)
            ->get();

        foreach ($workshopBookings as $booking) {
            $linked = $linkedInvoicesByKey->get("booking:{$booking->id}");
            $email = $booking->email ?: ($booking->user?->email ?? '');
            $vehicleInfo = $booking->vehicle_model_or_pickup ? " — {$booking->vehicle_model_or_pickup}" : '';

            $records[] = [
                'sourceType' => 'booking',
                'sourceId' => $booking->id,
                'referenceCode' => $booking->reference_code,
                'title' => $booking->service_or_vehicle,
                'subtitle' => trim(($booking->vehicle_model_or_pickup ?: 'Workshop booking').($booking->preferred_date ? " · {$booking->preferred_date}" : '')),
                'customerName' => $booking->full_name,
                'customerPhone' => $booking->phone,
                'customerEmail' => $email,
                'status' => $booking->status,
                'paymentStatus' => $linked?->payment_status ?? 'unpaid',
                'totalAmount' => 0,
                'paidAmount' => 0,
                'dueAmount' => 0,
                'discount' => 0,
                'linkedInvoiceId' => $linked?->id,
                'linkedInvoiceCode' => $linked?->invoice_code ?? '',
                'linkedInvoiceStatus' => $linked?->payment_status ?? '',
                'linkedInvoiceTotal' => $linked ? (int) $linked->total_amount : 0,
                'linkedInvoiceDue' => $linked ? max(0, (int) $linked->total_amount - (int) $linked->paid_amount) : 0,
                'createdAt' => $booking->preferred_date ?: ($booking->created_at?->format('d M Y') ?? ''),
                'items' => [[
                    'productId' => null,
                    'itemType' => 'service',
                    'itemName' => "{$booking->service_or_vehicle}{$vehicleInfo}",
                    'sku' => $booking->reference_code,
                    'unitPrice' => 0,
                    'quantity' => 1,
                    'deductStock' => false,
                ]],
            ];
        }

        return $records;
    }

    /**
     * @return array{model: ProductOrder|RentCarBooking|JobCard|Booking, reference: string, customer_name: string, customer_phone: ?string, customer_email: ?string}|null
     */
    private function resolveSourceRecord(?string $sourceType, ?int $sourceId): ?array
    {
        if (! $sourceType || ! $sourceId) {
            return null;
        }

        return match ($sourceType) {
            'product_order' => (function () use ($sourceId): ?array {
                $order = ProductOrder::with('user:id,email')->find($sourceId);
                if (! $order) {
                    return null;
                }

                return [
                    'model' => $order,
                    'reference' => $order->order_code,
                    'customer_name' => $order->customer_name,
                    'customer_phone' => $order->customer_phone,
                    'customer_email' => $order->customer_email ?: $order->user?->email,
                ];
            })(),
            'rent_booking' => (function () use ($sourceId): ?array {
                $rent = RentCarBooking::with('user:id,email')->find($sourceId);
                if (! $rent) {
                    return null;
                }
                $bookingEmail = Booking::query()->where('reference_code', $rent->reference_code)->value('email');

                return [
                    'model' => $rent,
                    'reference' => $rent->reference_code,
                    'customer_name' => $rent->customer_name,
                    'customer_phone' => $rent->customer_phone,
                    'customer_email' => $rent->customer_email ?: ($rent->user?->email ?: $bookingEmail),
                ];
            })(),
            'job_card' => (function () use ($sourceId): ?array {
                $jc = JobCard::with('booking.user:id,email')->find($sourceId);
                if (! $jc) {
                    return null;
                }

                return [
                    'model' => $jc,
                    'reference' => $jc->job_code,
                    'customer_name' => $jc->customer_name,
                    'customer_phone' => $jc->customer_phone,
                    'customer_email' => $jc->customer_email ?: ($jc->booking?->email ?: $jc->booking?->user?->email),
                ];
            })(),
            'booking' => (function () use ($sourceId): ?array {
                $booking = Booking::with('user:id,email')->find($sourceId);
                if (! $booking) {
                    return null;
                }

                return [
                    'model' => $booking,
                    'reference' => $booking->reference_code,
                    'customer_name' => $booking->full_name,
                    'customer_phone' => $booking->phone,
                    'customer_email' => $booking->email ?: $booking->user?->email,
                ];
            })(),
            default => null,
        };
    }

    /**
     * @param  list<array<string, mixed>>  $preparedItems
     */
    private function syncSourceAfterPosBilling(PosInvoice $invoice, ProductOrder|RentCarBooking|JobCard|Booking $source, array $preparedItems): void
    {
        if ($source instanceof ProductOrder) {
            $mappedMethod = in_array($invoice->payment_method, ['bkash', 'nagad'], true)
                ? $invoice->payment_method
                : ($source->payment_method ?: 'cod');

            $orderPaymentStatus = $invoice->payment_status === 'paid' ? 'paid' : 'unpaid';
            $nextOrderStatus = $source->order_status === 'pending' ? 'confirmed' : $source->order_status;

            $source->update([
                'discount' => $invoice->discount,
                'total_amount' => $invoice->total_amount,
                'paid_amount' => $invoice->paid_amount,
                'payment_status' => $orderPaymentStatus,
                'payment_method' => $mappedMethod,
                'order_status' => $nextOrderStatus,
                'customer_email' => $invoice->customer_email ?: $source->customer_email,
            ]);

            return;
        }

        if ($source instanceof RentCarBooking) {
            $nextTripStatus = $source->trip_status === 'pending' ? 'confirmed' : $source->trip_status;
            $source->update([
                'fare_amount' => $invoice->total_amount,
                'payment_status' => $invoice->payment_status,
                'trip_status' => $nextTripStatus,
                'customer_email' => $invoice->customer_email ?: $source->customer_email,
            ]);

            $bookingPatch = [];
            if ($source->trip_status === 'confirmed') {
                $bookingPatch['status'] = 'confirmed';
            }
            if (filled($invoice->customer_email)) {
                $bookingPatch['email'] = $invoice->customer_email;
            }
            if ($bookingPatch !== []) {
                Booking::query()->where('reference_code', $source->reference_code)->update($bookingPatch);
            }

            return;
        }

        if ($source instanceof JobCard) {
            // Attach any newly added extra walk-in parts onto the Job Card so parts cost & P&L stay exact
            $extraPartsTotal = 0;
            foreach ($preparedItems as $item) {
                if ($item['deduct_stock'] && $item['product'] instanceof Product) {
                    JobCardItem::create([
                        'job_card_id' => $source->id,
                        'product_id' => $item['product']->id,
                        'item_name' => $item['item_name'],
                        'quantity' => $item['quantity'],
                        'unit_cost' => $item['unit_cost'],
                        'unit_price' => $item['unit_price'],
                        'line_total' => $item['line_total'],
                    ]);
                    $extraPartsTotal += $item['line_total'];
                }
            }

            $newPartsTotal = $source->parts_total + $extraPartsTotal;
            $newServiceCharge = max(0, $invoice->subtotal - $newPartsTotal);

            $source->update([
                'parts_total' => $newPartsTotal,
                'service_charge' => $newServiceCharge,
                'discount' => $invoice->discount,
                'total_amount' => $invoice->total_amount,
                'paid_amount' => $invoice->paid_amount,
                'payment_status' => $invoice->payment_status,
                'customer_email' => $invoice->customer_email ?: $source->customer_email,
            ]);

            return;
        }

        if ($source instanceof Booking) {
            $nextStatus = $invoice->payment_status === 'paid'
                ? 'completed'
                : ($source->status === 'pending' ? 'confirmed' : $source->status);

            $source->update([
                'status' => $nextStatus,
                'email' => $invoice->customer_email ?: $source->email,
            ]);
        }
    }

    private function syncSourcePaymentOnly(PosInvoice $invoice): void
    {
        if (! $invoice->source_type || ! $invoice->source_id) {
            return;
        }

        match ($invoice->source_type) {
            'product_order' => ProductOrder::whereKey($invoice->source_id)->update([
                'paid_amount' => $invoice->paid_amount,
                'payment_status' => $invoice->payment_status === 'paid' ? 'paid' : 'unpaid',
            ]),
            'rent_booking' => RentCarBooking::whereKey($invoice->source_id)->update([
                'payment_status' => $invoice->payment_status,
            ]),
            'job_card' => JobCard::whereKey($invoice->source_id)->update([
                'paid_amount' => $invoice->paid_amount,
                'payment_status' => $invoice->payment_status,
            ]),
            'booking' => $invoice->payment_status === 'paid'
                ? Booking::whereKey($invoice->source_id)->update(['status' => 'completed'])
                : null,
            default => null,
        };
    }

    private function syncSourceEmailOnly(PosInvoice $invoice, string $email): void
    {
        if (! $invoice->source_type || ! $invoice->source_id) {
            return;
        }

        match ($invoice->source_type) {
            'product_order' => ProductOrder::whereKey($invoice->source_id)->update(['customer_email' => $email]),
            'rent_booking' => RentCarBooking::whereKey($invoice->source_id)->update(['customer_email' => $email]),
            'job_card' => JobCard::whereKey($invoice->source_id)->update(['customer_email' => $email]),
            'booking' => Booking::whereKey($invoice->source_id)->update(['email' => $email]),
            default => null,
        };
    }

    private function dispatchInvoiceEmail(PosInvoice $invoice): bool
    {
        if (! filled($invoice->customer_email)) {
            return false;
        }

        try {
            Notification::route('mail', $invoice->customer_email)->notify(new PosInvoiceConfirmationMail($invoice));
            $invoice->forceFill(['email_sent_at' => now()])->saveQuietly();

            return true;
        } catch (\Throwable $e) {
            report($e);

            return false;
        }
    }
}
