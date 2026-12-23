<?php

namespace App\Notifications;

use App\Models\PosInvoice;
use App\Models\PosInvoiceItem;
use App\Services\EmailBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PosInvoiceConfirmationMail extends Notification
{
    use Queueable;

    public function __construct(public PosInvoice $invoice) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $this->invoice->loadMissing('items');

        $brand = EmailBranding::data();

        $items = $this->invoice->items->map(fn (PosInvoiceItem $item): array => [
            'name' => $item->item_name,
            'sku' => $item->item_sku,
            'type' => $item->item_type ?: 'product',
            'unitPrice' => (int) $item->unit_price,
            'quantity' => (int) $item->quantity,
            'lineTotal' => (int) $item->line_total,
        ])->values()->all();

        $subtotal = (int) $this->invoice->subtotal;
        $discount = (int) $this->invoice->discount;
        $totalAmount = (int) $this->invoice->total_amount;
        $paidAmount = (int) $this->invoice->paid_amount;
        $dueAmount = max(0, $totalAmount - $paidAmount);

        $paymentStatus = (string) $this->invoice->payment_status;
        $paymentMethodLabel = match (strtolower((string) $this->invoice->payment_method)) {
            'bkash' => 'bKash',
            'nagad' => 'Nagad',
            'bank' => 'Bank Transfer',
            'due' => 'On Account / Due',
            default => 'Cash',
        };

        $sourceLabel = match ($this->invoice->source_type) {
            'product_order' => 'Product Order',
            'rent_booking' => 'Sky Net Rent A Car',
            'job_card' => 'Workshop Job Card',
            'booking' => 'Workshop Service Booking',
            default => null,
        };

        $badge = match ($paymentStatus) {
            'paid' => 'Paid Receipt',
            'partial' => 'Partial Payment',
            default => 'Billing Invoice',
        };

        $badgeTone = match ($paymentStatus) {
            'paid' => 'emerald',
            'partial' => 'amber',
            default => 'crimson',
        };

        $heading = $paymentStatus === 'paid'
            ? 'Payment Confirmed & Official Receipt'
            : 'Official Invoice & Billing Summary';

        $trackTab = match ($this->invoice->source_type) {
            'product_order' => 'orders',
            'rent_booking' => 'rentals',
            default => 'all',
        };

        $actionUrl = EmailBranding::publicActionUrl(
            '/my-account?tab='.$trackTab.($this->invoice->source_reference ? '&highlight='.urlencode($this->invoice->source_reference) : ''),
            $brand,
        );

        $subject = "Invoice {$this->invoice->invoice_code}"
            .($this->invoice->source_reference ? " ({$this->invoice->source_reference})" : '')
            ." — {$brand['appName']}";

        $plainItems = array_map(
            fn (array $item): string => "- {$item['name']} × {$item['quantity']} = ৳".number_format($item['lineTotal']),
            $items,
        );

        return (new MailMessage)
            ->subject($subject)
            ->view(['html' => 'emails.pos-invoice', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => $subject,
                'preheader' => "Invoice {$this->invoice->invoice_code} — Total ৳".number_format($totalAmount)
                    .($dueAmount > 0 ? ', Due ৳'.number_format($dueAmount) : ' (Paid in Full)').'.',
                'badge' => $badge,
                'badgeTone' => $badgeTone,
                'heading' => $heading,
                'invoiceCode' => $this->invoice->invoice_code,
                'sourceLabel' => $sourceLabel,
                'sourceReference' => $this->invoice->source_reference,
                'customerName' => $this->invoice->customer_name,
                'customerPhone' => $this->invoice->customer_phone,
                'customerEmail' => $this->invoice->customer_email,
                'issuedAt' => $this->invoice->created_at?->format('d M Y, h:i A') ?? now()->format('d M Y, h:i A'),
                'actorName' => $this->invoice->actor_name ?: 'Counter Desk',
                'paymentMethodLabel' => $paymentMethodLabel,
                'paymentStatus' => $paymentStatus,
                'items' => $items,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'totalAmount' => $totalAmount,
                'paidAmount' => $paidAmount,
                'dueAmount' => $dueAmount,
                'notes' => $this->invoice->notes,
                'actionUrl' => $actionUrl,
                'actionLabel' => 'View Account & History',
                'plainLines' => array_values(array_filter([
                    "Assalamu Alaikum {$this->invoice->customer_name},",
                    "Thank you for choosing {$brand['appName']}. Here is your official billing receipt.",
                    "Invoice Code: {$this->invoice->invoice_code}",
                    $this->invoice->source_reference ? "Linked Reference: {$this->invoice->source_reference}" : null,
                    ...$plainItems,
                    'Subtotal: ৳'.number_format($subtotal),
                    $discount > 0 ? 'Discount: -৳'.number_format($discount) : null,
                    'Net Payable: ৳'.number_format($totalAmount),
                    "Paid ({$paymentMethodLabel}): ৳".number_format($paidAmount),
                    $dueAmount > 0 ? 'Balance Due: ৳'.number_format($dueAmount) : 'Payment Status: Paid in Full',
                    $this->invoice->notes ? "Notes: {$this->invoice->notes}" : null,
                ])),
            ]);
    }
}
