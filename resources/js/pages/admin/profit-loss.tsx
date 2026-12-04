import { BusinessAnalytics, type BusinessAnalyticsData } from '@/components/dashboard/business-analytics';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, CalendarRange, TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface AdminProfitLossProps extends BusinessAnalyticsData {
    filters: { range: 'today' | 'week' | 'month' | 'all' | 'custom'; from: string; to: string };
}
const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Profit & Loss', href: '/admin/profit-loss' },
];

export default function AdminProfitLoss({ filters, ...analytics }: AdminProfitLossProps) {
    const [fromDate, setFromDate] = useState(filters.from);
    const [toDate, setToDate] = useState(filters.to);
    const [loading, setLoading] = useState(false);
    const invalidDates = !fromDate || !toDate || fromDate > toDate;
    const visit = (range: string, from?: string, to?: string) => {
        router.get(
            '/admin/profit-loss',
            { range, from, to },
            {
                preserveScroll: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };
    const periodLabel = filters.range === 'all' ? 'All time' : `${filters.from} to ${filters.to}`;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profit & Loss — Bismillah Automobile" />
            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <DashboardPageTitle>
                            <TrendingUp className="text-primary size-6" />
                            Profit &amp; loss
                        </DashboardPageTitle>
                        <DashboardPageDescription>
                            লাভ-ক্ষতির হিসাব · Sales, collections, costs and outstanding balances in one place.
                        </DashboardPageDescription>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href="/admin/expenses">
                            Manage expenses
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel">
                    <CardContent className="space-y-4 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-2">
                            <CalendarRange className="text-muted-foreground mr-1 size-4" />
                            {(
                                [
                                    { value: 'today', label: 'Today' },
                                    { value: 'week', label: 'This week' },
                                    { value: 'month', label: 'This month' },
                                    { value: 'all', label: 'All time' },
                                ] as const
                            ).map((period) => (
                                <Button
                                    key={period.value}
                                    variant={filters.range === period.value ? 'default' : 'outline'}
                                    size="sm"
                                    disabled={loading}
                                    onClick={() => visit(period.value)}
                                >
                                    {period.label}
                                </Button>
                            ))}
                        </div>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                if (!invalidDates) visit('custom', fromDate, toDate);
                            }}
                            className="border-border flex flex-wrap items-end gap-3 border-t pt-4"
                        >
                            <div className="min-w-40 space-y-2">
                                <Label>From date</Label>
                                <DatePicker value={fromDate} onChange={setFromDate} placeholder="Start date" />
                            </div>
                            <div className="min-w-40 space-y-2">
                                <Label>To date</Label>
                                <DatePicker value={toDate} onChange={setToDate} placeholder="End date" />
                            </div>
                            <Button type="submit" disabled={invalidDates || loading}>
                                {loading ? 'Loading…' : 'Apply dates'}
                            </Button>
                            {fromDate && toDate && fromDate > toDate && (
                                <p role="alert" className="text-destructive text-sm">
                                    End date must be on or after start date.
                                </p>
                            )}
                        </form>
                    </CardContent>
                </Card>
                <BusinessAnalytics data={analytics} periodLabel={periodLabel} />
            </DashboardPage>
        </AppLayout>
    );
}
