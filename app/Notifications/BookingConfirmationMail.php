<?php

namespace App\Notifications;

use App\Models\Booking;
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
        $divisionLabel = $this->booking->division === 'rental' ? 'Sky Net Rent A Car' : 'Workshop Service';

        return (new MailMessage)
            ->subject("Booking Confirmed: {$this->booking->reference_code} — Bismillah Automobile")
            ->greeting("Assalamu Alaikum {$this->booking->full_name},")
            ->line("We have received your {$divisionLabel} booking request.")
            ->line("Reference Code: {$this->booking->reference_code}")
            ->line("Service / Vehicle: {$this->booking->service_or_vehicle}")
            ->when($this->booking->preferred_date, fn (MailMessage $m) => $m->line("Preferred Date: {$this->booking->preferred_date}"))
            ->action('Track My Booking', url('/my-account?tab=requests'))
            ->line('Our Porabari Bazar, Gazipur dispatch team will contact you shortly. Thank you for choosing Bismillah Automobile!');
    }
}
