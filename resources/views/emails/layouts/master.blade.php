@php
    $brand = $brand ?? \App\Services\EmailBranding::data();
    $resolvedLogoSrc = \App\Services\EmailBranding::resolveLogoSrc($message ?? null, $brand);
    $preheaderText = $preheader ?? '';
    $emailTitle = $subjectLine ?? $brand['appName'];
    $badgeText = $badge ?? null;
    $badgeTone = $badgeTone ?? 'crimson'; // crimson | emerald | slate
    $badgeColors = match ($badgeTone) {
        'emerald' => ['bg' => '#ECFDF5', 'text' => '#047857', 'border' => '#A7F3D0'],
        'slate' => ['bg' => '#F3F4F6', 'text' => '#374151', 'border' => '#E5E7EB'],
        default => ['bg' => '#FEF2F2', 'text' => '#B91C1C', 'border' => '#FECACA'],
    };
@endphp
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
    <title>{{ $emailTitle }}</title>
    <!--[if mso]>
    <noscript>
        <xml>
            <o:OfficeDocumentSettings>
                <o:AllowPNG/>
                <o:PixelsPerInch>96</o:PixelsPerInch>
            </o:OfficeDocumentSettings>
        </xml>
    </noscript>
    <![endif]-->
    <style type="text/css">
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
        body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #F3F4F6; }
        a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }
        @media only screen and (max-width: 620px) {
            .email-wrapper { padding: 16px 10px !important; }
            .email-card { border-radius: 16px !important; }
            .email-header { padding: 24px 20px !important; }
            .email-body { padding: 26px 20px !important; }
            .email-footer { padding: 20px 20px 24px 20px !important; }
            .email-h1 { font-size: 20px !important; }
            .otp-digits { font-size: 30px !important; letter-spacing: 8px !important; padding-left: 8px !important; }
            .cta-btn { display: block !important; width: 100% !important; box-sizing: border-box !important; text-align: center !important; }
            .step-label { font-size: 10px !important; }
        }
    </style>
