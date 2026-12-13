<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subjectLine ?? config('app.name', 'Bismillah Automobile') }}</title>
</head>
<body style="margin:0;padding:0;background-color:#F7F5F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#111827;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F5F2;padding:36px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:540px;background-color:#FFFFFF;border-radius:22px;overflow:hidden;box-shadow:0 16px 42px -12px rgba(17,24,39,0.12);">
                    <!-- Top Brand Accent Bar -->
                    <tr>
                        <td style="height:4px;background:linear-gradient(90deg,#B91C1C 0%,#DC2626 60%,#F87171 100%);font-size:0;line-height:0;">&nbsp;</td>
                    </tr>

                    <!-- Project Logo Header -->
                    <tr>
                        <td align="center" style="padding:30px 32px 20px 32px;background:linear-gradient(180deg,#FFF8F8 0%,#FFFFFF 100%);border-bottom:1px solid #F3F4F6;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td valign="middle" align="center">
                                        @php
                                            $configuredLogo = \App\Services\SiteSettings::getFooterConfig()['brandLogo'] ?? '/images/main-logo.jpg';
                                            $logoPath = str_starts_with($configuredLogo, '/storage/')
                                                ? storage_path('app/public/'.substr($configuredLogo, strlen('/storage/')))
                                                : public_path(ltrim($configuredLogo, '/'));
                                            if (! file_exists($logoPath)) {
                                                $logoPath = public_path('images/main-logo.jpg');
                                            }
                                            $logoSrc = (isset($message) && file_exists($logoPath))
                                                ? $message->embed($logoPath)
                                                : asset(ltrim($configuredLogo, '/'));
                                        @endphp
                                        <img src="{{ $logoSrc }}" alt="{{ \App\Services\SiteSettings::getFooterConfig()['brandLogoAlt'] ?? 'Bismillah Automobile' }}" width="158" height="120" style="display:block;height:auto;width:158px;max-width:100%;border:0;">
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td style="padding:32px 32px 28px 32px;">
                            <div style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#FEF2F2;color:#B91C1C;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:16px;">
                                {{ $badge ?? 'Security Verification' }}
                            </div>

                            <h1 style="margin:0 0 10px 0;font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#111827;line-height:1.3;">
                                {{ $heading ?? 'Your Verification Code' }}
                            </h1>

                            <p style="margin:0 0 24px 0;font-size:14px;line-height:1.65;color:#4B5563;">
                                Hello <strong style="color:#111827;">{{ $recipientName ?? 'Valued Customer' }}</strong>,<br>
                                {{ $intro ?? 'Use the 6-digit verification code below to complete your request.' }}
                            </p>

                            <!-- 6-Digit OTP Box -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;">
                                <tr>
                                    <td align="center" style="background-color:#FAFAFA;border:1.5px dashed #E5E7EB;border-radius:16px;padding:24px 16px;">
                                        <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6B7280;margin-bottom:10px;">
                                            One-Time Passcode (OTP)
                                        </div>
                                        <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:36px;font-weight:900;letter-spacing:10px;color:#B91C1C;line-height:1.1;padding-left:10px;">
                                            {{ $otpCode }}
                                        </div>
                                        <div style="margin-top:12px;font-size:12px;font-weight:600;color:#6B7280;">
                                            Valid for <strong style="color:#111827;">{{ $expiresMinutes ?? 10 }} minutes</strong> · Do not share this code
                                        </div>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0;font-size:13px;line-height:1.6;color:#6B7280;">
                                {{ $outro ?? 'If you did not request this code, you can safely ignore this email—your account remains secure.' }}
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding:20px 32px 24px 32px;background-color:#F9FAFB;border-top:1px solid #F3F4F6;text-align:center;">
                            <div style="font-size:12px;font-weight:700;color:#111827;margin-bottom:4px;">
                                Bismillah Automobile &amp; Servicing Center · Sky Net Rent A Car
                            </div>
                            <div style="font-size:11px;color:#6B7280;line-height:1.5;">
                                Porabari Bazar, Gazipur · Workshop: 01723-955460 · Rental: 01946-949100<br>
                                &copy; {{ date('Y') }} {{ config('app.name', 'Bismillah Automobile') }}. All rights reserved.
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
