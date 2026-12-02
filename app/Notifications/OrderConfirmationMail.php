<?php

namespace App\Notifications;

use App\Models\ProductOrder;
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
        return (new MailMessage)
            ->subject("Order Received: {$this->order->order_code} — Bismillah Automobile")
            ->greeting("Assalamu Alaikum {$this->order->customer_name},")
            ->line('Thank you for ordering from Bismillah Automobile.')
            ->line("Order Code: {$this->order->order_code}")
            ->line("Item: {$this->order->product_name} × {$this->order->quantity}")
            ->line('Total Amount: ৳'.number_format((int) $this->order->total_amount))
            ->action('View My Orders', url('/my-account?tab=orders'))
            ->line('We will notify you once your order is confirmed and dispatched.');
    }
}
