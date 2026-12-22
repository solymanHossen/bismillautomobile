@extends('emails.layouts.master')

@section('content')
    @php
        $isRental = ($division ?? 'workshop') === 'rental';
        $steps = $isRental
            ? ['Requested', 'Confirmed', 'On Trip', 'Completed']
            : ['Requested', 'Confirmed', 'In Workshop', 'Completed'];
        $activeStepIndex = (int) ($activeStepIndex ?? 0);
    @endphp

    <h1 class="email-h1" style="margin:0 0 8px 0;font-size:23px;font-weight:800;letter-spacing:-0.02em;color:#111827;line-height:1.3;">
        {{ $heading ?? 'Booking Request Received' }}
    </h1>

    <p style="margin:0 0 22px 0;font-size:14px;line-height:1.7;color:#4B5563;">
        Assalamu Alaikum <strong style="color:#111827;">{{ $customerName }}</strong>,<br>
        {{ $intro ?? 'We have logged your booking request with our Porabari Bazar dispatch team. You can track every stage live from your account.' }}
    </p>

    <!-- Reference Code & Status Card -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
        <tr>
            <td style="background-color:#090B10;border-radius:14px;padding:16px 20px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        <td valign="middle">
                            <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#9CA3AF;margin-bottom:4px;">
                                Booking Reference
                            </div>
                            <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:20px;font-weight:900;letter-spacing:0.06em;color:#FFFFFF;">
                                {{ $referenceCode }}
                            </div>
                        </td>
                        <td align="right" valign="middle">
                            <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:#FEF3C7;color:#92400E;font-size:11px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;">
                                {{ $statusLabel ?? 'Pending Confirmation' }}
                            </span>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Live 4-Step Booking Process Indicator -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px 0;background-color:#FAFAFA;border:1px solid #ECEEF2;border-radius:14px;">
        <tr>
            <td style="padding:16px 14px 14px 14px;">
                <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#6B7280;margin-bottom:12px;text-align:center;">
                    Live Booking Progress
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        @foreach ($steps as $idx => $stepLabel)
                            @php
                                $isDone = $idx < $activeStepIndex;
                                $isCurrent = $idx === $activeStepIndex;
                                $dotBg = $isDone || $isCurrent ? '#B91C1C' : '#E5E7EB';
                                $dotText = $isDone || $isCurrent ? '#FFFFFF' : '#6B7280';
                                $labelColor = $isCurrent ? '#B91C1C' : ($isDone ? '#111827' : '#9CA3AF');
                                $labelWeight = $isCurrent || $isDone ? '800' : '600';
                            @endphp
                            <td width="25%" align="center" valign="top" style="padding:0 3px;">
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                                    <tr>
                                        <td align="center" valign="middle" width="26" height="26" style="width:26px;height:26px;border-radius:999px;background-color:{{ $dotBg }};color:{{ $dotText }};font-size:11px;font-weight:800;text-align:center;line-height:26px;">
                                            {{ $isDone ? '✓' : ($idx + 1) }}
                                        </td>
                                    </tr>
                                </table>
                                <div class="step-label" style="margin-top:6px;font-size:11px;font-weight:{{ $labelWeight }};color:{{ $labelColor }};line-height:1.25;">
                                    {{ $stepLabel }}
                                </div>
                            </td>
                        @endforeach
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Structured Booking Details Table -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;border:1px solid #E5E7EB;border-radius:14px;overflow:hidden;">
        <tr>
            <td colspan="2" style="background-color:#F9FAFB;padding:11px 18px;border-bottom:1px solid #E5E7EB;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#374151;">
                Booking Summary
            </td>
        </tr>
        @foreach ($details as $row)
            <tr>
                <td width="40%" valign="top" style="padding:11px 18px;border-bottom:{{ $loop->last ? '0' : '1px solid #F3F4F6' }};font-size:13px;font-weight:600;color:#6B7280;">
                    {{ $row['label'] }}
                </td>
                <td width="60%" valign="top" align="right" style="padding:11px 18px;border-bottom:{{ $loop->last ? '0' : '1px solid #F3F4F6' }};font-size:13px;font-weight:{{ ! empty($row['highlight']) ? '800' : '700' }};color:{{ ! empty($row['highlight']) ? '#B91C1C' : '#111827' }};">
                    {{ $row['value'] }}
                </td>
            </tr>
        @endforeach
    </table>

    @if (! empty($actionUrl))
        <!-- Primary Action Button -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
            <tr>
                <td align="center">
                    <a href="{{ $actionUrl }}" target="_blank" class="cta-btn" style="display:inline-block;padding:14px 32px;border-radius:999px;background-color:#B91C1C;color:#FFFFFF;font-size:14px;font-weight:800;text-decoration:none;letter-spacing:0.01em;">
                        {{ $actionLabel ?? 'Track Live Progress' }} &rarr;
                    </a>
                </td>
            </tr>
        </table>
    @endif

    <p style="margin:0;font-size:13px;line-height:1.65;color:#6B7280;text-align:center;">
        Need to update your schedule or speak with dispatch? Call us directly anytime—our Porabari Bazar team is ready to help.
    </p>
@endsection
