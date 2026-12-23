import { BRAND_LOGO_SRC } from '@/components/app-logo-icon';
import { BrandLogo } from '@/components/landing/brand-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link, router } from '@inertiajs/react';
import { CheckCircle2, Mail, MailCheck, MapPin, Phone, Printer, Receipt, Send, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export interface PosReceiptItem {
    id: number;
    itemName: string;
    itemSku?: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
}

export interface PosReceiptData {
    id?: number;
    invoiceCode: string;
    sourceType?: string | null;
    sourceReference?: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    subtotal: number;
    discount: number;
    totalAmount: number;
    paidAmount: number;
    dueAmount: number;
    paymentMethod: string;
    paymentStatus: 'paid' | 'partial' | 'unpaid';
    notes?: string;
    actorName?: string;
    emailSentAt?: string;
    items: PosReceiptItem[];
    createdAt: string;
}

export interface LinkedPosInvoice extends PosReceiptData {
    id: number;
}

interface PosReceiptModalProps {
    invoice: PosReceiptData | null;
    onClose: () => void;
    onEmail?: (invoice: PosReceiptData) => void;
}

function escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function PosReceiptModal({ invoice, onClose, onEmail }: PosReceiptModalProps) {
    const [paperSize, setPaperSize] = useState<'standard' | 'thermal'>('standard');

    const handlePrint = () => {
        if (!invoice || typeof window === 'undefined') return;

        const isThermal = paperSize === 'thermal';
        const origin = window.location.origin;
        const rowsHtml = invoice.items
            .map(
                (item, idx) => `
                <tr>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;color:#6b7280;">${idx + 1}</td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">
                        ${escapeHtml(item.itemName)}
                        ${item.itemSku ? `<div style="font-size:10px;color:#6b7280;font-family:monospace;">${escapeHtml(item.itemSku)}</div>` : ''}
                    </td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;text-align:center;font-family:monospace;">${item.quantity}</td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;">৳${item.unitPrice.toLocaleString()}</td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;font-family:monospace;">৳${item.lineTotal.toLocaleString()}</td>
                </tr>`,
            )
            .join('');

        const printWindow = window.open('', '_blank', isThermal ? 'width=380,height=720' : 'width=840,height=900');
        if (!printWindow) {
            window.print();
            return;
        }

        printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <title>Receipt ${escapeHtml(invoice.invoiceCode)} — Bismillah Automobile</title>
    <style>
        @page { margin: ${isThermal ? '6mm' : '14mm'}; size: ${isThermal ? '80mm auto' : 'A4'}; }
        * { box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #111827;
            margin: 0;
            padding: ${isThermal ? '10px' : '24px'};
            background: #ffffff;
            font-size: ${isThermal ? '11px' : '13px'};
        }
        .wrap { max-width: ${isThermal ? '300px' : '720px'}; margin: 0 auto; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #dc2626; padding-bottom: 14px; margin-bottom: 16px; gap: 12px; }
        .brand { display: flex; align-items: center; gap: 10px; }
        .brand img { height: ${isThermal ? '64px' : '80px'}; width: auto; object-fit: contain; }
        .meta-right { text-align: right; }
        .inv-tag { font-size: 10px; text-transform: uppercase; letter-spacing: 0.12em; color: #6b7280; font-weight: 700; }
        .inv-code { font-family: monospace; font-size: ${isThermal ? '13px' : '16px'}; font-weight: 800; color: #111827; margin-top: 2px; }
        .badge { display: inline-block; margin-top: 4px; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 800; text-transform: uppercase; background: ${invoice.paymentStatus === 'paid' ? '#dcfce7' : '#fef3c7'}; color: ${invoice.paymentStatus === 'paid' ? '#166534' : '#92400e'}; }
        .info-grid { display: grid; grid-template-columns: ${isThermal ? '1fr' : '1fr 1fr'}; gap: 10px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; border-bottom: 2px solid #e5e7eb; padding: 8px 6px; }
        .totals { margin-left: auto; width: ${isThermal ? '100%' : '280px'}; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px; }
        .t-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 12px; }
        .t-total { border-top: 1px dashed #d1d5db; padding-top: 8px; margin-top: 6px; font-size: 15px; font-weight: 900; color: #dc2626; }
        .footer { margin-top: 22px; padding-top: 12px; border-top: 1px dashed #d1d5db; text-align: center; font-size: 11px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="wrap">
        <div class="header">
            <div>
                <div class="brand">
                    <img src="${origin}${BRAND_LOGO_SRC}" alt="Bismillah Automobile" />
                </div>
                <div style="margin-top:8px;font-size:11px;color:#4b5563;">
                    Porabari Bazar, Gazipur • Hotline: 01723-955460
                </div>
            </div>
            <div class="meta-right">
                <div class="inv-tag">Official Receipt</div>
                <div class="inv-code">${escapeHtml(invoice.invoiceCode)}</div>
                ${invoice.sourceReference ? `<div style="font-size:11px;font-family:monospace;color:#4b5563;margin-top:2px;">Ref: ${escapeHtml(invoice.sourceReference)}</div>` : ''}
                <span class="badge">${escapeHtml(invoice.paymentStatus)}</span>
            </div>
        </div>

        <div class="info-grid">
            <div>
                <div style="font-size:10px;text-transform:uppercase;color:#6b7280;font-weight:700;">Billed To</div>
                <div style="font-weight:700;margin-top:2px;">${escapeHtml(invoice.customerName)}</div>
                ${invoice.customerPhone ? `<div style="font-family:monospace;color:#4b5563;">${escapeHtml(invoice.customerPhone)}</div>` : ''}
                ${invoice.customerEmail ? `<div style="color:#4b5563;font-size:11px;">${escapeHtml(invoice.customerEmail)}</div>` : ''}
            </div>
            <div style="${isThermal ? '' : 'text-align:right;'}">
                <div style="font-size:10px;text-transform:uppercase;color:#6b7280;font-weight:700;">Invoice Details</div>
                <div style="margin-top:2px;">Date: <strong>${escapeHtml(invoice.createdAt)}</strong></div>
                <div>Payment: <strong style="text-transform:uppercase;">${escapeHtml(invoice.paymentMethod)}</strong></div>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th style="width:28px;">#</th>
                    <th>Item / Service</th>
                    <th style="text-align:center;">Qty</th>
                    <th style="text-align:right;">Rate</th>
                    <th style="text-align:right;">Total</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        </table>

        <div class="totals">
            <div class="t-row"><span>Subtotal</span><span style="font-family:monospace;">৳${invoice.subtotal.toLocaleString()}</span></div>
            ${invoice.discount > 0 ? `<div class="t-row" style="color:#059669;"><span>Discount</span><span style="font-family:monospace;">-৳${invoice.discount.toLocaleString()}</span></div>` : ''}
            <div class="t-row t-total"><span>Net Total</span><span style="font-family:monospace;">৳${invoice.totalAmount.toLocaleString()}</span></div>
            <div class="t-row" style="margin-top:6px;"><span>Paid (${escapeHtml(invoice.paymentMethod.toUpperCase())})</span><span style="font-family:monospace;font-weight:700;">৳${invoice.paidAmount.toLocaleString()}</span></div>
            ${invoice.dueAmount > 0 ? `<div class="t-row" style="color:#dc2626;font-weight:700;"><span>Balance Due</span><span style="font-family:monospace;">৳${invoice.dueAmount.toLocaleString()}</span></div>` : ''}
        </div>

        <div class="footer">
            <div><strong>Thank you for choosing Bismillah Automobile &amp; Servicing Center!</strong></div>
            <div style="margin-top:4px;">Genuine Parts · Master Workshop · Sky Net Rent A Car</div>
        </div>
    </div>
    <script>
        window.onload = function () { setTimeout(function () { window.print(); }, 250); };
    </script>
</body>
</html>`);
        printWindow.document.close();
    };

    return (
        <Dialog open={Boolean(invoice)} onOpenChange={(open) => !open && onClose()}>
            <DialogContent variant="panel" className="sm:max-w-2xl">
                <DialogHeader className="border-border flex flex-row items-center justify-between gap-2 space-y-0 border-b px-6 py-4 pr-7 text-left">
                    <div className="flex items-center gap-2">
                        <Receipt className="text-primary h-4 w-4" />
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            Official Receipt — {invoice?.invoiceCode}
                        </DialogTitle>
                    </div>
                    <div className="bg-muted mr-6 flex items-center gap-1 rounded-full p-0.5 text-[11px] font-semibold">
                        <button
                            type="button"
                            onClick={() => setPaperSize('standard')}
                            className={`rounded-full px-2.5 py-1 transition-colors ${
                                paperSize === 'standard' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
                            }`}
                        >
                            A4 Invoice
                        </button>
                        <button
                            type="button"
                            onClick={() => setPaperSize('thermal')}
                            className={`rounded-full px-2.5 py-1 transition-colors ${
                                paperSize === 'thermal' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
                            }`}
                        >
                            80mm POS
                        </button>
                    </div>
                </DialogHeader>

                {invoice && (
                    <div className="p-6">
                        <div className="border-border bg-card overflow-hidden rounded-2xl border shadow-xs">
                            {/* Top Branded Banner */}
                            <div className="border-primary/80 bg-muted/30 flex flex-col justify-between gap-4 border-b-2 p-5 sm:flex-row sm:items-center">
                                <div className="space-y-2">
                                    <BrandLogo />
                                    <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin className="text-primary h-3 w-3" />
                                            Porabari Bazar, Gazipur
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono">
                                            <Phone className="text-primary h-3 w-3" />
                                            01723-955460
                                        </span>
                                    </div>
                                </div>

                                <div className="sm:text-right">
                                    <p className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
                                        Official Tax &amp; Sales Receipt
                                    </p>
                                    <p className="text-foreground font-mono text-lg font-black">{invoice.invoiceCode}</p>
                                    {invoice.sourceReference && (
                                        <p className="text-muted-foreground font-mono text-[11px] font-semibold">Ref: {invoice.sourceReference}</p>
                                    )}
                                    <Badge
                                        variant={invoice.paymentStatus === 'paid' ? 'soft' : 'secondary'}
                                        className="mt-1 max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] text-[10px] leading-snug font-semibold uppercase"
                                    >
                                        {invoice.paymentStatus}
                                    </Badge>
                                </div>
                            </div>

                            {/* Customer & Invoice Info */}
                            <div className="border-border bg-muted/15 grid gap-4 border-b px-5 py-3.5 text-xs sm:grid-cols-2">
                                <div className="space-y-0.5">
                                    <p className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase">Billed To</p>
                                    <p className="text-foreground text-sm font-bold">{invoice.customerName}</p>
                                    {invoice.customerPhone && <p className="text-muted-foreground font-mono">{invoice.customerPhone}</p>}
                                    {invoice.customerEmail && <p className="text-muted-foreground break-all">{invoice.customerEmail}</p>}
                                </div>
                                <div className="space-y-0.5 sm:text-right">
                                    <p className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase">Receipt Info</p>
                                    <p className="text-foreground">
                                        Date: <span className="font-semibold">{invoice.createdAt}</span>
                                    </p>
                                    <p className="text-foreground">
                                        Method: <span className="font-semibold uppercase">{invoice.paymentMethod}</span>
                                        {invoice.actorName ? ` • By ${invoice.actorName}` : ''}
                                    </p>
                                </div>
                            </div>

                            {/* Items Table */}

                            <Table className="w-full text-left text-xs">
                                <TableHeader>
                                    <TableRow className="border-border text-muted-foreground border-b text-[10px] font-bold tracking-wider uppercase">
                                        <TableHead className="pr-2 pb-2">#</TableHead>
                                        <TableHead className="pb-2">Item / Service</TableHead>
                                        <TableHead className="pb-2 text-center">Qty</TableHead>
                                        <TableHead className="pb-2 text-right">Rate</TableHead>
                                        <TableHead className="pb-2 text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="divide-border/60 divide-y">
                                    {invoice.items.map((item, idx) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="text-muted-foreground py-2.5 pr-2 font-mono">{idx + 1}</TableCell>
                                            <TableCell className="text-foreground py-2.5 font-semibold">
                                                <div>{item.itemName}</div>
                                                {item.itemSku && <div className="text-muted-foreground font-mono text-[10px]">{item.itemSku}</div>}
                                            </TableCell>
                                            <TableCell className="py-2.5 text-center font-mono">{item.quantity}</TableCell>
                                            <TableCell className="text-muted-foreground py-2.5 text-right font-mono">
                                                ৳{item.unitPrice.toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-foreground py-2.5 text-right font-mono font-bold">
                                                ৳{item.lineTotal.toLocaleString()}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Summary */}
                            <div className="border-border bg-muted/20 border-t px-5 py-4">
                                <div className="ml-auto max-w-xs space-y-1.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span className="font-mono font-semibold">৳{invoice.subtotal.toLocaleString()}</span>
                                    </div>
                                    {invoice.discount > 0 && (
                                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                            <span>Discount</span>
                                            <span className="font-mono font-semibold">-৳{invoice.discount.toLocaleString()}</span>
                                        </div>
                                    )}
                                    <Separator />
                                    <div className="flex justify-between text-sm font-extrabold">
                                        <span>Net Total</span>
                                        <span className="text-primary font-mono">৳{invoice.totalAmount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Paid ({invoice.paymentMethod.toUpperCase()})</span>
                                        <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                            ৳{invoice.paidAmount.toLocaleString()}
                                        </span>
                                    </div>
                                    {invoice.dueAmount > 0 && (
                                        <div className="text-destructive flex justify-between font-bold">
                                            <span>Balance Due</span>
                                            <span className="font-mono">৳{invoice.dueAmount.toLocaleString()}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Footer Stamp */}
                            <div className="border-border text-muted-foreground border-t border-dashed px-5 py-3 text-center text-[11px]">
                                <span className="text-foreground inline-flex items-center gap-1.5 font-semibold">
                                    <ShieldCheck className="text-primary h-3.5 w-3.5" />
                                    Thank you for choosing Bismillah Automobile &amp; Servicing Center!
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                <DialogFooter className="border-border gap-3 border-t px-6 py-4 pt-2">
                    <Button size="comfortable" type="button" variant="outline" onClick={onClose}>
                        Close
                    </Button>
                    {onEmail && invoice && (
                        <Button size="comfortable" type="button" variant="secondary" onClick={() => onEmail(invoice)} className="gap-1.5">
                            <Mail className="h-4 w-4" />
                            <span>{invoice.emailSentAt ? 'Resend Email' : 'Email Bill'}</span>
                        </Button>
                    )}
                    <Button size="comfortable" type="button" onClick={handlePrint} className="gap-1.5">
                        <Printer className="h-4 w-4" />
                        <span>Print {paperSize === 'thermal' ? '80mm Receipt' : 'A4 Invoice'}</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

interface PosInvoiceEmailModalProps {
    invoice: LinkedPosInvoice | null;
    onClose: () => void;
}

export function PosInvoiceEmailModal({ invoice, onClose }: PosInvoiceEmailModalProps) {
    const [email, setEmail] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (invoice) {
            setEmail(invoice.customerEmail ?? '');
            setSending(false);
        }
    }, [invoice]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!invoice) return;
        setSending(true);
        router.post(
            `/admin/pos/${invoice.id}/email`,
            { customer_email: email.trim() },
            {
                preserveScroll: true,
                onSuccess: () => onClose(),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSending(false),
            },
        );
    };

    return (
        <Dialog open={Boolean(invoice)} onOpenChange={(open) => !open && !sending && onClose()}>
            <DialogContent variant="panel" className="sm:max-w-md">
                <DialogHeader className="gap-1.5 space-y-0 pr-7 text-left">
                    <DialogTitle className="text-lg leading-snug font-extrabold tracking-tight">
                        Email Invoice {invoice?.invoiceCode}
                    </DialogTitle>
                    <DialogDescription className="text-sm">
                        Send the official itemized confirmation &amp; billing receipt to the customer.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="central-invoice-email" className="text-xs font-semibold">
                            Customer Email Address
                        </Label>
                        <Input
                            id="central-invoice-email"
                            density="comfortable"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="customer@example.com"
                        />
                    </div>
                    <DialogFooter className="gap-2 pt-1">
                        <Button size="comfortable" type="button" variant="outline" disabled={sending} onClick={onClose}>
                            Cancel
                        </Button>
                        <Button size="comfortable" type="submit" disabled={sending} className="gap-1.5">
                            {sending ? <Spinner className="motion-reduce:animate-none" /> : <Send className="h-4 w-4" />}
                            {sending ? 'Sending...' : 'Send Receipt'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface LinkedInvoiceBadgesProps {
    invoice: LinkedPosInvoice | null;
    onOpenReceipt: (invoice: LinkedPosInvoice) => void;
    showPaymentStatus?: boolean;
}

export function LinkedInvoiceBadges({ invoice, onOpenReceipt, showPaymentStatus = false }: LinkedInvoiceBadgesProps) {
    if (!invoice) return null;

    return (
        <>
            {showPaymentStatus && (
                <Badge
                    variant={
                        invoice.paymentStatus === 'paid' ? 'soft' : invoice.paymentStatus === 'partial' ? 'secondary' : 'destructive'
                    }
                    className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                >
                    {invoice.paymentStatus}
                </Badge>
            )}
            <button
                type="button"
                onClick={() => onOpenReceipt(invoice)}
                className="bg-primary/10 text-primary hover:bg-primary/15 inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-xs font-bold transition-colors"
                title="Click to open printable receipt"
            >
                <Receipt className="h-3 w-3" />
                {invoice.invoiceCode}
            </button>
            {invoice.emailSentAt && (
                <Badge
                    variant="outline"
                    className="gap-1 rounded-lg border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                >
                    <MailCheck className="h-3 w-3" />
                    Emailed
                </Badge>
            )}
        </>
    );
}

interface LinkedInvoiceSummaryProps {
    invoice: LinkedPosInvoice | null;
    prefixLabel?: string;
}

export function LinkedInvoiceSummary({ invoice, prefixLabel = 'Bill' }: LinkedInvoiceSummaryProps) {
    if (!invoice) return null;

    return (
        <p className="text-muted-foreground text-sm">
            {prefixLabel}: Subtotal ৳{invoice.subtotal.toLocaleString()}
            {invoice.discount > 0 ? ` − Discount: ৳${invoice.discount.toLocaleString()}` : ''} = Total:{' '}
            <strong className="text-primary font-mono">৳{invoice.totalAmount.toLocaleString()}</strong> (Paid:{' '}
            <span className="font-mono">৳{invoice.paidAmount.toLocaleString()}</span>
            {invoice.paymentMethod ? ` · ${invoice.paymentMethod.toUpperCase()}` : ''}
            {invoice.dueAmount > 0 ? `, Due: ৳${invoice.dueAmount.toLocaleString()}` : ''})
        </p>
    );
}

interface LinkedInvoiceActionsProps {
    canUsePos: boolean;
    cancelled: boolean;
    alreadyPaid: boolean;
    highlightBill?: boolean;
    posHref: string;
    invoice: LinkedPosInvoice | null;
    onOpenReceipt: (invoice: LinkedPosInvoice) => void;
    onOpenEmail: (invoice: LinkedPosInvoice) => void;
}

export function LinkedInvoiceActions({
    canUsePos,
    cancelled,
    alreadyPaid,
    highlightBill = false,
    posHref,
    invoice,
    onOpenReceipt,
    onOpenEmail,
}: LinkedInvoiceActionsProps) {
    if (!canUsePos) return null;

    if (!invoice) {
        if (cancelled) return null;
        return (
            <Button
                type="button"
                size="comfortable"
                variant={highlightBill ? 'default' : 'secondary'}
                asChild
                className="gap-1.5 font-bold"
                title="Open in central POS counter for billing & receipt"
            >
                <Link href={posHref}>
                    <Receipt className={highlightBill ? 'h-3.5 w-3.5' : 'text-primary h-3.5 w-3.5'} />
                    <span>{alreadyPaid ? 'Receipt in POS' : 'Bill in POS'}</span>
                </Link>
            </Button>
        );
    }

    return (
        <>
            {invoice.dueAmount > 0 && !cancelled && (
                <Button
                    type="button"
                    size="comfortable"
                    variant="default"
                    onClick={() =>
                        router.patch(
                            `/admin/pos/${invoice.id}/payment`,
                            { paid_amount: invoice.totalAmount },
                            { preserveScroll: true },
                        )
                    }
                    className="gap-1 font-bold"
                >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Collect ৳{invoice.dueAmount.toLocaleString()}</span>
                </Button>
            )}
            <Button
                type="button"
                size="comfortable"
                variant="secondary"
                onClick={() => onOpenReceipt(invoice)}
                className="gap-1.5 font-bold"
                title="Print A4 invoice or 80mm POS receipt"
            >
                <Printer className="text-primary h-3.5 w-3.5" />
                <span>Receipt</span>
            </Button>
            <Button
                type="button"
                size="comfortable"
                variant="outline"
                onClick={() => onOpenEmail(invoice)}
                className="gap-1.5"
                title="Email or resend official billing receipt"
            >
                <Mail className="h-3.5 w-3.5" />
                <span>{invoice.emailSentAt ? 'Resend' : 'Email'}</span>
            </Button>
        </>
    );
}
