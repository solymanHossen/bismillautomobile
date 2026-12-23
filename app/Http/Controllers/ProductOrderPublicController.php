<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\ProductOrderItem;
use App\Notifications\OrderConfirmationMail;
use App\Services\PaymentSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductOrderPublicController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $enabledMethods = PaymentSettings::enabledMethods();
        $paymentConfig = PaymentSettings::getPublicConfig();

        $isMultiItemRequest = is_array($request->input('items')) && count($request->input('items')) > 0;

        $rules = [
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'delivery_address' => ['required', 'string', 'max:255'],
            'payment_method' => ['required', Rule::in($enabledMethods)],
            'payment_sender_number' => [
                Rule::requiredIf(fn () => in_array($request->input('payment_method'), ['bkash', 'nagad'], true)),
                'nullable',
                'string',
                'max:30',
            ],
            'payment_trx_id' => [
                Rule::requiredIf(fn () => in_array($request->input('payment_method'), ['bkash', 'nagad'], true)),
                'nullable',
                'string',
                'max:80',
            ],
            'notes' => ['nullable', 'string', 'max:500'],
        ];

        if ($isMultiItemRequest) {
            $rules['items'] = ['required', 'array', 'min:1', 'max:50'];
            $rules['items.*.product_id'] = ['required', 'integer', 'exists:products,id'];
            $rules['items.*.quantity'] = ['required', 'integer', 'min:1', 'max:100'];
        } else {
            $rules['product_id'] = ['required', 'integer', 'exists:products,id'];
            $rules['quantity'] = ['required', 'integer', 'min:1', 'max:100'];
        }

        $validated = $request->validate($rules, [
            'items.required' => 'Your cart is empty. Please add at least one product before placing an order.',
            'items.min' => 'Your cart is empty. Please add at least one product before placing an order.',
            'payment_method.in' => 'The selected payment method is currently unavailable.',
            'payment_sender_number.required' => 'Please enter the sender mobile number used for payment.',
            'payment_trx_id.required' => 'Please enter the Transaction ID (TrxID) for your payment.',
        ]);

        // Normalize single or multi-item request into deduplicated [product_id => quantity]
        /** @var array<int, int> $requestedQuantities */
        $requestedQuantities = [];
        if ($isMultiItemRequest) {
            foreach ($validated['items'] as $entry) {
                $pid = (int) $entry['product_id'];
                $qty = (int) $entry['quantity'];
                $requestedQuantities[$pid] = ($requestedQuantities[$pid] ?? 0) + $qty;
            }
        } else {
            $requestedQuantities[(int) $validated['product_id']] = (int) $validated['quantity'];
        }

        $productsById = Product::query()
            ->whereIn('id', array_keys($requestedQuantities))
            ->get()
            ->keyBy('id');

        /** @var list<array{product: Product, quantity: int, line_total: int}> $resolvedLines */
        $resolvedLines = [];
        $errorKey = $isMultiItemRequest ? 'items' : 'quantity';

        foreach ($requestedQuantities as $productId => $qty) {
            /** @var Product|null $product */
            $product = $productsById->get($productId);

            if (! $product || ! $product->is_active) {
                return back()->withErrors([
                    $errorKey => 'One of the selected items is no longer available.',
                ]);
            }

            if ($product->stock_status === 'Out of Stock' || $product->stock_qty <= 0) {
                return back()->withErrors([
                    $errorKey => $isMultiItemRequest
                        ? "{$product->name} is currently out of stock. Please remove it from your cart."
                        : 'This item is currently out of stock.',
                ]);
            }

            if ($qty > $product->stock_qty) {
                return back()->withErrors([
                    $errorKey => $isMultiItemRequest
                        ? "Only {$product->stock_qty} unit(s) of {$product->name} available in stock."
                        : "Only {$product->stock_qty} unit(s) available in stock.",
                ]);
            }

            $resolvedLines[] = [
                'product' => $product,
                'quantity' => $qty,
                'line_total' => (int) $product->price * $qty,
            ];
        }

        $paymentMethod = (string) $validated['payment_method'];
        $isMobilePayment = in_array($paymentMethod, ['bkash', 'nagad'], true);
        $deliveryFee = (int) ($paymentConfig['deliveryFee'] ?? 0);
        $itemsSubtotal = array_sum(array_column($resolvedLines, 'line_total'));
        $totalQty = array_sum(array_column($resolvedLines, 'quantity'));
        $totalCost = array_sum(array_map(
            fn (array $line): int => (int) $line['product']->cost_price * $line['quantity'],
            $resolvedLines,
        ));
        $totalAmount = $itemsSubtotal + $deliveryFee;
        $paymentStatus = $isMobilePayment ? 'pending_verification' : 'unpaid';

        $orderCode = 'ORD-'.strtoupper(Str::random(6));
        $lineCount = count($resolvedLines);
        $firstLine = $resolvedLines[0];
        $firstProduct = $firstLine['product'];

        $summaryProductId = $lineCount === 1 ? $firstProduct->id : null;
        $summaryProductName = $lineCount === 1
            ? $firstProduct->name
            : "{$firstProduct->name} + ".($lineCount - 1).' more '.Str::plural('item', $lineCount - 1);
        $summaryProductSku = $lineCount === 1 ? $firstProduct->sku : "{$lineCount} ITEMS";
        $summaryUnitPrice = $lineCount === 1 ? (int) $firstProduct->price : $itemsSubtotal;
        $summaryCostPrice = $lineCount === 1
            ? (int) $firstProduct->cost_price
            : (int) round($totalCost / max(1, $totalQty));

        $user = $request->user();
        $userId = $user?->id;
        $userEmail = $user?->email;

        if ($user && ! filled($user->phone) && filled($validated['customer_phone'])) {
            $user->forceFill(['phone' => trim($validated['customer_phone'])])->saveQuietly();
        }

        $order = null;

        DB::transaction(function () use (
            &$order,
            $userId,
            $userEmail,
            $resolvedLines,
            $summaryProductId,
            $summaryProductName,
            $summaryProductSku,
            $firstProduct,
            $summaryUnitPrice,
            $summaryCostPrice,
            $totalQty,
            $validated,
            $orderCode,
            $deliveryFee,
            $totalAmount,
            $paymentMethod,
            $paymentStatus,
            $isMobilePayment,
        ): void {
            $order = ProductOrder::create([
                'user_id' => $userId,
                'order_code' => $orderCode,
                'product_id' => $summaryProductId,
                'product_name' => $summaryProductName,
                'product_sku' => $summaryProductSku,
                'item_type' => $firstProduct->item_type,
                'unit_price' => $summaryUnitPrice,
                'cost_price' => $summaryCostPrice,
                'delivery_fee' => $deliveryFee,
                'quantity' => $totalQty,
                'total_amount' => $totalAmount,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'],
                'customer_email' => $userEmail,
                'delivery_address' => $validated['delivery_address'],
                'order_status' => 'pending',
                'payment_status' => $paymentStatus,
                'payment_method' => $paymentMethod,
                'payment_sender_number' => $isMobilePayment ? trim((string) ($validated['payment_sender_number'] ?? '')) : null,
                'payment_trx_id' => $isMobilePayment ? strtoupper(trim((string) ($validated['payment_trx_id'] ?? ''))) : null,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($resolvedLines as $line) {
                /** @var Product $product */
                $product = Product::lockForUpdate()->findOrFail($line['product']->id);
                $qty = $line['quantity'];

                ProductOrderItem::create([
                    'product_order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'item_type' => $product->item_type,
                    'unit_price' => (int) $product->price,
                    'cost_price' => (int) $product->cost_price,
                    'quantity' => $qty,
                    'line_total' => (int) $product->price * $qty,
                ]);

                $product->adjustStock(
                    delta: -$qty,
                    reason: "Online Order ({$validated['customer_name']})",
                    referenceCode: $orderCode,
                    actorName: $validated['customer_name'],
                    type: 'out',
                );
            }
        });

        if ($order) {
            $order->load('items');
        }

        if ($order && filled($request->user()?->email)) {
            try {
                Notification::route('mail', $request->user()->email)->notify(new OrderConfirmationMail($order));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return back()
            ->with('success', "Order {$orderCode} received! Track live progress in My Account.")
            ->with('orderSuccess', [
                'orderCode' => $orderCode,
                'productName' => $summaryProductName,
                'quantity' => $totalQty,
                'itemCount' => $lineCount,
                'items' => $order?->items->map->toFrontendArray()->values()->all() ?? [],
                'deliveryFee' => $deliveryFee,
                'totalAmount' => $totalAmount,
                'orderStatus' => 'pending',
                'paymentMethod' => $paymentMethod,
                'paymentStatus' => $paymentStatus,
                'paymentTrxId' => $isMobilePayment ? strtoupper(trim((string) ($validated['payment_trx_id'] ?? ''))) : null,
                'trackUrl' => route('customer.account', ['tab' => 'orders', 'highlight' => $orderCode], false),
            ]);
    }

    public function cancel(Request $request, ProductOrder $productOrder): RedirectResponse
    {
        $user = $request->user();

        if (! $user || (int) $productOrder->user_id !== (int) $user->id) {
            abort(403, 'You can only cancel your own orders.');
        }

        if ($productOrder->order_status !== 'pending') {
            return back()->with('error', 'This order is already processed. Please contact our parts desk for changes.');
        }

        DB::transaction(function () use ($productOrder, $user): void {
            $productOrder->update(['order_status' => 'cancelled']);
            $productOrder->load('items');

            if ($productOrder->items->isNotEmpty()) {
                foreach ($productOrder->items as $item) {
                    if (! $item->product_id) {
                        continue;
                    }
                    $product = Product::lockForUpdate()->find($item->product_id);
                    if ($product) {
                        $product->adjustStock(
                            delta: (int) $item->quantity,
                            reason: "Customer Cancelled Order ({$productOrder->order_code})",
                            referenceCode: $productOrder->order_code,
                            actorName: $user->name,
                            type: 'in',
                        );
                    }
                }
            } elseif ($productOrder->product_id) {
                $product = Product::lockForUpdate()->find($productOrder->product_id);
                if ($product) {
                    $product->adjustStock(
                        delta: (int) $productOrder->quantity,
                        reason: "Customer Cancelled Order ({$productOrder->order_code})",
                        referenceCode: $productOrder->order_code,
                        actorName: $user->name,
                        type: 'in',
                    );
                }
            }
        });

        return back()->with('success', "Order {$productOrder->order_code} has been cancelled.");
    }
}
