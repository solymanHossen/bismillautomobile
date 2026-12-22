<?php

namespace App\Notifications;

use App\Models\JobCard;
use App\Models\JobCardItem;
use App\Services\EmailBranding;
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
        $this->jobCard->loadMissing(['mechanic:id,name', 'items']);

        $brand = EmailBranding::data();
        $mechanicName = $this->jobCard->mechanic?->name ?? 'Workshop Specialist';
        $stage = (string) ($this->jobCard->stage ?: 'ready');
        $isDelivered = $stage === 'delivered';
        $totalAmount = (int) $this->jobCard->total_amount;
        $paidAmount = (int) $this->jobCard->paid_amount;
        $dueAmount = max(0, $totalAmount - $paidAmount);

        $partsItems = $this->jobCard->items->map(fn (JobCardItem $item): array => [
            'name' => $item->item_name,
            'qty' => (int) $item->quantity,
            'total' => (int) $item->line_total,
        ])->values()->all();

        $actionUrl = EmailBranding::publicActionUrl('/my-account?tab=requests', $brand);

        $subject = $isDelivered
            ? "Vehicle Delivered ({$this->jobCard->job_code}) — {$brand['appName']}"
            : "Your Vehicle Service is Complete ({$this->jobCard->job_code}) — {$brand['appName']}";

        return (new MailMessage)
            ->subject($subject)
            ->view(['html' => 'emails.job-card-stage', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => $subject,
                'preheader' => $isDelivered
                    ? "Job {$this->jobCard->job_code} delivered — Total bill ৳".number_format($totalAmount).'. Thank you for visiting Bismillah Automobile.'
                    : "Great news! Your {$this->jobCard->vehicle_model} ({$this->jobCard->job_code}) is ready for pickup at Porabari Bazar.",
                'badge' => $isDelivered ? 'Service Delivered' : 'Ready for Pickup',
                'badgeTone' => 'emerald',
                'heading' => $isDelivered ? 'Your Vehicle Has Been Delivered!' : 'Your Vehicle Is Ready for Pickup!',
                'jobCode' => $this->jobCard->job_code,
                'stage' => $stage,
                'customerName' => $this->jobCard->customer_name,
                'vehicleModel' => $this->jobCard->vehicle_model,
                'vehicleNumber' => $this->jobCard->vehicle_number,
                'mechanicName' => $mechanicName,
                'partsItems' => $partsItems,
                'serviceCharge' => (int) $this->jobCard->service_charge,
                'discount' => (int) $this->jobCard->discount,
                'totalAmount' => $totalAmount,
                'paidAmount' => $paidAmount,
                'dueAmount' => $dueAmount,
                'actionUrl' => $actionUrl,
                'actionLabel' => 'View Job Card & Bill',
                'plainLines' => [
                    "Assalamu Alaikum {$this->jobCard->customer_name},",
                    $isDelivered
                        ? "Your vehicle service ({$this->jobCard->job_code}) has been completed and delivered."
                        : "Great news! Your vehicle ({$this->jobCard->vehicle_model} · {$this->jobCard->vehicle_number}) is ready for pickup.",
                    "Job Code: {$this->jobCard->job_code}",
                    "Mechanic: {$mechanicName}",
                    'Total Bill: ৳'.number_format($totalAmount),
                    $dueAmount > 0 ? 'Balance Due: ৳'.number_format($dueAmount) : 'Payment Status: Paid in Full',
                ],
            ]);
    }
}
