import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowDownLeft, ArrowUpRight, ChartNoAxesCombined, Download, Landmark, Receipt, TrendingUp, Wallet } from 'lucide-react';
import { useId } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ReferenceLine, XAxis, YAxis } from 'recharts';

export interface BusinessAnalyticsData {
    report: {
        totalRevenue: number;
        totalCollected: number;
        totalProductCost: number;
        grossProfit: number;
        totalExpenses: number;
        operatingExpenses: number;
        netProfit: number;
        totalMarketDue: number;
        stockCostValue: number;
        stockSellValue: number;
        supplierDue: number;
        netMargin: number;
    };
    channels: { name: string; revenue: number; collected: number; due: number; cost: number; count: number }[];
    trend: { date: string; label: string; revenue: number; cost: number; expenses: number; profit: number }[];
    expenseCategories: { name: string; value: number }[];
    recentExpenses: { id: number; title: string; category: string; amount: number; expenseDateFormatted: string }[];
}

const money = (value: number) => `৳${value.toLocaleString('en-BD')}`;
const compact = (value: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
const colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];
const chartConfig = {
    revenue: { label: 'Billed revenue', color: 'var(--chart-2)' },
    profit: { label: 'Net profit', color: 'var(--chart-3)' },
    collected: { label: 'Collected', color: 'var(--chart-3)' },
    due: { label: 'Outstanding', color: 'var(--chart-4)' },
    value: { label: 'Amount' },
} satisfies ChartConfig;

function EmptyChart({ message = 'No transactions in this period' }: { message?: string }) {
    return (
        <div className="text-muted-foreground flex h-64 flex-col items-center justify-center gap-3 text-center text-sm">
            <ChartNoAxesCombined className="size-8 opacity-40" />
            <p>{message}</p>
        </div>
    );
}

