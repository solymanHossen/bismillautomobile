<?php

namespace App\Notifications;

use App\Models\RentCarBooking;
use App\Services\EmailBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class RentBookingConfirmationMail extends Notification
{
    use Queueable;

    public function __construct(public RentCarBooking $booking) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $brand = EmailBranding::data();
        $trackUrl = EmailBranding::publicActionUrl('/my-account?tab=rentals&highlight='.urlencode($this->booking->reference_code), $brand);
        $tripTypeLabel = $this->booking->trip_type === 'round_trip' ? 'Round Trip' : 'One Way';
        $fareLabel = $this->booking->fare_amount > 0
            ? '৳'.number_format((int) $this->booking->fare_amount)
            : 'Quote on Confirmation';
        $paymentLabel = match ($this->booking->payment_status) {
            'paid' => 'Paid in Full',
            'partial' => 'Partially Paid',
            default => 'Unpaid / Pay on Trip',
        };
        $statusLabel = match ($this->booking->trip_status) {
            'confirmed' => 'Confirmed',
            'on_trip' => 'On Trip',
            'completed' => 'Completed',
            default => 'Pending Confirmation',
        };
        $activeStepIndex = match ($this->booking->trip_status) {
            'confirmed' => 1,
            'on_trip' => 2,
            'completed' => 3,
            default => 0,
        };

        $details = [
            ['label' => 'Vehicle', 'value' => $this->booking->car_name, 'highlight' => true],
            ['label' => 'Route', 'value' => "{$this->booking->from_location} → {$this->booking->to_location}"],
            ['label' => 'Trip Type', 'value' => $tripTypeLabel],
            ['label' => 'Fare Amount', 'value' => $fareLabel, 'highlight' => $this->booking->fare_amount > 0],
            ['label' => 'Payment Status', 'value' => $paymentLabel],
            [
                'label' => 'Pickup Date',
                'value' => $this->booking->pickup_date?->format('d M Y') ?? 'Flexible (Confirm on call)',
            ],
            ['label' => 'Contact Mobile', 'value' => $this->booking->customer_phone],
        ];

        if (filled($this->booking->notes)) {
            $details[] = ['label' => 'Notes', 'value' => $this->booking->notes];
        }

        $isConfirmedOrDone = in_array($this->booking->trip_status, ['confirmed', 'on_trip', 'completed'], true);

        return (new MailMessage)
            ->subject(($isConfirmedOrDone ? 'Rental Booking Confirmed' : 'Rental Booking Received').": {$this->booking->reference_code} — Sky Net Rent A Car")
            ->view(['html' => 'emails.booking-confirmation', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => ($isConfirmedOrDone ? 'Rental Booking Confirmed' : 'Rental Booking Received').": {$this->booking->reference_code}",
                'preheader' => "Ref {$this->booking->reference_code}: {$this->booking->car_name} ({$this->booking->from_location} → {$this->booking->to_location}). Fare: {$fareLabel}.",
                'badge' => 'Sky Net Rent A Car',
                'badgeTone' => $isConfirmedOrDone ? 'emerald' : 'crimson',
                'division' => 'rental',
                'heading' => $isConfirmedOrDone ? 'Rental Booking & Billing Confirmed' : 'Rental Booking Request Received',
                'customerName' => $this->booking->customer_name,
                'intro' => $isConfirmedOrDone
                    ? 'Your Sky Net Rent A Car booking has been confirmed with our Porabari Bazar dispatch team. Here are your trip and billing details.'
                    : 'We have logged your chauffeur-driven rental request with our Porabari Bazar dispatch team. Follow live confirmation and trip progress right from your account.',
                'referenceCode' => $this->booking->reference_code,
                'statusLabel' => $statusLabel,
                'activeStepIndex' => $activeStepIndex,
                'details' => $details,
                'actionUrl' => $trackUrl,
                'actionLabel' => 'Track Live Trip Status',
                'plainLines' => array_merge(
                    [
                        "Assalamu Alaikum {$this->booking->customer_name},",
                        "Your Sky Net Rent A Car booking ({$this->booking->reference_code}) status: {$statusLabel}.",
                    ],
                    array_map(fn (array $row): string => "{$row['label']}: {$row['value']}", $details),
                ),
            ]);
    }
}
