<?php

namespace App\Notifications;

use App\Models\EmailOtp;
use App\Services\EmailBranding;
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
        $brand = EmailBranding::data();
        $recipientName = $notifiable->name ?? 'Valued Customer';
        $expiry = EmailOtp::EXPIRY_MINUTES;

        return (new MailMessage)
            ->subject('Password Reset Code — '.$this->otpCode.' | '.$brand['appName'])
            ->view(['html' => 'emails.otp-code', 'text' => 'emails.plain'], [
                'brand' => $brand,
                'subjectLine' => 'Password Reset Code — '.$brand['appName'],
                'preheader' => "Use verification code {$this->otpCode} to reset your Bismillah Automobile password.",
                'badge' => 'Password Reset',
                'badgeTone' => 'crimson',
                'heading' => 'Reset your password',
                'recipientName' => $recipientName,
                'intro' => 'We received a request to reset your Bismillah Automobile account password. Enter the 6-digit code below to set a new password.',
                'otpCode' => $this->otpCode,
                'expiresMinutes' => $expiry,
                'outro' => 'If you did not request a password reset, you can safely ignore this email and your password will not change.',
                'plainLines' => [
                    "Assalamu Alaikum {$recipientName},",
                    "Your 6-digit password reset code is: {$this->otpCode}",
                    "This code expires in {$expiry} minutes. If you did not request this, ignore this message.",
                ],
            ]);
    }
}
