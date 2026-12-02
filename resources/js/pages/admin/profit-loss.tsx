import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface AdminProfitLossProps {
    filters: {
        range: 'today' | 'week' | 'month' | 'all' | 'custom';
        from: string;
        to: string;
    };
    report: {
        totalRevenue: number;
        totalProductCost: number;
        grossProfit: number;
        totalExpenses: number;
        netProfit: number;
        totalMarketDue: number;
        posRevenue: number;
        posCollected: number;
        posDue: number;
        posCost: number;
        posCount: number;
        ordersRevenue: number;
        ordersPaid: number;
        ordersDue: number;
        ordersCost: number;
        ordersCount: number;
        jobCardsRevenue: number;
        jobCardsPaid: number;
        jobCardsDue: number;
        jobCardsCost: number;
        jobCardsCount: number;
        rentPaid: number;
        rentDue: number;
        rentTripExpenses: number;
        rentCount: number;
        stockCostValue: number;
        stockSellValue: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Profit & Loss', href: '/admin/profit-loss' },
];

export default function AdminProfitLoss({ filters, report }: AdminProfitLossProps) {
    const [fromDate, setFromDate] = useState(filters.from);
    const [toDate, setToDate] = useState(filters.to);

    const setRange = (range: 'today' | 'week' | 'month' | 'all') => {
        router.get('/admin/profit-loss', { range }, { preserveScroll: true });
    };

    const applyCustomRange = () => {
        router.get('/admin/profit-loss', { range: 'custom', from: fromDate, to: toDate }, { preserveScroll: true });
    };

    const isProfit = report.netProfit >= 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profit & Loss" />

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl">
                                {isProfit ? (
                                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                                ) : (
                                    <TrendingDown className="h-5 w-5 text-destructive" />
                                )}
                                Profit &amp; Loss (লাভ-ক্ষতি হিসাব)
                            </CardTitle>
                            <CardDescription className="text-sm">
                                Simple overview of POS sales, online/counter orders, Rent A Car income, product cost, and daily expenses.
                            </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {(
                                [
                                    { id: 'today', label: 'Today' },
                                    { id: 'week', label: 'This Week' },
                                    { id: 'month', label: 'This Month' },
                                    { id: 'all', label: 'All Time' },
                                ] as const
                            ).map((r) => (
                                <Button
                                    key={r.id}
                                    size="sm"
                                    variant={filters.range === r.id ? 'default' : 'outline'}
                                    onClick={() => setRange(r.id)}
                                    className="h-8 rounded-full px-3.5 text-xs font-semibold"
                                >
                                    {r.label}
                                </Button>
                            ))}
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-6 p-6">
                        {/* Custom Date Range */}
                        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-muted/20 p-3">
                            <span className="px-2 text-xs font-semibold text-muted-foreground">Custom Range:</span>
                            <div className="w-40">
                                <DatePicker value={fromDate} onChange={setFromDate} placeholder="From date" />
                            </div>
                            <span className="text-xs text-muted-foreground">to</span>
                            <div className="w-40">
                                <DatePicker value={toDate} onChange={setToDate} placeholder="To date" />
                            </div>
                            <Button type="button" size="sm" variant="secondary" onClick={applyCustomRange} className="h-9 rounded-full px-4 text-xs">
                                Apply
                            </Button>
                        </div>

                        {/* 4 Main KPI Cards */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="rounded-2xl border border-border bg-muted/20 p-4">
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Total Revenue (মোট বিক্রি ও আয়)
                                </p>
                                <p className="mt-2 font-mono text-2xl font-black text-foreground">
                                    ৳{report.totalRevenue.toLocaleString()}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-border bg-muted/20 p-4">
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Product Cost (মালের কেনা দাম)
                                </p>
                                <p className="mt-2 font-mono text-2xl font-black text-amber-600 dark:text-amber-400">
                                    ৳{report.totalProductCost.toLocaleString()}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-border bg-muted/20 p-4">
                                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Total Expenses (দোকান খরচ)
                                </p>
                                <p className="mt-2 font-mono text-2xl font-black text-destructive">
                                    ৳{report.totalExpenses.toLocaleString()}
                                </p>
                            </div>
                            <div
                                className={`rounded-2xl border p-4 ${
                                    isProfit
                                        ? 'border-emerald-500/40 bg-emerald-500/10'
                                        : 'border-destructive/40 bg-destructive/10'
                                }`}
                            >
                                <p className="text-xs font-semibold tracking-wider text-foreground/80 uppercase">
                                    {isProfit ? 'Net Profit (নিট লাভ)' : 'Net Loss (নিট ক্ষতি)'}
                                </p>
                                <p
                                    className={`mt-2 font-mono text-2xl font-black ${
                                        isProfit ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                                    }`}
                                >
                                    {isProfit ? '+' : '-'}৳{Math.abs(report.netProfit).toLocaleString()}
                                </p>
                            </div>
                        </div>

                        {/* Detailed Channel Breakdown */}
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            <div className="space-y-2 rounded-2xl border border-border bg-card p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Counter POS ({report.posCount} Bills)</h3>
                                    <Link href="/admin/pos" className="text-xs font-semibold text-primary hover:underline">
                                        Open POS →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Total Sales</span>
                                        <span className="font-mono font-bold">৳{report.posRevenue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Cost of Goods</span>
                                        <span className="font-mono">৳{report.posCost.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Collected</span>
                                        <span className="font-mono text-emerald-600">৳{report.posCollected.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Due</span>
                                        <span className="font-mono text-destructive">৳{report.posDue.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2 rounded-2xl border border-border bg-card p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Workshop Job Cards ({report.jobCardsCount})</h3>
                                    <Link href="/admin/job-cards" className="text-xs font-semibold text-primary hover:underline">
                                        Job Cards →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Total Billed</span>
                                        <span className="font-mono font-bold">৳{report.jobCardsRevenue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Parts Cost</span>
                                        <span className="font-mono">৳{report.jobCardsCost.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Collected</span>
                                        <span className="font-mono text-emerald-600">৳{report.jobCardsPaid.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Due</span>
                                        <span className="font-mono text-destructive">৳{report.jobCardsDue.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2 rounded-2xl border border-border bg-card p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Online/Counter Orders ({report.ordersCount})</h3>
                                    <Link href="/admin/product-orders" className="text-xs font-semibold text-primary hover:underline">
                                        Orders →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Total Orders</span>
                                        <span className="font-mono font-bold">৳{report.ordersRevenue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Cost of Goods</span>
                                        <span className="font-mono">৳{report.ordersCost.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Paid</span>
                                        <span className="font-mono text-emerald-600">৳{report.ordersPaid.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Unpaid / Pending</span>
                                        <span className="font-mono text-destructive">৳{report.ordersDue.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2 rounded-2xl border border-border bg-card p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Rent A Car &amp; Stock Snapshot</h3>
                                    <Link href="/admin/stock" className="text-xs font-semibold text-primary hover:underline">
                                        Stock →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Rent Collected ({report.rentCount} trips)</span>
                                        <span className="font-mono font-bold text-emerald-600">৳{report.rentPaid.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Trip Fuel/Toll/Allowance</span>
                                        <span className="font-mono text-amber-600">-৳{report.rentTripExpenses.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Total Market Due (All)</span>
                                        <span className="font-mono font-extrabold text-destructive">৳{report.totalMarketDue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Current Stock (Cost / Sell)</span>
                                        <span className="font-mono font-semibold">
                                            ৳{report.stockCostValue.toLocaleString()} / ৳{report.stockSellValue.toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/20 p-4">
                            <p className="text-xs text-muted-foreground">
                                Tip: Add <strong>Cost Price (৳)</strong> on every product in <Link href="/admin/products" className="font-semibold text-primary hover:underline">Products</Link> for 100% accurate profit calculation.
                            </p>
                            <Button variant="outline" size="sm" asChild className="rounded-full text-xs">
                                <Link href="/admin/expenses" className="gap-1.5">
                                    Manage Expenses
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
