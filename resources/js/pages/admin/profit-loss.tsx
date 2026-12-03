import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <DashboardPageTitle>
                            {isProfit ? <TrendingUp className="h-5 w-5 text-emerald-600" /> : <TrendingDown className="text-destructive h-5 w-5" />}
                            Profit &amp; Loss (লাভ-ক্ষতি হিসাব)
                        </DashboardPageTitle>
                        <DashboardPageDescription>
                            Simple overview of POS sales, online/counter orders, Rent A Car income, product cost, and daily expenses.
                        </DashboardPageDescription>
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
                                size="comfortable"
                                variant={filters.range === r.id ? 'default' : 'outline'}
                                onClick={() => setRange(r.id)}
                            >
                                {r.label}
                            </Button>
                        ))}
                    </div>
                </DashboardPageHeader>
                <Card variant="panel" className="bg-card">
                    <CardContent className="space-y-6 p-6">
                        {/* Custom Date Range */}
                        <div className="border-border bg-muted/20 flex flex-wrap items-center gap-2 rounded-2xl border p-3">
                            <span className="text-muted-foreground px-2 text-sm font-semibold">Custom Range:</span>
                            <div className="w-40">
                                <DatePicker density="comfortable" value={fromDate} onChange={setFromDate} placeholder="From date" />
                            </div>
                            <span className="text-muted-foreground text-sm">to</span>
                            <div className="w-40">
                                <DatePicker density="comfortable" value={toDate} onChange={setToDate} placeholder="To date" />
                            </div>
                            <Button type="button" size="comfortable" variant="secondary" onClick={applyCustomRange}>
                                Apply
                            </Button>
                        </div>

                        {/* 4 Main KPI Cards */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <Card variant="panel" className="p-5">
                                <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Total Revenue (মোট বিক্রি ও আয়)</p>
                                <p className="text-foreground mt-2.5 font-sans text-2xl leading-tight font-black font-extrabold tracking-tight tabular-nums sm:text-3xl">
                                    ৳{report.totalRevenue.toLocaleString()}
                                </p>
                            </Card>
                            <Card variant="panel" className="p-5">
                                <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Product Cost (মালের কেনা দাম)</p>
                                <p className="mt-2.5 font-sans text-2xl leading-tight font-black font-extrabold tracking-tight text-amber-600 tabular-nums sm:text-3xl dark:text-amber-400">
                                    ৳{report.totalProductCost.toLocaleString()}
                                </p>
                            </Card>
                            <Card variant="panel" className="p-5">
                                <p className="text-muted-foreground text-sm leading-6 font-semibold normal-case">Total Expenses (দোকান খরচ)</p>
                                <p className="text-destructive mt-2.5 font-sans text-2xl leading-tight font-black font-extrabold tracking-tight tabular-nums sm:text-3xl">
                                    ৳{report.totalExpenses.toLocaleString()}
                                </p>
                            </Card>
                            <div
                                className={`rounded-2xl border p-4 ${
                                    isProfit ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-destructive/40 bg-destructive/10'
                                }`}
                            >
                                <p className="text-foreground/80 text-sm font-semibold tracking-wider uppercase">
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
                            <div className="border-border bg-card space-y-2 rounded-2xl border p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Counter POS ({report.posCount} Bills)</h3>
                                    <Link href="/admin/pos" className="text-primary text-sm font-semibold hover:underline">
                                        Open POS →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-sm">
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
                                        <span className="text-destructive font-mono">৳{report.posDue.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="border-border bg-card space-y-2 rounded-2xl border p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Workshop Job Cards ({report.jobCardsCount})</h3>
                                    <Link href="/admin/job-cards" className="text-primary text-sm font-semibold hover:underline">
                                        Job Cards →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-sm">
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
                                        <span className="text-destructive font-mono">৳{report.jobCardsDue.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="border-border bg-card space-y-2 rounded-2xl border p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Online/Counter Orders ({report.ordersCount})</h3>
                                    <Link href="/admin/product-orders" className="text-primary text-sm font-semibold hover:underline">
                                        Orders →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-sm">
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
                                        <span className="text-destructive font-mono">৳{report.ordersDue.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="border-border bg-card space-y-2 rounded-2xl border p-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-extrabold">Rent A Car &amp; Stock Snapshot</h3>
                                    <Link href="/admin/stock" className="text-primary text-sm font-semibold hover:underline">
                                        Stock →
                                    </Link>
                                </div>
                                <Separator />
                                <div className="space-y-1.5 text-sm">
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
                                        <span className="text-destructive font-mono font-extrabold">৳{report.totalMarketDue.toLocaleString()}</span>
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

                        <div className="border-border bg-muted/20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
                            <p className="text-muted-foreground text-sm">
                                Tip: Add <strong>Cost Price (৳)</strong> on every product in{' '}
                                <Link href="/admin/products" className="text-primary font-semibold hover:underline">
                                    Products
                                </Link>{' '}
                                for 100% accurate profit calculation.
                            </p>
                            <Button variant="outline" size="comfortable" asChild>
                                <Link href="/admin/expenses" className="gap-1.5">
                                    Manage Expenses
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </DashboardPage>
        </AppLayout>
    );
}
