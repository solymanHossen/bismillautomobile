@extends('emails.layouts.master')

@section('content')
    @php
        $stages = [
            'inspection' => 'Inspect',
            'working' => 'Working',
            'painting' => 'Paint',
            'ready' => 'Ready',
            'delivered' => 'Delivered',
        ];
        $stageKeys = array_keys($stages);
        $currentStageIdx = array_search($stage ?? 'ready', $stageKeys, true);
        if ($currentStageIdx === false) {
            $currentStageIdx = 3;
        }
        $isNew = (bool) ($isNewAssignment ?? (($stage ?? 'ready') === 'inspection'));
        $isDelivered = ($stage ?? 'ready') === 'delivered';
    @endphp

    <h1 class="email-h1" style="margin:0 0 8px 0;font-size:23px;font-weight:800;letter-spacing:-0.02em;color:#111827;line-height:1.3;">
        {{ $heading ?? ($isDelivered ? 'Your Vehicle Has Been Delivered!' : 'Your Vehicle Is Ready for Pickup!') }}
    </h1>

    <p style="margin:0 0 22px 0;font-size:14px;line-height:1.7;color:#4B5563;">
        Assalamu Alaikum <strong style="color:#111827;">{{ $customerName }}</strong>,<br>
        {{ $isNew
            ? 'Your vehicle has been checked into Bismillah Automobile & Servicing Center and a workshop job card has been opened. Here is your job confirmation and billing breakdown.'
            : ($isDelivered
                ? 'Thank you for servicing your vehicle at Bismillah Automobile & Servicing Center. Here is a summary of your completed job card and bill.'
                : 'Great news! Our workshop team has finished servicing your vehicle and completed supervisor quality checks. It is ready for pickup at Porabari Bazar.') }}
    </p>

    <!-- Job Code & Stage Bar -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
        <tr>
            <td style="background-color:#090B10;border-radius:14px;padding:16px 20px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        <td valign="middle">
                            <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#9CA3AF;margin-bottom:4px;">
                                Workshop Job Card
                            </div>
                            <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:20px;font-weight:900;letter-spacing:0.06em;color:#FFFFFF;">
                                {{ $jobCode }}
                            </div>
                        </td>
                        <td align="right" valign="middle">
                            <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:{{ $isNew ? '#FEF2F2' : '#ECFDF5' }};color:{{ $isNew ? '#B91C1C' : '#047857' }};font-size:11px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;">
                                {{ $isNew ? 'Inspection / Opened' : ($isDelivered ? 'Delivered' : 'Ready for Pickup') }}
                            </span>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Visual 5-Step Workshop Pipeline -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px 0;background-color:#FAFAFA;border:1px solid #ECEEF2;border-radius:14px;">
        <tr>
            <td style="padding:16px 10px 14px 10px;">
                <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#6B7280;margin-bottom:12px;text-align:center;">
                    Workshop Repair Progress
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        @foreach ($stages as $stageKey => $stageLabel)
                            @php
                                $idx = $loop->index;
                                $isDone = $idx < $currentStageIdx || ($idx === $currentStageIdx && $isDelivered);
                                $isCurrent = $idx === $currentStageIdx && ! $isDelivered;
                                $dotBg = $isDone ? '#059669' : ($isCurrent ? '#B91C1C' : '#E5E7EB');
                                $dotText = $isDone || $isCurrent ? '#FFFFFF' : '#6B7280';
                                $labelColor = $isCurrent ? '#B91C1C' : ($isDone ? '#047857' : '#9CA3AF');
                            @endphp
                            <td width="20%" align="center" valign="top" style="padding:0 2px;">
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                                    <tr>
                                        <td align="center" valign="middle" width="24" height="24" style="width:24px;height:24px;border-radius:999px;background-color:{{ $dotBg }};color:{{ $dotText }};font-size:11px;font-weight:800;text-align:center;line-height:24px;">
                                            {{ $isDone ? '✓' : ($idx + 1) }}
                                        </td>
                                    </tr>
                                </table>
                                <div class="step-label" style="margin-top:6px;font-size:10px;font-weight:700;color:{{ $labelColor }};line-height:1.25;">
                                    {{ $stageLabel }}
                                </div>
                            </td>
                        @endforeach
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Vehicle & Billing Summary -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;border:1px solid #E5E7EB;border-radius:14px;overflow:hidden;">
        <tr>
            <td colspan="2" style="background-color:#F9FAFB;padding:11px 18px;border-bottom:1px solid #E5E7EB;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#374151;">
                Service &amp; Billing Summary
            </td>
        </tr>
        <tr>
            <td width="42%" style="padding:11px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#6B7280;">Vehicle</td>
            <td width="58%" align="right" style="padding:11px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:700;color:#111827;">
                {{ $vehicleModel }} ({{ $vehicleNumber }})
            </td>
        </tr>
        <tr>
            <td style="padding:11px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#6B7280;">Assigned Mechanic</td>
            <td align="right" style="padding:11px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:700;color:#111827;">
                {{ $mechanicName }}
            </td>
        </tr>
        @if (! empty($partsItems))
            @foreach ($partsItems as $part)
                <tr>
                    <td style="padding:9px 18px;border-bottom:1px solid #F3F4F6;font-size:12px;color:#4B5563;">
                        {{ $part['name'] }} &times; {{ $part['qty'] }}
                    </td>
                    <td align="right" style="padding:9px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:12px;font-weight:700;color:#111827;">
                        &#2547;{{ number_format($part['total']) }}
                    </td>
                </tr>
            @endforeach
        @endif
        @if ($serviceCharge > 0)
            <tr>
                <td style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#6B7280;">Service Charge</td>
                <td align="right" style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:13px;font-weight:700;color:#111827;">
                    &#2547;{{ number_format($serviceCharge) }}
                </td>
            </tr>
        @endif
        @if ($discount > 0)
            <tr>
                <td style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#047857;">Discount</td>
                <td align="right" style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:13px;font-weight:700;color:#047857;">
                    -&#2547;{{ number_format($discount) }}
                </td>
            </tr>
        @endif
        <tr>
            <td style="padding:14px 18px;background-color:#FFF8F8;font-size:14px;font-weight:800;color:#111827;">Total Bill</td>
            <td align="right" style="padding:14px 18px;background-color:#FFF8F8;font-family:monospace;font-size:18px;font-weight:900;color:#B91C1C;">
                &#2547;{{ number_format($totalAmount) }}
            </td>
        </tr>
        @if ($dueAmount > 0)
            <tr>
                <td style="padding:10px 18px;background-color:#FFFBEB;font-size:13px;font-weight:700;color:#92400E;">Remaining Balance Due</td>
                <td align="right" style="padding:10px 18px;background-color:#FFFBEB;font-family:monospace;font-size:14px;font-weight:800;color:#92400E;">
                    &#2547;{{ number_format($dueAmount) }}
                </td>
            </tr>
        @elseif ($totalAmount > 0)
            <tr>
                <td colspan="2" align="center" style="padding:10px 18px;background-color:#ECFDF5;font-size:12px;font-weight:800;color:#047857;">
                    &#10003; Paid in Full
                </td>
            </tr>
        @endif
    </table>

    @if (! empty($actionUrl))
        <!-- Primary Action Button -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px 0;">
            <tr>
                <td align="center">
                    <a href="{{ $actionUrl }}" target="_blank" class="cta-btn" style="display:inline-block;padding:14px 32px;border-radius:999px;background-color:#B91C1C;color:#FFFFFF;font-size:14px;font-weight:800;text-decoration:none;letter-spacing:0.01em;">
                        View Job Card &amp; Bill &rarr;
                    </a>
                </td>
            </tr>
        </table>
    @endif

    <p style="margin:0;font-size:13px;line-height:1.65;color:#6B7280;text-align:center;">
        Thank you for trusting Bismillah Automobile &amp; Servicing Center. We look forward to seeing you!
    </p>
@endsection
