<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\ProductOrder;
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

        $validated = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100'],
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
        ], [
            'payment_method.in' => 'The selected payment method is currently unavailable.',
            'payment_sender_number.required' => 'Please enter the sender mobile number used for payment.',
            'payment_trx_id.required' => 'Please enter the Transaction ID (TrxID) for your payment.',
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

        $paymentMethod = (string) $validated['payment_method'];
        $isMobilePayment = in_array($paymentMethod, ['bkash', 'nagad'], true);
        $deliveryFee = (int) ($paymentConfig['deliveryFee'] ?? 0);
        $totalAmount = ($product->price * $qty) + $deliveryFee;
        $paymentStatus = $isMobilePayment ? 'pending_verification' : 'unpaid';

        $orderCode = 'ORD-'.strtoupper(Str::random(6));

        $user = $request->user();
        $userId = $user?->id;

        if ($user && ! filled($user->phone) && filled($validated['customer_phone'])) {
            $user->forceFill(['phone' => trim($validated['customer_phone'])])->saveQuietly();
        }

        $order = null;

        DB::transaction(function () use (&$order, $userId, $product, $qty, $validated, $orderCode, $deliveryFee, $totalAmount, $paymentMethod, $paymentStatus, $isMobilePayment): void {
            $order = ProductOrder::create([
                'user_id' => $userId,
                'order_code' => $orderCode,
                'product_id' => $product->id,
                'product_name' => $product->name,
                'product_sku' => $product->sku,
                'item_type' => $product->item_type,
                'unit_price' => $product->price,
                'cost_price' => (int) $product->cost_price,
                'delivery_fee' => $deliveryFee,
                'quantity' => $qty,
                'total_amount' => $totalAmount,
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'],
                'delivery_address' => $validated['delivery_address'],
                'order_status' => 'pending',
                'payment_status' => $paymentStatus,
                'payment_method' => $paymentMethod,
                'payment_sender_number' => $isMobilePayment ? trim((string) ($validated['payment_sender_number'] ?? '')) : null,
                'payment_trx_id' => $isMobilePayment ? strtoupper(trim((string) ($validated['payment_trx_id'] ?? ''))) : null,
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
                'productName' => $product->name,
                'quantity' => $qty,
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

            if ($productOrder->product_id) {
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
