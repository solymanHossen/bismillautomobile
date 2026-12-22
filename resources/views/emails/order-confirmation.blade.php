@extends('emails.layouts.master')

@section('content')
    <h1 class="email-h1" style="margin:0 0 8px 0;font-size:23px;font-weight:800;letter-spacing:-0.02em;color:#111827;line-height:1.3;">
        Order Received &amp; Logged
    </h1>

    <p style="margin:0 0 22px 0;font-size:14px;line-height:1.7;color:#4B5563;">
        Assalamu Alaikum <strong style="color:#111827;">{{ $customerName }}</strong>,<br>
        Thank you for ordering from Bismillah Automobile. We have received your order and will notify you as soon as it is confirmed and dispatched.
    </p>

    <!-- Order Code & Payment Pill Bar -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
        <tr>
            <td style="background-color:#090B10;border-radius:14px;padding:16px 20px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        <td valign="middle">
                            <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#9CA3AF;margin-bottom:4px;">
                                Order Number
                            </div>
                            <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:20px;font-weight:900;letter-spacing:0.06em;color:#FFFFFF;">
                                {{ $orderCode }}
                            </div>
                        </td>
                        <td align="right" valign="middle">
                            <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:#FEF2F2;color:#B91C1C;font-size:11px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;">
                                {{ $paymentMethodLabel }}
                            </span>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Live 3-Step Order Progress Indicator -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;background-color:#FAFAFA;border:1px solid #ECEEF2;border-radius:14px;">
        <tr>
            <td style="padding:16px 14px 14px 14px;">
                <div style="font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#6B7280;margin-bottom:12px;text-align:center;">
                    Order Progress
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        @foreach (['Order Placed', 'Confirmed & Packed', 'Delivered / Pickup'] as $idx => $stepLabel)
                            @php
                                $isCurrent = $idx === 0;
                                $dotBg = $isCurrent ? '#B91C1C' : '#E5E7EB';
                                $dotText = $isCurrent ? '#FFFFFF' : '#6B7280';
                                $labelColor = $isCurrent ? '#B91C1C' : '#9CA3AF';
                            @endphp
                            <td width="33%" align="center" valign="top" style="padding:0 4px;">
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                                    <tr>
                                        <td align="center" valign="middle" width="26" height="26" style="width:26px;height:26px;border-radius:999px;background-color:{{ $dotBg }};color:{{ $dotText }};font-size:11px;font-weight:800;text-align:center;line-height:26px;">
                                            {{ $idx + 1 }}
                                        </td>
                                    </tr>
                                </table>
                                <div class="step-label" style="margin-top:6px;font-size:11px;font-weight:{{ $isCurrent ? '800' : '600' }};color:{{ $labelColor }};line-height:1.25;">
                                    {{ $stepLabel }}
                                </div>
                            </td>
                        @endforeach
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Itemized Order Receipt Table -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;border:1px solid #E5E7EB;border-radius:14px;overflow:hidden;">
        <tr>
            <td colspan="2" style="background-color:#F9FAFB;padding:11px 18px;border-bottom:1px solid #E5E7EB;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#374151;">
                Order Receipt
            </td>
        </tr>
        @foreach ($items ?? [['name' => $productName, 'sku' => $productSku ?? null, 'unitPrice' => $unitPrice, 'quantity' => $quantity, 'lineTotal' => $subtotal]] as $lineItem)
            <tr>
                <td valign="top" style="padding:14px 18px;border-bottom:1px solid #F3F4F6;">
                    <div style="font-size:14px;font-weight:800;color:#111827;">{{ $lineItem['name'] }}</div>
                    <div style="margin-top:3px;font-size:12px;color:#6B7280;">
                        @if (! empty($lineItem['sku']))
                            SKU: <span style="font-family:monospace;font-weight:700;color:#374151;">{{ $lineItem['sku'] }}</span> &nbsp;&bull;&nbsp;
                        @endif
                        Qty: <strong style="color:#111827;">{{ $lineItem['quantity'] }}</strong> &times; &#2547;{{ number_format($lineItem['unitPrice']) }}
                    </div>
                </td>
                <td valign="top" align="right" style="padding:14px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:14px;font-weight:800;color:#111827;white-space:nowrap;">
                    &#2547;{{ number_format($lineItem['lineTotal']) }}
                </td>
            </tr>
        @endforeach
        <tr>
            <td style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#6B7280;">
                Delivery Charge
            </td>
            <td align="right" style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:13px;font-weight:700;color:#111827;">
                {{ $deliveryFee > 0 ? '৳'.number_format($deliveryFee) : 'Free / Workshop Pickup' }}
            </td>
        </tr>
        <tr>
            <td style="padding:14px 18px;background-color:#FFF8F8;font-size:14px;font-weight:800;color:#111827;">
                Total Payable
            </td>
            <td align="right" style="padding:14px 18px;background-color:#FFF8F8;font-family:monospace;font-size:18px;font-weight:900;color:#B91C1C;white-space:nowrap;">
                &#2547;{{ number_format($totalAmount) }}
            </td>
        </tr>
    </table>

    @if (! empty($paymentTrxId))
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
            <tr>
                <td style="background-color:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:12px 16px;font-size:12px;line-height:1.6;color:#065F46;">
                    <strong>{{ $paymentMethodLabel }} Payment Submitted</strong><br>
                    Transaction ID: <span style="font-family:monospace;font-weight:800;">{{ $paymentTrxId }}</span>
                    @if (! empty($paymentSenderNumber))
                        &nbsp;&bull;&nbsp; Sender: <span style="font-family:monospace;font-weight:700;">{{ $paymentSenderNumber }}</span>
                    @endif
                </td>
            </tr>
        </table>
    @endif

    <!-- Delivery & Contact Info -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px 0;background-color:#F9FAFB;border:1px solid #ECEEF2;border-radius:14px;">
        <tr>
            <td style="padding:14px 18px;font-size:13px;line-height:1.65;color:#4B5563;">
                <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">
                    Delivery / Pickup Details
                </div>
                <strong style="color:#111827;">{{ $customerName }}</strong> &nbsp;&bull;&nbsp;
                <span style="font-family:monospace;color:#111827;">{{ $customerPhone }}</span><br>
                {{ $deliveryAddress }}
            </td>
        </tr>
    </table>

    @if (! empty($actionUrl))
        <!-- Primary Action Button -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px 0;">
            <tr>
                <td align="center">
                    <a href="{{ $actionUrl }}" target="_blank" class="cta-btn" style="display:inline-block;padding:14px 32px;border-radius:999px;background-color:#B91C1C;color:#FFFFFF;font-size:14px;font-weight:800;text-decoration:none;letter-spacing:0.01em;">
                        View &amp; Track My Order &rarr;
                    </a>
                </td>
            </tr>
        </table>
    @endif

    <p style="margin:0;font-size:12px;line-height:1.6;color:#6B7280;text-align:center;">
        All spare parts &amp; engine oils are 100% genuine and quality-verified at our Porabari Bazar counter before dispatch.
    </p>
@endsection
