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

        $details = [
            ['label' => 'Vehicle', 'value' => $this->booking->car_name, 'highlight' => true],
            ['label' => 'Route', 'value' => "{$this->booking->from_location} → {$this->booking->to_location}"],
            ['label' => 'Trip Type', 'value' => $tripTypeLabel],
            ['label' => 'Estimated Fare', 'value' => $fareLabel, 'highlight' => $this->booking->fare_amount > 0],
            [
                'label' => 'Pickup Date',
                'value' => $this->booking->pickup_date?->format('d M Y') ?? 'Flexible (Confirm on call)',
            ],
            ['label' => 'Contact Mobile', 'value' => $this->booking->customer_phone],
        ];

        if (filled($this->booking->notes)) {
            $details[] = ['label' => 'Notes', 'value' => $this->booking->notes];
        }

        return (new MailMessage)
            ->subject("Rental Booking Received: {$this->booking->reference_code} — Sky Net Rent A Car")
            ->view(['html' => 'emails.booking-confirmation', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => "Rental Booking Received: {$this->booking->reference_code}",
                'preheader' => "Ref {$this->booking->reference_code}: {$this->booking->car_name} ({$this->booking->from_location} → {$this->booking->to_location}). Track live progress.",
                'badge' => 'Sky Net Rent A Car',
                'badgeTone' => 'crimson',
                'division' => 'rental',
                'heading' => 'Rental Booking Request Received',
                'customerName' => $this->booking->customer_name,
                'intro' => 'We have logged your chauffeur-driven rental request with our Porabari Bazar dispatch team. Follow live confirmation and trip progress right from your account.',
                'referenceCode' => $this->booking->reference_code,
                'statusLabel' => 'Pending Confirmation',
                'activeStepIndex' => 0,
                'details' => $details,
                'actionUrl' => $trackUrl,
                'actionLabel' => 'Track Live Trip Status',
                'plainLines' => array_merge(
                    [
                        "Assalamu Alaikum {$this->booking->customer_name},",
                        "Your Sky Net Rent A Car booking ({$this->booking->reference_code}) has been received.",
                    ],
                    array_map(fn (array $row): string => "{$row['label']}: {$row['value']}", $details),
                ),
            ]);
    }
}
