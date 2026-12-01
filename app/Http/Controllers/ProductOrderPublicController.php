<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductOrderPublicController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'delivery_address' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $product = Product::findOrFail($validated['product_id']);
        $qty = (int) $validated['quantity'];

        if ($product->stock_status === 'Out of Stock' || $product->stock_qty <= 0) {
            return back()->withErrors([
                'quantity' => 'This item is currently out of stock.',
            ]);
        }

        if ($qty > $product->stock_qty) {
            return back()->withErrors([
                'quantity' => "Only {$product->stock_qty} unit(s) available in stock.",
            ]);
        }

        $orderCode = 'ORD-' . strtoupper(Str::random(6));

        DB::transaction(function () use ($product, $qty, $validated, $orderCode): void {
            ProductOrder::create([
                'order_code' => $orderCode,
                'product_id' => $product->id,
                'product_name' => $product->name,
                'product_sku' => $product->sku,
                'item_type' => $product->item_type,
                'unit_price' => $product->price,
                'quantity' => $qty,
                'total_amount' => $product->price * $qty,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'],
                'delivery_address' => $validated['delivery_address'] ?? null,
                'order_status' => 'pending',
                'payment_status' => 'unpaid',
                'notes' => $validated['notes'] ?? null,
            ]);

            $product->adjustStock(
                delta: -$qty,
                reason: "Online Order ({$validated['customer_name']})",
                referenceCode: $orderCode,
                actorName: $validated['customer_name'],
                type: 'out',
            );
        });

        return back()->with('success', "Order {$orderCode} received! We will contact you shortly to confirm.");
    }
}
