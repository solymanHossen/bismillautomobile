<?php

namespace App\Notifications;

use App\Models\JobCard;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class JobCardStageMail extends Notification
{
    use Queueable;

    public function __construct(public JobCard $jobCard, public bool $isNewAssignment = false) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mechanicName = $this->jobCard->mechanic?->name ?? 'Workshop Specialist';

        return (new MailMessage)
            ->subject("Your Vehicle Service is Complete ({$this->jobCard->job_code}) — Bismillah Automobile")
            ->greeting("Assalamu Alaikum {$this->jobCard->customer_name},")
            ->line('Great news! Your vehicle service at Bismillah Automobile is now complete and ready.')
            ->line("Job Code: {$this->jobCard->job_code}")
            ->line("Vehicle: {$this->jobCard->vehicle_model} ({$this->jobCard->vehicle_number})")
            ->line("Mechanic: {$mechanicName}")
            ->line('Total Bill: ৳'.number_format((int) $this->jobCard->total_amount))
            ->action('View Job Card & Bill', url('/my-account?tab=requests'))
            ->line('Thank you for trusting Bismillah Automobile & Servicing Center.');
    }
}
