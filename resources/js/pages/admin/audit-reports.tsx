import { DataList, DataListEmpty, DataListFooter, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Eye, FileClock, RotateCcw, Save, Search, Settings2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface AuditLogEntry {
    id: number;
    actorName: string;
    actorEmail: string | null;
    actorRole: string | null;
    event: string;
    module: string;
    description: string;
    oldValues: Record<string, unknown> | null;
    newValues: Record<string, unknown> | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string;
}

interface PaginatedLogs {
    data: AuditLogEntry[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
}

interface AuditReportsProps {
    logs: PaginatedLogs;
    retentionDays: number;
    filters: {
        search: string;
        module: string;
        event: string;
        date_from: string;
        date_to: string;
    };
    stats: {
        totalLogs: number;
        todayLogs: number;
        expiredCount: number;
        oldestDate: string | null;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Audit Report', href: '/admin/audit-reports' },
];

const RETENTION_PRESETS = [7, 15, 30, 60, 90, 365] as const;

function eventBadgeVariant(event: string): 'default' | 'secondary' | 'destructive' | 'outline' {
    if (event === 'deleted') return 'destructive';
    if (event === 'created') return 'default';
    if (event === 'updated' || event === 'bulk_action') return 'secondary';
    return 'outline';
}

export default function AdminAuditReports({ logs, retentionDays, filters, stats }: AuditReportsProps) {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [customDays, setCustomDays] = useState<string>(String(retentionDays));
    const [savingRetention, setSavingRetention] = useState(false);

    const [search, setSearch] = useState(filters.search ?? '');
    const [moduleFilter, setModuleFilter] = useState(filters.module ?? 'all');
    const [eventFilter, setEventFilter] = useState(filters.event ?? 'all');
    const [dateFrom, setDateFrom] = useState(filters.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters.date_to ?? '');

    const [inspectLog, setInspectLog] = useState<AuditLogEntry | null>(null);

    const saveRetention = (daysValue: number) => {
        if (!Number.isFinite(daysValue) || daysValue < 1 || daysValue > 3650) {
            toast.error('Enter a valid number of days (1–3650).');
            return;
        }
        setSavingRetention(true);
        router.patch(
            '/admin/audit-reports/retention',
            { retention_days: daysValue, prune_now: true },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCustomDays(String(daysValue));
                    setSettingsOpen(false);
                },
                onFinish: () => setSavingRetention(false),
            },
        );
    };

    const handlePruneNow = () => {
        router.post(
            '/admin/audit-reports/prune',
            {},
            {
                preserveScroll: true,
                onSuccess: () => setSettingsOpen(false),
            },
        );
    };

    const applyFilters = (e?: React.FormEvent) => {
        e?.preventDefault();
        router.get(
            '/admin/audit-reports',
            {
                search: search || undefined,
                module: moduleFilter !== 'all' ? moduleFilter : undefined,
                event: eventFilter !== 'all' ? eventFilter : undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setModuleFilter('all');
        setEventFilter('all');
        setDateFrom('');
        setDateTo('');
        router.get('/admin/audit-reports', {}, { preserveState: true, preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Audit Report — Super Admin" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <FileClock className="text-primary h-5 w-5" />
                            <DashboardPageTitle>Audit Report</DashboardPageTitle>
                            <Badge
                                variant="secondary"
                                className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                            >
                                {stats.totalLogs} logs • {retentionDays}d retention
                            </Badge>
                        </div>
                        <DashboardPageDescription>Critical security, role, fare, and deletion logs.</DashboardPageDescription>
                    </div>

                    <Button
                        size="comfortable"
                        variant="outline"
                        onClick={() => {
                            setCustomDays(String(retentionDays));
                            setSettingsOpen(true);
                        }}
                        className="gap-2 self-start sm:self-auto"
                    >
                        <Settings2 className="text-primary h-4 w-4" />
                        <span>Retention Settings ({retentionDays}d)</span>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        {/* Compact Filter Strip */}
                        <DataListToolbar>
                            <form onSubmit={applyFilters} className="flex flex-wrap items-center gap-2.5">
                                <div className="relative min-w-[200px] flex-1">
                                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                    <Input
                                        density="comfortable"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search user, action, IP..."
                                        className="pl-9"
                                    />
                                </div>

                                <Select value={moduleFilter} onValueChange={setModuleFilter}>
                                    <SelectTrigger density="comfortable" className="w-[155px]">
                                        <SelectValue placeholder="Module" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        <SelectItem value="all">All Modules</SelectItem>
                                        <SelectItem value="roles">Users &amp; Roles</SelectItem>
                                        <SelectItem value="permissions">Permissions</SelectItem>
                                        <SelectItem value="rent_bookings">Rent Bookings</SelectItem>
                                        <SelectItem value="rent_routes">Rent Routes</SelectItem>
                                        <SelectItem value="rent_cars">Rent Cars</SelectItem>
                                        <SelectItem value="services">Services</SelectItem>
                                        <SelectItem value="audit">Audit Settings</SelectItem>
                                        <SelectItem value="authentication_settings">Authentication Settings</SelectItem>
                                        <SelectItem value="employees">Employees &amp; Payroll</SelectItem>
                                        <SelectItem value="vault">Secure Vault</SelectItem>
                                        <SelectItem value="site_settings">Website Settings</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={eventFilter} onValueChange={setEventFilter}>
                                    <SelectTrigger density="comfortable" className="w-[135px]">
                                        <SelectValue placeholder="Event" />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        <SelectItem value="all">All Events</SelectItem>
                                        <SelectItem value="created">Created</SelectItem>
                                        <SelectItem value="updated">Updated</SelectItem>
                                        <SelectItem value="viewed">Viewed</SelectItem>
                                        <SelectItem value="revealed">Protected details revealed</SelectItem>
                                        <SelectItem value="downloaded">File accessed</SelectItem>
                                        <SelectItem value="exported">Exported</SelectItem>
                                        <SelectItem value="unlocked">Vault unlocked</SelectItem>
                                        <SelectItem value="locked">Vault locked</SelectItem>
                                        <SelectItem value="unlock_failed">Vault unlock failed</SelectItem>
                                        <SelectItem value="deleted">Deleted</SelectItem>
                                        <SelectItem value="bulk_action">Bulk Action</SelectItem>
                                        <SelectItem value="pruned">Pruned</SelectItem>
                                    </SelectContent>
                                </Select>

                                <div className="w-[145px]">
                                    <DatePicker density="comfortable" value={dateFrom} onChange={setDateFrom} placeholder="From date" />
                                </div>
                                <div className="w-[145px]">
                                    <DatePicker density="comfortable" value={dateTo} onChange={setDateTo} placeholder="To date" />
                                </div>

                                <Button type="submit" size="comfortable">
                                    Filter
                                </Button>
                                <Button
                                    aria-label="Reset filters"
                                    type="button"
                                    variant="ghost"
                                    size="icon-lg"
                                    onClick={resetFilters}
                                    title="Reset filters"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                </Button>
                            </form>
                        </DataListToolbar>

                        {/* Audit Logs List */}
                        {logs.data.length === 0 ? (
                            <DataListEmpty>No critical audit events recorded yet.</DataListEmpty>
                        ) : (
                            <DataList>
                                {logs.data.map((log) => (
                                    <DataListRow key={log.id} className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge
                                                    variant={eventBadgeVariant(log.event)}
                                                    className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold uppercase"
                                                >
                                                    {log.event}
                                                </Badge>
                                                <Badge
                                                    variant="outline"
                                                    className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                                                >
                                                    {log.module}
                                                </Badge>
                                                <span className="text-foreground text-sm font-semibold">{log.description}</span>
                                            </div>
                                            <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                                <span className="text-foreground font-medium">{log.actorName}</span>
                                                {log.actorRole && <span>({log.actorRole})</span>}
                                                {log.ipAddress && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="font-mono">{log.ipAddress}</span>
                                                    </>
                                                )}
                                                <span>•</span>
                                                <span className="font-mono">{log.createdAt}</span>
                                            </div>
                                        </div>

                                        {(log.oldValues || log.newValues) && (
                                            <Button
                                                variant="outline"
                                                size="comfortable"
                                                onClick={() => setInspectLog(log)}
                                                className="gap-1.5 self-start lg:self-auto"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>Diff</span>
                                            </Button>
                                        )}
                                    </DataListRow>
                                ))}
                            </DataList>
                        )}

                        {/* Pagination */}
                        {logs.last_page > 1 && (
                            <DataListFooter className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 text-sm">
                                <span>
                                    Page {logs.current_page} of {logs.last_page} ({logs.total} total)
                                </span>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="comfortable" disabled={!logs.prev_page_url} asChild={Boolean(logs.prev_page_url)}>
                                        {logs.prev_page_url ? <Link href={logs.prev_page_url}>Previous</Link> : <span>Previous</span>}
                                    </Button>
                                    <Button variant="outline" size="comfortable" disabled={!logs.next_page_url} asChild={Boolean(logs.next_page_url)}>
                                        {logs.next_page_url ? <Link href={logs.next_page_url}>Next</Link> : <span>Next</span>}
                                    </Button>
                                </div>
                            </DataListFooter>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* Retention Settings Modal */}
            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Audit Retention &amp; Storage</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Choose how many days of audit logs to keep. Logs older than this window are automatically removed to optimize server
                            storage.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {RETENTION_PRESETS.map((days) => (
                                <Button
                                    key={days}
                                    type="button"
                                    size="comfortable"
                                    variant={Number(customDays) === days ? 'default' : 'outline'}
                                    onClick={() => setCustomDays(String(days))}
                                >
                                    {days} Days
                                </Button>
                            ))}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Custom Days (1–3650)</label>
                            <Input
                                density="comfortable"
                                type="number"
                                min={1}
                                max={3650}
                                value={customDays}
                                onChange={(e) => setCustomDays(e.target.value)}
                                className="font-mono"
                            />
                        </div>

                        <div className="bg-muted/50 text-muted-foreground flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm">
                            <span>
                                Currently stored: <strong className="text-foreground">{stats.totalLogs}</strong> logs
                            </span>
                            <span>
                                Expired: <strong className="text-foreground">{stats.expiredCount}</strong>
                            </span>
                        </div>
                    </div>

                    <DialogFooter className="flex-col gap-3 pt-2 sm:flex-row sm:justify-between">
                        <Button size="comfortable" type="button" variant="outline" onClick={handlePruneNow} className="gap-1.5">
                            <Trash2 className="text-primary h-3.5 w-3.5" />
                            <span>Prune Expired Now</span>
                        </Button>
                        <Button
                            size="comfortable"
                            type="button"
                            disabled={savingRetention}
                            onClick={() => saveRetention(Number(customDays))}
                            className="gap-1.5"
                        >
                            <Save className="h-3.5 w-3.5" />
                            <span>{savingRetention ? 'Saving...' : 'Save & Optimize'}</span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Diff Inspector Dialog */}
            <Dialog open={Boolean(inspectLog)} onOpenChange={(open) => !open && setInspectLog(null)}>
                <DialogContent variant="panel" className="sm:max-w-2xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">{inspectLog?.description}</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            By {inspectLog?.actorName} • {inspectLog?.createdAt} • IP {inspectLog?.ipAddress ?? 'N/A'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <p className="text-muted-foreground text-sm font-semibold uppercase">Before</p>
                            <pre className="border-border bg-muted/40 overflow-x-auto rounded-xl border p-3 font-mono text-sm">
                                {inspectLog?.oldValues ? JSON.stringify(inspectLog.oldValues, null, 2) : '—'}
                            </pre>
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-muted-foreground text-sm font-semibold uppercase">After</p>
                            <pre className="border-border bg-muted/40 overflow-x-auto rounded-xl border p-3 font-mono text-sm">
                                {inspectLog?.newValues ? JSON.stringify(inspectLog.newValues, null, 2) : '—'}
                            </pre>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
