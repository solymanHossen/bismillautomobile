@extends('emails.layouts.master')

@section('content')
    <h1 class="email-h1" style="margin:0 0 10px 0;font-size:23px;font-weight:800;letter-spacing:-0.02em;color:#111827;line-height:1.3;">
        {{ $heading ?? 'Your Verification Code' }}
    </h1>

    <p style="margin:0 0 24px 0;font-size:14px;line-height:1.7;color:#4B5563;">
        Assalamu Alaikum <strong style="color:#111827;">{{ $recipientName ?? 'Valued Customer' }}</strong>,<br>
        {{ $intro ?? 'Use the 6-digit verification code below to complete your request.' }}
    </p>

    <!-- 6-Digit One-Time Passcode Card -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px 0;">
        <tr>
            <td align="center" style="background-color:#FAFAFA;border:1.5px dashed #DC2626;border-radius:16px;padding:26px 18px;">
                <div style="font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#6B7280;margin-bottom:12px;">
                    6-Digit Verification Code
                </div>
                <div class="otp-digits" style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:38px;font-weight:900;letter-spacing:10px;color:#B91C1C;line-height:1.1;padding-left:10px;">
                    {{ $otpCode }}
                </div>
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin-top:16px;">
                    <tr>
                        <td style="padding:5px 12px;border-radius:999px;background-color:#FFFFFF;border:1px solid #E5E7EB;font-size:12px;font-weight:600;color:#4B5563;">
                            Expires in <strong style="color:#111827;">{{ $expiresMinutes ?? 10 }} minutes</strong>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Security Notice -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
        <tr>
            <td style="background-color:#F9FAFB;border-left:3px solid #B91C1C;border-radius:0 10px 10px 0;padding:12px 14px;font-size:12px;line-height:1.6;color:#4B5563;">
                <strong style="color:#111827;">Security tip:</strong> Never share this code with anyone. Bismillah Automobile staff will never ask you for your verification code.
            </td>
        </tr>
    </table>

    <p style="margin:0;font-size:13px;line-height:1.65;color:#6B7280;">
        {{ $outro ?? 'If you did not request this code, you can safely ignore this email—your account remains secure.' }}
    </p>
@endsection
