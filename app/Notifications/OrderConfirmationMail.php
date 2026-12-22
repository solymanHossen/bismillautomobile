<?php

namespace App\Notifications;

use App\Models\ProductOrder;
use App\Models\ProductOrderItem;
use App\Services\EmailBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderConfirmationMail extends Notification
{
    use Queueable;

    public function __construct(public ProductOrder $order) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $brand = EmailBranding::data();

        $orderItems = $this->order->relationLoaded('items')
            ? $this->order->items
            : ($this->order->exists ? $this->order->items()->get() : collect());

        $lineItems = $orderItems->isNotEmpty()
            ? $orderItems->map(fn (ProductOrderItem $item): array => [
                'name' => $item->product_name,
                'sku' => $item->product_sku,
                'unitPrice' => (int) $item->unit_price,
                'quantity' => (int) $item->quantity,
                'lineTotal' => (int) $item->line_total,
            ])->values()->all()
            : [[
                'name' => (string) $this->order->product_name,
                'sku' => $this->order->product_sku,
                'unitPrice' => (int) $this->order->unit_price,
                'quantity' => (int) $this->order->quantity,
                'lineTotal' => (int) $this->order->unit_price * max(1, (int) $this->order->quantity),
            ]];

        $unitPrice = (int) $this->order->unit_price;
        $quantity = (int) $this->order->quantity;
        $subtotal = array_sum(array_column($lineItems, 'lineTotal'));
        $deliveryFee = (int) ($this->order->delivery_fee ?? 0);
        $totalAmount = (int) $this->order->total_amount;

        $paymentMethodLabel = match (strtolower((string) ($this->order->payment_method ?? 'cod'))) {
            'bkash' => 'bKash Payment',
            'nagad' => 'Nagad Payment',
            default => 'Cash on Delivery',
        };

        $actionUrl = EmailBranding::publicActionUrl('/my-account?tab=orders&highlight='.urlencode((string) $this->order->order_code), $brand);

        $plainItemLines = array_map(
            fn (array $item): string => "Item: {$item['name']} × {$item['quantity']} (৳".number_format($item['lineTotal']).')',
            $lineItems,
        );

        return (new MailMessage)
            ->subject("Order Received: {$this->order->order_code} — {$brand['appName']}")
            ->view(['html' => 'emails.order-confirmation', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => "Order Received: {$this->order->order_code}",
                'preheader' => "Order {$this->order->order_code} confirmed — {$this->order->product_name} (Total ৳".number_format($totalAmount).').',
                'badge' => count($lineItems) > 1 ? 'Multi-Item Order' : 'Auto Parts Order',
                'badgeTone' => 'crimson',
                'heading' => 'Order Received & Logged',
                'orderCode' => $this->order->order_code,
                'customerName' => $this->order->customer_name,
                'customerPhone' => $this->order->customer_phone,
                'deliveryAddress' => $this->order->delivery_address,
                'productName' => $this->order->product_name,
                'productSku' => $this->order->product_sku,
                'unitPrice' => $unitPrice,
                'quantity' => $quantity,
                'items' => $lineItems,
                'subtotal' => $subtotal,
                'deliveryFee' => $deliveryFee,
                'totalAmount' => $totalAmount,
                'paymentMethodLabel' => $paymentMethodLabel,
                'paymentTrxId' => $this->order->payment_trx_id,
                'paymentSenderNumber' => $this->order->payment_sender_number,
                'actionUrl' => $actionUrl,
                'actionLabel' => 'View & Track My Order',
                'plainLines' => array_values(array_filter([
                    "Assalamu Alaikum {$this->order->customer_name},",
                    "Order Code: {$this->order->order_code}",
                    ...$plainItemLines,
                    'Total Payable: ৳'.number_format($totalAmount),
                    "Payment Method: {$paymentMethodLabel}",
                    $this->order->payment_trx_id ? "Transaction ID: {$this->order->payment_trx_id}" : null,
                    "Delivery Address: {$this->order->delivery_address}",
                ])),
            ]);
    }
}
