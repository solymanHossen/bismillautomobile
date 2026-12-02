<?php

namespace App\Notifications;

use App\Models\EmailOtp;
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
        return (new MailMessage)
            ->subject('Verify Your Email — '.$this->otpCode.' | Bismillah Automobile')
            ->view('emails.otp-code', [
                'subjectLine' => 'Verify Your Email — Bismillah Automobile',
                'badge' => 'Email Verification',
                'heading' => 'Verify your email address',
                'recipientName' => $notifiable->name ?? 'Customer',
                'intro' => 'Welcome to Bismillah Automobile! Enter the 6-digit verification code below to activate your account.',
                'otpCode' => $this->otpCode,
                'expiresMinutes' => EmailOtp::EXPIRY_MINUTES,
                'outro' => 'If you did not create an account with Bismillah Automobile, no further action is required.',
            ]);
    }
}
