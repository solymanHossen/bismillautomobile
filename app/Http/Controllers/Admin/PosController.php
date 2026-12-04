<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PosInvoice;
use App\Models\PosInvoiceItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    public function index(): Response
    {
        $products = Product::query()
            ->active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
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

        return Inertia::render('admin/pos', [
            'products' => $products,
            'recentInvoices' => $recentInvoices,
            'todayStats' => [
                'count' => $todayInvoices->count(),
                'salesTotal' => (int) $todayInvoices->sum('total_amount'),
                'collectedTotal' => (int) $todayInvoices->sum('paid_amount'),
                'dueTotal' => (int) $todayInvoices->sum(fn (PosInvoice $inv): int => max(0, $inv->total_amount - $inv->paid_amount)),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['nullable', 'string', 'max:120'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'discount' => ['nullable', 'integer', 'min:0'],
            'discount_type' => ['required_with:discount_value', Rule::in(['fixed', 'percentage'])],
            'discount_value' => ['required_with:discount_type', 'numeric', 'min:0', ...($request->input('discount_type') === 'percentage' ? ['max:100', 'decimal:0,2'] : ['integer'])],
            'paid_amount' => ['required', 'integer', 'min:0'],
            'payment_method' => ['required', Rule::in(['cash', 'bkash', 'nagad', 'bank', 'due'])],
            'notes' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['nullable', 'exists:products,id'],
            'items.*.item_name' => ['required', 'string', 'max:200'],
            'items.*.unit_price' => ['required', 'integer', 'min:0'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000'],
        ]);

        // Pre-validate stock availability
        foreach ($validated['items'] as $idx => $row) {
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

        $invoiceCode = 'INV-'.strtoupper(Str::random(6));
        $actorName = $request->user()?->name ?? 'Staff';

        $invoice = DB::transaction(function () use ($validated, $invoiceCode, $actorName): PosInvoice {
            $subtotal = 0;
            $preparedItems = [];

            foreach ($validated['items'] as $row) {
                $product = ! empty($row['product_id']) ? Product::lockForUpdate()->find($row['product_id']) : null;
                $qty = (int) $row['quantity'];
                $unitPrice = (int) $row['unit_price'];
                $unitCost = (int) ($product?->cost_price ?? 0);
                $lineTotal = $unitPrice * $qty;
                $subtotal += $lineTotal;

                $preparedItems[] = [
                    'product' => $product,
                    'item_name' => $product?->name ?? trim((string) $row['item_name']),
                    'item_sku' => $product?->sku,
                    'unit_cost' => $unitCost,
                    'unit_price' => $unitPrice,
                    'quantity' => $qty,
                    'line_total' => $lineTotal,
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

            $invoice = PosInvoice::create([
                'invoice_code' => $invoiceCode,
                'customer_name' => trim((string) ($validated['customer_name'] ?? '')) ?: 'Walk-in Customer',
                'customer_phone' => trim((string) ($validated['customer_phone'] ?? '')) ?: null,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'payment_method' => $validated['payment_method'],
                'payment_status' => $paymentStatus,
                'notes' => $validated['notes'] ?? null,
                'actor_name' => $actorName,
            ]);

            foreach ($preparedItems as $item) {
                PosInvoiceItem::create([
                    'pos_invoice_id' => $invoice->id,
                    'product_id' => $item['product']?->id,
                    'item_name' => $item['item_name'],
                    'item_sku' => $item['item_sku'],
                    'unit_cost' => $item['unit_cost'],
                    'unit_price' => $item['unit_price'],
                    'quantity' => $item['quantity'],
                    'line_total' => $item['line_total'],
                ]);

                if ($item['product'] instanceof Product) {
                    $item['product']->adjustStock(
                        delta: -$item['quantity'],
                        reason: "POS Sale ({$invoice->customer_name})",
                        referenceCode: $invoiceCode,
                        actorName: $actorName,
                        type: 'out',
                    );
                }
            }

            return $invoice->load('items');
        });

        return back()
            ->with('success', "POS Invoice {$invoice->invoice_code} completed (৳".number_format($invoice->total_amount).').')
            ->with('posInvoice', $invoice->toFrontendArray());
    }

    public function updatePayment(Request $request, PosInvoice $posInvoice): RedirectResponse
    {
        $validated = $request->validate([
            'paid_amount' => ['required', 'integer', 'min:0', 'max:'.$posInvoice->total_amount],
        ]);

        $paid = (int) $validated['paid_amount'];
        $status = $paid >= $posInvoice->total_amount ? 'paid' : ($paid > 0 ? 'partial' : 'unpaid');

        $posInvoice->update([
            'paid_amount' => $paid,
            'payment_status' => $status,
        ]);

        return back()->with('success', "Payment updated for {$posInvoice->invoice_code}.");
    }

    public function destroy(PosInvoice $posInvoice): RedirectResponse
    {
        $code = $posInvoice->invoice_code;
        DB::transaction(function () use ($posInvoice, $code): void {
            $posInvoice->load('items.product');
            foreach ($posInvoice->items as $item) {
                if ($item->product) {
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

        return back()->with('success', "POS Invoice {$code} deleted and stock restored.");
    }
}
