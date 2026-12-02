<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockPurchase;
use App\Models\StockPurchaseItem;
use App\Models\Supplier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SupplierController extends Controller
{
    public function index(): Response
    {
        $suppliers = Supplier::query()->orderBy('name')->get()->map->toFrontendArray()->values();
        $purchases = StockPurchase::query()->with('items')->latest('purchase_date')->latest('id')->limit(30)->get()->map->toFrontendArray()->values();
        $products = Product::query()->ordered()->get()->map->toFrontendArray()->values();
        $lowStockProducts = Product::query()->where('stock_qty', '<=', 5)->ordered()->get()->map->toFrontendArray()->values();

        return Inertia::render('admin/suppliers', [
            'suppliers' => $suppliers,
            'purchases' => $purchases,
            'products' => $products,
            'lowStockProducts' => $lowStockProducts,
        ]);
    }

    public function storeSupplier(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'company' => ['nullable', 'string', 'max:160'],
            'address' => ['nullable', 'string', 'max:255'],
        ]);

        Supplier::create($validated);

        return back()->with('success', 'Supplier added successfully.');
    }

    public function destroySupplier(Supplier $supplier): RedirectResponse
    {
        $name = $supplier->name;
        $supplier->delete();

        return back()->with('success', "Supplier \"{$name}\" deleted.");
    }

    public function storePurchase(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'supplier_name' => ['nullable', 'string', 'max:120'],
            'purchase_date' => ['required', 'date'],
            'paid_amount' => ['required', 'integer', 'min:0'],
            'notes' => ['nullable', 'string', 'max:400'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10000'],
            'items.*.unit_cost' => ['required', 'integer', 'min:0'],
        ]);

        $supplier = ! empty($validated['supplier_id']) ? Supplier::find($validated['supplier_id']) : null;
        $supplierName = $supplier?->name ?? (trim((string) ($validated['supplier_name'] ?? '')) ?: 'General Supplier');
        $purchaseCode = 'PUR-' . strtoupper(Str::random(6));
        $actorName = $request->user()?->name ?? 'Admin';

        DB::transaction(function () use ($validated, $supplier, $supplierName, $purchaseCode, $actorName): void {
            $totalAmount = 0;
            $prepared = [];

            foreach ($validated['items'] as $row) {
                $product = Product::lockForUpdate()->findOrFail($row['product_id']);
                $qty = (int) $row['quantity'];
                $unitCost = (int) $row['unit_cost'];
                $lineTotal = $qty * $unitCost;
                $totalAmount += $lineTotal;

                $prepared[] = [
                    'product' => $product,
                    'qty' => $qty,
                    'unit_cost' => $unitCost,
                    'line_total' => $lineTotal,
                ];
            }

            $paidAmount = min($totalAmount, (int) $validated['paid_amount']);
            $paymentStatus = $paidAmount >= $totalAmount
                ? 'paid'
                : ($paidAmount > 0 ? 'partial' : 'unpaid');

            $purchase = StockPurchase::create([
                'purchase_code' => $purchaseCode,
                'supplier_id' => $supplier?->id,
                'supplier_name' => $supplierName,
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'payment_status' => $paymentStatus,
                'purchase_date' => $validated['purchase_date'],
                'notes' => $validated['notes'] ?? null,
                'actor_name' => $actorName,
            ]);

            foreach ($prepared as $item) {
                /** @var Product $product */
                $product = $item['product'];
                StockPurchaseItem::create([
                    'stock_purchase_id' => $purchase->id,
                    'product_id' => $product->id,
                    'item_name' => $product->name,
                    'quantity' => $item['qty'],
                    'unit_cost' => $item['unit_cost'],
                    'line_total' => $item['line_total'],
                ]);

                if ($item['unit_cost'] > 0) {
                    $product->update(['cost_price' => $item['unit_cost']]);
                }

                $product->adjustStock(
                    delta: $item['qty'],
                    reason: "Supplier Purchase ({$supplierName})",
                    referenceCode: $purchaseCode,
                    actorName: $actorName,
                    type: 'in',
                );
            }
        });

        return back()->with('success', "Purchase {$purchaseCode} recorded and stock updated.");
    }

    public function updatePurchasePayment(Request $request, StockPurchase $stockPurchase): RedirectResponse
    {
        $validated = $request->validate([
            'paid_amount' => ['required', 'integer', 'min:0', 'max:' . $stockPurchase->total_amount],
        ]);

        $paid = (int) $validated['paid_amount'];
        $status = $paid >= $stockPurchase->total_amount ? 'paid' : ($paid > 0 ? 'partial' : 'unpaid');

        $stockPurchase->update([
            'paid_amount' => $paid,
            'payment_status' => $status,
        ]);

        return back()->with('success', "Supplier payment updated for {$stockPurchase->purchase_code}.");
    }
}
