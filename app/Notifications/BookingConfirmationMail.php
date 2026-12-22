<?php

namespace App\Notifications;

use App\Models\Booking;
use App\Services\EmailBranding;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class BookingConfirmationMail extends Notification
{
    use Queueable;

    public function __construct(public Booking $booking) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $brand = EmailBranding::data();
        $isRental = $this->booking->division === 'rental';
        $divisionLabel = $isRental ? 'Sky Net Rent A Car' : 'Workshop Service';
        $trackTab = $isRental ? 'rentals' : 'requests';
        $trackUrl = EmailBranding::publicActionUrl("/my-account?tab={$trackTab}&highlight=".urlencode($this->booking->reference_code), $brand);

        $details = [
            ['label' => 'Division', 'value' => $divisionLabel],
            ['label' => $isRental ? 'Vehicle Category' : 'Service Selected', 'value' => $this->booking->service_or_vehicle, 'highlight' => true],
        ];

        if (filled($this->booking->vehicle_model_or_pickup)) {
            $details[] = [
                'label' => $isRental ? 'Pickup & Route' : 'Vehicle Model',
                'value' => $this->booking->vehicle_model_or_pickup,
            ];
        }

        $details[] = [
            'label' => 'Preferred Date',
            'value' => filled($this->booking->preferred_date) ? $this->booking->preferred_date : 'Flexible (Confirm on call)',
        ];
        $details[] = ['label' => 'Contact Mobile', 'value' => $this->booking->phone];

        if (filled($this->booking->notes)) {
            $details[] = ['label' => 'Notes', 'value' => $this->booking->notes];
        }

        return (new MailMessage)
            ->subject("Booking Confirmed: {$this->booking->reference_code} — {$brand['appName']}")
            ->view(['html' => 'emails.booking-confirmation', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => "Booking Confirmed: {$this->booking->reference_code}",
                'preheader' => "Ref {$this->booking->reference_code} received for {$this->booking->service_or_vehicle}. Track live status in My Account.",
                'badge' => $divisionLabel,
                'badgeTone' => 'crimson',
                'division' => $this->booking->division,
                'heading' => $isRental ? 'Rental Booking Request Received' : 'Workshop Booking Request Received',
                'customerName' => $this->booking->full_name,
                'intro' => $isRental
                    ? 'We have logged your Sky Net Rent A Car reservation with our Porabari Bazar dispatch team. Track live confirmation and trip updates anytime from your account.'
                    : 'We have logged your workshop appointment with our Porabari Bazar service supervisor. Track confirmation and live repair stages anytime from your account.',
                'referenceCode' => $this->booking->reference_code,
                'statusLabel' => 'Pending Confirmation',
                'activeStepIndex' => 0,
                'details' => $details,
                'actionUrl' => $trackUrl,
                'actionLabel' => 'Track Live Progress',
                'plainLines' => array_merge(
                    [
                        "Assalamu Alaikum {$this->booking->full_name},",
                        "Your {$divisionLabel} booking ({$this->booking->reference_code}) has been received.",
                    ],
                    array_map(fn (array $row): string => "{$row['label']}: {$row['value']}", $details),
                ),
            ]);
    }
}
