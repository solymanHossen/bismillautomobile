import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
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

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <FileClock className="h-5 w-5 text-primary" />
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Audit Report
                                </CardTitle>
                                <Badge variant="secondary" className="font-mono text-xs">
                                    {stats.totalLogs} logs • {retentionDays}d retention
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Critical security, role, fare, and deletion logs.
                            </CardDescription>
                        </div>

                        <Button
                            variant="outline"
                            onClick={() => {
                                setCustomDays(String(retentionDays));
                                setSettingsOpen(true);
                            }}
                            className="h-9 gap-2 self-start rounded-full px-4 text-xs font-semibold sm:self-auto"
                        >
                            <Settings2 className="h-4 w-4 text-primary" />
                            <span>Retention Settings ({retentionDays}d)</span>
                        </Button>
                    </CardHeader>

                    <Separator />

                    <CardContent className="space-y-5 p-6">
                        {/* Compact Filter Strip */}
                        <form onSubmit={applyFilters} className="flex flex-wrap items-center gap-2.5">
                            <div className="relative min-w-[200px] flex-1">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search user, action, IP..."
                                    className="h-9 pl-9 text-sm"
                                />
                            </div>

                            <Select value={moduleFilter} onValueChange={setModuleFilter}>
                                <SelectTrigger className="h-9 w-[155px] text-xs sm:text-sm">
                                    <SelectValue placeholder="Module" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Modules</SelectItem>
                                    <SelectItem value="roles">Users &amp; Roles</SelectItem>
                                    <SelectItem value="permissions">Permissions</SelectItem>
                                    <SelectItem value="rent_bookings">Rent Bookings</SelectItem>
                                    <SelectItem value="rent_routes">Rent Routes</SelectItem>
                                    <SelectItem value="rent_cars">Rent Cars</SelectItem>
                                    <SelectItem value="services">Services</SelectItem>
                                    <SelectItem value="audit">Audit Settings</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={eventFilter} onValueChange={setEventFilter}>
                                <SelectTrigger className="h-9 w-[135px] text-xs sm:text-sm">
                                    <SelectValue placeholder="Event" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Events</SelectItem>
                                    <SelectItem value="created">Created</SelectItem>
                                    <SelectItem value="updated">Updated</SelectItem>
                                    <SelectItem value="deleted">Deleted</SelectItem>
                                    <SelectItem value="bulk_action">Bulk Action</SelectItem>
                                    <SelectItem value="pruned">Pruned</SelectItem>
                                </SelectContent>
                            </Select>

                            <div className="w-[145px]">
                                <DatePicker value={dateFrom} onChange={setDateFrom} placeholder="From date" className="h-9 text-xs" />
                            </div>
                            <div className="w-[145px]">
                                <DatePicker value={dateTo} onChange={setDateTo} placeholder="To date" className="h-9 text-xs" />
                            </div>

                            <Button type="submit" size="sm" className="h-9 rounded-full px-4 text-xs font-semibold">
                                Filter
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={resetFilters}
                                className="h-9 w-9 rounded-full"
                                title="Reset filters"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                            </Button>
                        </form>

                        <Separator />

                        {/* Audit Logs List */}
                        {logs.data.length === 0 ? (
                            <div className="py-14 text-center text-sm text-muted-foreground">
                                No critical audit events recorded yet.
                            </div>
                        ) : (
                            <div className="divide-y divide-border rounded-2xl border border-border">
                                {logs.data.map((log) => (
                                    <div
                                        key={log.id}
                                        className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge variant={eventBadgeVariant(log.event)} className="text-[11px] uppercase">
                                                    {log.event}
                                                </Badge>
                                                <Badge variant="outline" className="font-mono text-[11px]">
                                                    {log.module}
                                                </Badge>
                                                <span className="text-sm font-semibold text-foreground">{log.description}</span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                <span className="font-medium text-foreground">{log.actorName}</span>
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
                                                size="sm"
                                                onClick={() => setInspectLog(log)}
                                                className="h-8 gap-1.5 self-start rounded-full px-3.5 text-xs lg:self-auto"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                <span>Diff</span>
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {logs.last_page > 1 && (
                            <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                                <span>
                                    Page {logs.current_page} of {logs.last_page} ({logs.total} total)
                                </span>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" disabled={!logs.prev_page_url} asChild={Boolean(logs.prev_page_url)}>
                                        {logs.prev_page_url ? <Link href={logs.prev_page_url}>Previous</Link> : <span>Previous</span>}
                                    </Button>
                                    <Button variant="outline" size="sm" disabled={!logs.next_page_url} asChild={Boolean(logs.next_page_url)}>
                                        {logs.next_page_url ? <Link href={logs.next_page_url}>Next</Link> : <span>Next</span>}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Retention Settings Modal */}
            <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Audit Retention &amp; Storage</DialogTitle>
                        <DialogDescription>
                            Choose how many days of audit logs to keep. Logs older than this window are automatically removed to optimize server storage.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {RETENTION_PRESETS.map((days) => (
                                <Button
                                    key={days}
                                    type="button"
                                    size="sm"
                                    variant={Number(customDays) === days ? 'default' : 'outline'}
                                    onClick={() => setCustomDays(String(days))}
                                    className="h-8 rounded-full px-3.5 text-xs font-semibold"
                                >
                                    {days} Days
                                </Button>
                            ))}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold">Custom Days (1–3650)</label>
                            <Input
                                type="number"
                                min={1}
                                max={3650}
                                value={customDays}
                                onChange={(e) => setCustomDays(e.target.value)}
                                className="font-mono"
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5 text-xs text-muted-foreground">
                            <span>Currently stored: <strong className="text-foreground">{stats.totalLogs}</strong> logs</span>
                            <span>Expired: <strong className="text-foreground">{stats.expiredCount}</strong></span>
                        </div>
                    </div>

                    <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
                        <Button type="button" variant="outline" onClick={handlePruneNow} className="gap-1.5 text-xs">
                            <Trash2 className="h-3.5 w-3.5 text-primary" />
                            <span>Prune Expired Now</span>
                        </Button>
                        <Button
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
                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{inspectLog?.description}</DialogTitle>
                        <DialogDescription>
                            By {inspectLog?.actorName} • {inspectLog?.createdAt} • IP {inspectLog?.ipAddress ?? 'N/A'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold uppercase text-muted-foreground">Before</p>
                            <pre className="overflow-x-auto rounded-xl border border-border bg-muted/40 p-3 font-mono text-xs">
                                {inspectLog?.oldValues ? JSON.stringify(inspectLog.oldValues, null, 2) : '—'}
                            </pre>
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold uppercase text-muted-foreground">After</p>
                            <pre className="overflow-x-auto rounded-xl border border-border bg-muted/40 p-3 font-mono text-xs">
                                {inspectLog?.newValues ? JSON.stringify(inspectLog.newValues, null, 2) : '—'}
                            </pre>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