</head>
<body style="margin:0;padding:0;background-color:#F3F4F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#111827;-webkit-font-smoothing:antialiased;">
    @if ($preheaderText !== '')
        <span style="display:none !important;visibility:hidden;mso-hide:all;max-height:0;max-width:0;overflow:hidden;">{{ $preheaderText }}</span>
    @endif

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-wrapper" style="background-color:#F3F4F6;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" class="email-card" style="max-width:580px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E5E7EB;box-shadow:0 18px 40px -16px rgba(15,23,42,0.14);">
                    <!-- Performance Crimson Racing Stripe -->
                    <tr>
                        <td style="height:4px;background-color:#B91C1C;background-image:linear-gradient(90deg,#991B1B 0%,#DC2626 55%,#EF4444 100%);font-size:0;line-height:0;">&nbsp;</td>
                    </tr>

                    <!-- Deep Obsidian Brand Header (uses dynamic Brand Logo with pure-HTML BA crest fallback) -->
                    <tr>
                        <td align="center" class="email-header" style="background-color:#000000;padding:26px 32px 22px 32px;border-bottom:1px solid #1F2430;">
                            @if (! empty($resolvedLogoSrc))
                                @if (! empty($brand['hasPublicUrl']))
                                    <a href="{{ $brand['appUrl'] }}" target="_blank" style="text-decoration:none;display:inline-block;">
                                        <img
                                            src="{{ $resolvedLogoSrc }}"
                                            alt="{{ $brand['logoAlt'] }}"
                                            width="176"
                                            style="display:block;width:176px;max-width:100%;height:auto;border:0;border-radius:8px;margin:0 auto;color:#FFFFFF;font-size:18px;font-weight:800;letter-spacing:0.04em;"
                                        >
                                    </a>
                                @else
                                    <img
                                        src="{{ $resolvedLogoSrc }}"
                                        alt="{{ $brand['logoAlt'] }}"
                                        width="176"
                                        style="display:block;width:176px;max-width:100%;height:auto;border:0;border-radius:8px;margin:0 auto;color:#FFFFFF;font-size:18px;font-weight:800;letter-spacing:0.04em;"
                                    >
                                @endif
                                <div style="margin-top:12px;font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#9CA3AF;">
                                    SERVICING CENTER &nbsp;&bull;&nbsp; SKY NET RENT A CAR
                                </div>
                            @else
                                <!-- Pure-HTML Automotive Brand Crest Fallback (zero broken images) -->
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                                    <tr>
                                        <td align="center" valign="middle" style="padding-right:12px;">
                                            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                                <tr>
                                                    <td align="center" valign="middle" width="42" height="42" style="width:42px;height:42px;border-radius:11px;background-color:#B91C1C;background-image:linear-gradient(135deg,#DC2626 0%,#991B1B 100%);border:1px solid #EF4444;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:17px;font-weight:900;letter-spacing:-0.03em;color:#FFFFFF;text-align:center;">
                                                        BA
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                        <td align="left" valign="middle">
                                            <div style="font-size:17px;font-weight:900;letter-spacing:0.02em;color:#FFFFFF;line-height:1.2;">
                                                BISMILLAH <span style="color:#EF4444;">AUTOMOBILE</span>
                                            </div>
                                            <div style="margin-top:3px;font-size:10px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#9CA3AF;line-height:1.2;">
                                                SERVICING CENTER &nbsp;&bull;&nbsp; SKY NET RENT A CAR
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                            @endif
                        </td>
                    </tr>

                    <!-- Main Content Area -->
                    <tr>
                        <td class="email-body" style="padding:32px 34px 30px 34px;background-color:#FFFFFF;">
                            @if ($badgeText)
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 16px 0;">
                                    <tr>
                                        <td style="padding:5px 12px;border-radius:999px;background-color:{{ $badgeColors['bg'] }};border:1px solid {{ $badgeColors['border'] }};color:{{ $badgeColors['text'] }};font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;line-height:1.2;">
                                            {{ $badgeText }}
                                        </td>
                                    </tr>
                                </table>
                            @endif

                            @yield('content')
                        </td>
                    </tr>

                    <tr>
                        <td class="email-footer" style="padding:24px 32px 26px 32px;background-color:#F9FAFB;border-top:1px solid #ECEEF2;text-align:center;">
                            @if (! empty($brand['hasPublicUrl']))
                                <div style="margin-bottom:14px;font-size:12px;font-weight:700;line-height:1.8;">
                                    <a href="{{ $brand['appUrl'] }}/my-account" style="color:#B91C1C;text-decoration:none;">My Account</a>
                                    <span style="color:#D1D5DB;padding:0 7px;">&bull;</span>
                                    <a href="{{ $brand['appUrl'] }}/services" style="color:#374151;text-decoration:none;">Workshop</a>
                                    <span style="color:#D1D5DB;padding:0 7px;">&bull;</span>
                                    <a href="{{ $brand['appUrl'] }}/rent-car" style="color:#374151;text-decoration:none;">Rent A Car</a>
                                    <span style="color:#D1D5DB;padding:0 7px;">&bull;</span>
                                    <a href="{{ $brand['appUrl'] }}/products" style="color:#374151;text-decoration:none;">Auto Parts</a>
                                </div>
                            @endif

                            <!-- Direct Hotlines -->
                            <div style="font-size:12px;font-weight:600;color:#374151;line-height:1.7;margin-bottom:10px;">
                                Workshop: <a href="{{ $brand['workshopPhoneHref'] }}" style="color:#111827;text-decoration:none;font-weight:700;">{{ $brand['workshopPhone'] }}</a>
                                <span style="color:#D1D5DB;padding:0 6px;">|</span>
                                Sky Net Rental: <a href="{{ $brand['rentalPhoneHref'] }}" style="color:#111827;text-decoration:none;font-weight:700;">{{ $brand['rentalPhone'] }}</a>
                            </div>

                            <!-- Location & Copyright -->
                            <div style="font-size:11px;color:#6B7280;line-height:1.6;">
                                {{ $brand['location'] }}<br>
                                &copy; {{ date('Y') }} {{ $brand['copyright'] }}
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
