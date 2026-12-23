@extends('emails.layouts.master')

@section('content')
    @php
        $statusBg = $paymentStatus === 'paid' ? '#ECFDF5' : ($paymentStatus === 'partial' ? '#FFFBEB' : '#FEF2F2');
        $statusColor = $paymentStatus === 'paid' ? '#047857' : ($paymentStatus === 'partial' ? '#B45309' : '#B91C1C');
        $statusText = $paymentStatus === 'paid' ? 'Paid in Full' : ($paymentStatus === 'partial' ? 'Partial Payment' : 'Balance Due');
    @endphp

    <h1 class="email-h1" style="margin:0 0 8px 0;font-size:23px;font-weight:800;letter-spacing:-0.02em;color:#111827;line-height:1.3;">
        {{ $heading }}
    </h1>

    <p style="margin:0 0 22px 0;font-size:14px;line-height:1.7;color:#4B5563;">
        Assalamu Alaikum <strong style="color:#111827;">{{ $customerName }}</strong>,<br>
        Thank you for choosing Bismillah Automobile &amp; Servicing Center. Below is your official invoice and payment confirmation for your records.
    </p>

    <!-- Invoice Code & Status Dark Bar -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
        <tr>
            <td style="background-color:#090B10;border-radius:14px;padding:16px 20px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                    <tr>
                        <td valign="middle">
                            <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#9CA3AF;margin-bottom:4px;">
                                Official POS Invoice
                            </div>
                            <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:20px;font-weight:900;letter-spacing:0.06em;color:#FFFFFF;">
                                {{ $invoiceCode }}
                            </div>
                            @if (! empty($sourceReference))
                                <div style="margin-top:6px;font-size:11px;font-weight:700;color:#D1D5DB;">
                                    {{ $sourceLabel ? $sourceLabel.' • ' : 'Ref • ' }}
                                    <span style="font-family:monospace;color:#FCA5A5;">{{ $sourceReference }}</span>
                                </div>
                            @endif
                        </td>
                        <td align="right" valign="middle">
                            <span style="display:inline-block;padding:6px 12px;border-radius:999px;background-color:{{ $statusBg }};color:{{ $statusColor }};font-size:11px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;">
                                {{ $statusText }}
                            </span>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    <!-- Customer & Receipt Meta Grid -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;background-color:#F9FAFB;border:1px solid #ECEEF2;border-radius:14px;">
        <tr>
            <td width="52%" valign="top" style="padding:14px 18px;font-size:13px;line-height:1.65;color:#4B5563;">
                <div style="font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#6B7280;margin-bottom:4px;">
                    Billed To
                </div>
                <div style="font-weight:800;color:#111827;">{{ $customerName }}</div>
                @if (! empty($customerPhone))
                    <div style="font-family:monospace;font-size:12px;color:#374151;">{{ $customerPhone }}</div>
                @endif
                @if (! empty($customerEmail))
                    <div style="font-size:12px;color:#6B7280;">{{ $customerEmail }}</div>
                @endif
            </td>
            <td width="48%" valign="top" align="right" style="padding:14px 18px;font-size:12px;line-height:1.7;color:#4B5563;">
                <div style="font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#6B7280;margin-bottom:4px;">
                    Billing Details
                </div>
                <div>Date: <strong style="color:#111827;">{{ $issuedAt }}</strong></div>
                <div>Payment: <strong style="color:#111827;">{{ $paymentMethodLabel }}</strong></div>
                <div>Served By: <strong style="color:#111827;">{{ $actorName }}</strong></div>
            </td>
        </tr>
    </table>

    <!-- Itemized Invoice Table -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;border:1px solid #E5E7EB;border-radius:14px;overflow:hidden;">
        <tr>
            <td colspan="2" style="background-color:#F9FAFB;padding:11px 18px;border-bottom:1px solid #E5E7EB;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#374151;">
                Itemized Bill
            </td>
        </tr>
        @foreach ($items as $lineItem)
            <tr>
                <td valign="top" style="padding:13px 18px;border-bottom:1px solid #F3F4F6;">
                    <div style="font-size:14px;font-weight:800;color:#111827;">{{ $lineItem['name'] }}</div>
                    <div style="margin-top:3px;font-size:12px;color:#6B7280;">
                        @if (! empty($lineItem['sku']))
                            <span style="font-family:monospace;font-weight:700;color:#374151;">{{ $lineItem['sku'] }}</span> &nbsp;&bull;&nbsp;
                        @endif
                        Qty: <strong style="color:#111827;">{{ $lineItem['quantity'] }}</strong> &times; &#2547;{{ number_format($lineItem['unitPrice']) }}
                    </div>
                </td>
                <td valign="top" align="right" style="padding:13px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:14px;font-weight:800;color:#111827;white-space:nowrap;">
                    &#2547;{{ number_format($lineItem['lineTotal']) }}
                </td>
            </tr>
        @endforeach

        <tr>
            <td style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#6B7280;">
                Subtotal
            </td>
            <td align="right" style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:13px;font-weight:700;color:#111827;">
                &#2547;{{ number_format($subtotal) }}
            </td>
        </tr>

        @if ($discount > 0)
            <tr>
                <td style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#047857;">
                    Discount
                </td>
                <td align="right" style="padding:10px 18px;border-bottom:1px solid #F3F4F6;font-family:monospace;font-size:13px;font-weight:700;color:#047857;">
                    -&#2547;{{ number_format($discount) }}
                </td>
            </tr>
        @endif

        <tr>
            <td style="padding:14px 18px;background-color:#FFF8F8;font-size:14px;font-weight:800;color:#111827;">
                Net Total
            </td>
            <td align="right" style="padding:14px 18px;background-color:#FFF8F8;font-family:monospace;font-size:18px;font-weight:900;color:#B91C1C;white-space:nowrap;">
                &#2547;{{ number_format($totalAmount) }}
            </td>
        </tr>

        <tr>
            <td style="padding:10px 18px;border-top:1px solid #F3F4F6;font-size:13px;font-weight:700;color:#047857;">
                Paid ({{ $paymentMethodLabel }})
            </td>
            <td align="right" style="padding:10px 18px;border-top:1px solid #F3F4F6;font-family:monospace;font-size:14px;font-weight:800;color:#047857;">
                &#2547;{{ number_format($paidAmount) }}
            </td>
        </tr>

        @if ($dueAmount > 0)
            <tr>
                <td style="padding:11px 18px;background-color:#FFFBEB;font-size:13px;font-weight:800;color:#92400E;">
                    Remaining Balance Due
                </td>
                <td align="right" style="padding:11px 18px;background-color:#FFFBEB;font-family:monospace;font-size:15px;font-weight:900;color:#B45309;">
                    &#2547;{{ number_format($dueAmount) }}
                </td>
            </tr>
        @elseif ($totalAmount > 0)
            <tr>
                <td colspan="2" align="center" style="padding:11px 18px;background-color:#ECFDF5;font-size:12px;font-weight:800;color:#047857;">
                    &#10003; Paid in Full — Thank You!
                </td>
            </tr>
        @endif
    </table>

    @if (! empty($notes))
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
            <tr>
                <td style="background-color:#F9FAFB;border:1px solid #ECEEF2;border-radius:12px;padding:12px 16px;font-size:12px;line-height:1.6;color:#4B5563;">
                    <strong style="color:#111827;">Billing Notes:</strong> {{ $notes }}
                </td>
            </tr>
        </table>
    @endif

    @if (! empty($actionUrl))
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px 0;">
            <tr>
                <td align="center">
                    <a href="{{ $actionUrl }}" target="_blank" class="cta-btn" style="display:inline-block;padding:14px 32px;border-radius:999px;background-color:#B91C1C;color:#FFFFFF;font-size:14px;font-weight:800;text-decoration:none;letter-spacing:0.01em;">
                        {{ $actionLabel ?? 'View Account & History' }} &rarr;
                    </a>
                </td>
            </tr>
        </table>
    @endif

    <p style="margin:0;font-size:12px;line-height:1.6;color:#6B7280;text-align:center;">
        Keep this receipt for warranty &amp; service history at Porabari Bazar, Gazipur.
    </p>
@endsection
