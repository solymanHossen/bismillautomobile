<?php

namespace App\Notifications;

use App\Models\EmailOtp;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PasswordResetOtpNotification extends Notification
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
            ->subject('Password Reset Code — '.$this->otpCode.' | Bismillah Automobile')
            ->view('emails.otp-code', [
                'subjectLine' => 'Password Reset Code — Bismillah Automobile',
                'badge' => 'Password Reset',
                'heading' => 'Reset your password',
                'recipientName' => $notifiable->name ?? 'Customer',
                'intro' => 'We received a request to reset your Bismillah Automobile account password. Enter the 6-digit code below to set a new password.',
                'otpCode' => $this->otpCode,
                'expiresMinutes' => EmailOtp::EXPIRY_MINUTES,
                'outro' => 'If you did not request a password reset, you can safely ignore this email and your password will not change.',
            ]);
    }
}