export function BusinessAnalytics({ data, periodLabel }: { data: BusinessAnalyticsData; periodLabel: string }) {
    const { report, channels, trend, expenseCategories, recentExpenses } = data;
    const gradient = useId().replace(/:/g, '');
    const collectionRate = report.totalRevenue > 0 ? Math.round(Math.min(100, (report.totalCollected / report.totalRevenue) * 100)) : 0;
    const metrics = [
        {
            label: 'Billed revenue',
            value: report.totalRevenue,
            description: 'All four business channels',
            icon: Receipt,
            color: 'text-blue-600 dark:text-blue-400',
        },
        {
            label: 'Collected',
            value: report.totalCollected,
            description: `${collectionRate}% of billed revenue`,
            icon: ArrowDownLeft,
            color: 'text-emerald-600 dark:text-emerald-400',
        },
        {
            label: 'Customer dues',
            value: report.totalMarketDue,
            description: 'Unpaid balance on period bills',
            icon: Wallet,
            color: 'text-amber-600 dark:text-amber-400',
        },
        {
            label: 'Cost of goods',
            value: report.totalProductCost,
            description: 'Parts and products sold',
            icon: Landmark,
            color: 'text-muted-foreground',
        },
        {
            label: 'Expenses',
            value: report.totalExpenses,
            description: 'Operating costs + trip costs',
            icon: ArrowUpRight,
            color: 'text-rose-600 dark:text-rose-400',
        },
        {
            label: report.netProfit < 0 ? 'Net loss' : 'Net profit',
            value: report.netProfit,
            description: `${report.netMargin}% net margin`,
            icon: TrendingUp,
            color: report.netProfit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400',
        },
    ];
    const exportReport = () => {
        const rows: (string | number)[][] = [
            ['Business report', periodLabel],
            ['Metric', 'BDT'],
            ...metrics.map((metric) => [metric.label, metric.value]),
            ['Gross profit', report.grossProfit],
            ['Current supplier dues (all time)', report.supplierDue],
            ['Current inventory cost', report.stockCostValue],
            ['Current inventory retail value', report.stockSellValue],
            [],
            ['Channel', 'Bills', 'Revenue', 'Collected', 'Due', 'Direct cost', 'Contribution'],
            ...channels.map((channel) => [
                channel.name,
                channel.count,
                channel.revenue,
                channel.collected,
                channel.due,
                channel.cost,
                channel.revenue - channel.cost,
            ]),
            [],
            ['Date', 'Revenue', 'Product cost', 'Expenses', 'Net profit'],
            ...trend.map((point) => [point.date, point.revenue, point.cost, point.expenses, point.profit]),
            [],
            ['Expense category', 'Amount'],
            ...expenseCategories.map((category) => [category.name, category.value]),
        ];
        const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
        const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `business-report-${periodLabel.replace(/[^a-z0-9-]/gi, '-')}.csv`;
        anchor.click();
        URL.revokeObjectURL(url);
    };

    return (
        <section className="space-y-5" aria-label="Business financial analytics">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="gap-2 px-3 py-1.5">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        Business performance
                    </Badge>
                    <span className="text-muted-foreground text-sm">{periodLabel}</span>
                </div>
                <Button variant="outline" onClick={exportReport}>
                    <Download className="size-4" />
                    Export CSV
                </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
                {metrics.map(({ label, value, description, icon: Icon, color }) => (
                    <Card
                        key={label}
                        variant="panel"
                        className={`relative overflow-hidden p-5 ${label.startsWith('Net') ? 'border-emerald-500/25 bg-emerald-500/5' : ''}`}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-muted-foreground text-sm font-medium">{label}</p>
                            <Icon className={`size-4 shrink-0 ${color}`} />
                        </div>
                        <p className={`mt-4 text-2xl font-extrabold tracking-tight tabular-nums ${color}`}>{money(value)}</p>
                        <p className="text-muted-foreground mt-2 text-xs leading-5">{description}</p>
                    </Card>
                ))}
            </div>
            <div className="grid min-w-0 gap-5 xl:grid-cols-3">
                <Card variant="panel" className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base">Revenue &amp; profitability</CardTitle>
                        <CardDescription>Revenue and net profit over the selected period.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-3 pb-5 sm:px-6">
                        {trend.some((point) => point.revenue !== 0 || point.profit !== 0) ? (
                            <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
                                <AreaChart accessibilityLayer data={trend} margin={{ left: 0, right: 12, top: 8, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id={`${gradient}-revenue`} x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="var(--color-revenue)" stopOpacity={0.25} />
                                            <stop offset="100%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} />
                                    <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={28} tickMargin={10} />
                                    <YAxis tickLine={false} axisLine={false} tickFormatter={compact} width={54} />
                                    <ReferenceLine y={0} stroke="var(--border)" />
                                    <ChartTooltip
                                        content={
                                            <ChartTooltipContent
                                                formatter={(value, name) => (
                                                    <span className="flex w-full items-center justify-between gap-5">
                                                        <span className="text-muted-foreground">
                                                            {chartConfig[name as 'revenue' | 'profit']?.label ?? name}
                                                        </span>
                                                        <strong>{money(Number(value))}</strong>
                                                    </span>
                                                )}
                                            />
                                        }
                                    />
                                    <Area
                                        isAnimationActive={false}
                                        dataKey="revenue"
                                        type="monotone"
                                        stroke="var(--color-revenue)"
                                        fill={`url(#${gradient}-revenue)`}
                                        strokeWidth={2}
                                    />
                                    <Area
                                        isAnimationActive={false}
                                        dataKey="profit"
                                        type="monotone"
                                        stroke="var(--color-profit)"
                                        fill="var(--color-profit)"
                                        fillOpacity={0.06}
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ChartContainer>
                        ) : (
                            <EmptyChart />
                        )}
                        <div className="text-muted-foreground mt-3 flex justify-center gap-5 text-xs">
                            <span className="flex items-center gap-2">
                                <span className="bg-chart-2 size-2 rounded-full" />
                                Billed revenue
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="bg-chart-3 size-2 rounded-full" />
                                Net profit
                            </span>
                        </div>
                    </CardContent>
                </Card>
                <Card variant="panel">
                    <CardHeader>
                        <CardTitle className="text-base">Revenue mix</CardTitle>
                        <CardDescription>Where your business income comes from.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {report.totalRevenue > 0 ? (
                            <ChartContainer config={chartConfig} className="mx-auto aspect-auto h-52 w-full">
                                <PieChart accessibilityLayer>
                                    <ChartTooltip
                                        content={
                                            <ChartTooltipContent
                                                nameKey="name"
                                                formatter={(value, name) => (
                                                    <span className="flex items-center gap-4">
                                                        <span>{name}</span>
                                                        <strong>{money(Number(value))}</strong>
                                                    </span>
                                                )}
                                            />
                                        }
                                    />
                                    <Pie
                                        isAnimationActive={false}
                                        data={channels.filter((channel) => channel.revenue > 0)}
                                        dataKey="revenue"
                                        nameKey="name"
                                        innerRadius={58}
                                        outerRadius={86}
                                        paddingAngle={4}
                                        strokeWidth={0}
                                    >
                                        {channels
                                            .filter((channel) => channel.revenue > 0)
                                            .map((channel) => (
                                                <Cell key={channel.name} fill={colors[channels.indexOf(channel)]} />
                                            ))}
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        ) : (
                            <EmptyChart />
                        )}
                        <div className="mt-2 space-y-3">
                            {channels.map((channel, index) => (
                                <div key={channel.name} className="flex items-center justify-between gap-2 text-xs">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <span className="size-2 rounded-full" style={{ background: colors[index] }} />
                                        {channel.name}
                                    </span>
                                    <span className="font-semibold tabular-nums">
                                        {report.totalRevenue > 0 ? Math.round((channel.revenue / report.totalRevenue) * 100) : 0}%{' '}
                                        <span className="text-muted-foreground ml-2 font-normal">{money(channel.revenue)}</span>
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
                <Card variant="panel" className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base">Collections by channel</CardTitle>
                        <CardDescription>Collected and outstanding amounts on bills created in this period.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-3 sm:px-6">
                        {report.totalRevenue > 0 ? (
                            <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
                                <BarChart accessibilityLayer data={channels} margin={{ left: 0, right: 8 }}>
                                    <CartesianGrid vertical={false} />
                                    <XAxis
                                        dataKey="name"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={10}
                                        interval={0}
                                        tickFormatter={(value: string) =>
                                            value.replace('Product orders', 'Orders').replace('Car rentals', 'Rentals').replace('Counter POS', 'POS')
                                        }
                                    />
                                    <YAxis tickLine={false} axisLine={false} tickFormatter={compact} width={54} />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Bar
                                        isAnimationActive={false}
                                        dataKey="collected"
                                        stackId="payments"
                                        fill="var(--color-collected)"
                                        maxBarSize={52}
                                    />
                                    <Bar
                                        isAnimationActive={false}
                                        dataKey="due"
                                        stackId="payments"
                                        fill="var(--color-due)"
                                        radius={[5, 5, 0, 0]}
                                        maxBarSize={52}
                                    />
                                </BarChart>
                            </ChartContainer>
                        ) : (
                            <EmptyChart />
                        )}
                        <div className="text-muted-foreground mt-4 flex justify-center gap-5 text-xs">
                            <span className="flex items-center gap-2">
                                <span className="bg-chart-3 size-2 rounded-full" />
                                Collected
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="bg-chart-4 size-2 rounded-full" />
                                Outstanding
                            </span>
                        </div>
                    </CardContent>
                </Card>
                <Card variant="panel">
                    <CardHeader>
                        <CardTitle className="text-base">Expense breakdown</CardTitle>
                        <CardDescription>Operating expenses and rental running costs.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {expenseCategories.some((category) => category.value > 0) ? (
                            <>
                                <ChartContainer config={chartConfig} className="aspect-auto h-44 w-full">
                                    <PieChart accessibilityLayer>
                                        <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                                        <Pie
                                            isAnimationActive={false}
                                            data={expenseCategories}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius={45}
                                            outerRadius={70}
                                            strokeWidth={0}
                                            paddingAngle={3}
                                        >
                                            {expenseCategories.map((category, index) => (
                                                <Cell key={category.name} fill={colors[index % colors.length]} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ChartContainer>
                                <div className="max-h-40 space-y-3 overflow-y-auto">
                                    {expenseCategories.map((category, index) => (
                                        <div key={category.name} className="flex justify-between gap-2 text-xs">
                                            <span className="text-muted-foreground flex items-center gap-2">
                                                <span
                                                    className="size-2 shrink-0 rounded-full"
                                                    style={{ background: colors[index % colors.length] }}
                                                />
                                                {category.name}
                                            </span>
                                            <span className="font-semibold tabular-nums">{money(category.value)}</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <EmptyChart message="No expenses recorded in this period" />
                        )}
                    </CardContent>
                </Card>
            </div>
            <Card variant="panel" className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="text-base">Channel performance</CardTitle>
                    <CardDescription>
                        Direct contribution = billed revenue − product cost − trip costs. Operating expenses are deducted from the combined gross
                        profit.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-6">Business channel</TableHead>
                                <TableHead className="text-right">Bills</TableHead>
                                <TableHead className="text-right">Revenue</TableHead>
                                <TableHead className="text-right">Collected</TableHead>
                                <TableHead className="text-right">Due</TableHead>
                                <TableHead className="text-right">Direct cost</TableHead>
                                <TableHead className="pr-6 text-right">Contribution</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {channels.map((channel, index) => (
                                <TableRow key={channel.name}>
                                    <TableCell className="pl-6 font-semibold">
                                        <span className="mr-2 inline-block size-2 rounded-full" style={{ background: colors[index] }} />
                                        {channel.name}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">{channel.count}</TableCell>
                                    {[channel.revenue, channel.collected, channel.due, channel.cost, channel.revenue - channel.cost].map(
                                        (value, index) => (
                                            <TableCell
                                                key={index}
                                                className={`text-right whitespace-nowrap tabular-nums ${index === 4 ? 'pr-6 font-semibold' : ''}`}
                                            >
                                                {money(value)}
                                            </TableCell>
                                        ),
                                    )}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            <div className="grid gap-5 lg:grid-cols-2">
                <Card variant="panel">
                    <CardHeader>
                        <CardTitle className="text-base">Profit reconciliation</CardTitle>
                        <CardDescription>How the net result is calculated.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        {[
                            ['Billed revenue', report.totalRevenue],
                            ['Less: cost of goods', -report.totalProductCost],
                            ['Gross profit', report.grossProfit],
                            ['Less: operating & trip expenses', -report.totalExpenses],
                            ['Net result', report.netProfit],
                        ].map(([label, value], index) => (
                            <div
                                key={label}
                                className={`flex justify-between gap-3 ${index === 2 || index === 4 ? 'border-border border-t pt-3 font-bold' : 'text-muted-foreground'}`}
                            >
                                <span>{label}</span>
                                <span className="tabular-nums">{money(Number(value))}</span>
                            </div>
                        ))}
                        <p className="text-muted-foreground pt-3 text-xs leading-5">
                            Revenue uses bill creation dates; expenses use expense dates. Collections are the current paid amounts on these bills, not
                            a dated cash-flow ledger. Cancelled orders, jobs and trips are excluded. Rental collections count fully paid trips;
                            partial rental amounts are not recorded. Payroll-linked expenses are counted once. Profit depends on recorded product and
                            trip costs.
                        </p>
                    </CardContent>
                </Card>
                <Card variant="panel">
                    <CardHeader>
                        <CardTitle className="text-base">Inventory &amp; supplier position</CardTitle>
                        <CardDescription>Current balances across all dates.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {[
                            ['Inventory at cost', report.stockCostValue],
                            ['Inventory at retail', report.stockSellValue],
                            ['Potential inventory margin', report.stockSellValue - report.stockCostValue],
                            ['Supplier outstanding', report.supplierDue],
                        ].map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-3 text-sm">
                                <span className="text-muted-foreground">{label}</span>
                                <span className="font-semibold tabular-nums">{money(Number(value))}</span>
                            </div>
                        ))}
                        <p className="text-muted-foreground border-border border-t pt-4 text-xs leading-5">
                            Stock purchases are inventory assets. Sold product costs are deducted when billed; purchases are not deducted again as
                            operating expenses.
                        </p>
                    </CardContent>
                </Card>
            </div>
            {recentExpenses.length > 0 && (
                <Card variant="panel" className="overflow-hidden">
                    <CardHeader>
                        <CardTitle className="text-base">Latest expenses</CardTitle>
                        <CardDescription>Most recent operating expenses in this period.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="pl-6">Expense</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="pr-6 text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentExpenses.map((expense) => (
                                    <TableRow key={expense.id}>
                                        <TableCell className="pl-6 font-medium">{expense.title}</TableCell>
                                        <TableCell className="capitalize">{expense.category.replaceAll('_', ' ')}</TableCell>
                                        <TableCell className="whitespace-nowrap">{expense.expenseDateFormatted}</TableCell>
                                        <TableCell className="pr-6 text-right tabular-nums">{money(expense.amount)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </section>
    );
}
