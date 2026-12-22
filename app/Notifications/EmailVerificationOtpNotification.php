<?php

namespace App\Notifications;

use App\Models\EmailOtp;
use App\Services\EmailBranding;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class EmailVerificationOtpNotification extends Notification
{
    public function __construct(public readonly string $otpCode) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $brand = EmailBranding::data();
        $recipientName = $notifiable->name ?? 'Valued Customer';
        $expiry = EmailOtp::EXPIRY_MINUTES;

        return (new MailMessage)
            ->subject('Verify Your Email — '.$this->otpCode.' | '.$brand['appName'])
            ->view(['html' => 'emails.otp-code', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => 'Verify Your Email — '.$brand['appName'],
                'preheader' => "Your 6-digit verification code is {$this->otpCode}. Valid for {$expiry} minutes.",
                'badge' => 'Email Verification',
                'badgeTone' => 'crimson',
                'heading' => 'Verify your email address',
                'recipientName' => $recipientName,
                'intro' => 'Welcome to Bismillah Automobile! Enter the 6-digit verification code below to activate your account and track your bookings live.',
                'otpCode' => $this->otpCode,
                'expiresMinutes' => $expiry,
                'outro' => 'If you did not create an account with Bismillah Automobile, no further action is required.',
                'plainLines' => [
                    "Assalamu Alaikum {$recipientName},",
                    "Your 6-digit email verification code is: {$this->otpCode}",
                    "This code expires in {$expiry} minutes. Never share it with anyone.",
                ],
            ]);
    }
}
