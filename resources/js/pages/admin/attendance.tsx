import { DataList, DataListEmpty, DataListRow } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Save, Users } from 'lucide-react';
import { useState } from 'react';

interface AttendanceRow {
    userId: number;
    name: string;
    phone: string;
    role: string;
    attendanceDate: string;
    status: 'present' | 'half_day' | 'absent';
    dailyWage: number;
    commissionAmount: number;
    notes: string;
    recorded: boolean;
}

interface AdminAttendanceProps {
    selectedDate: string;
    rows: AttendanceRow[];
    monthPayroll: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Staff Attendance & Wages', href: '/admin/attendance' },
];

export default function AdminAttendance({ selectedDate, rows, monthPayroll }: AdminAttendanceProps) {
    const [drafts, setDrafts] = useState<Record<number, AttendanceRow>>(() => Object.fromEntries(rows.map((r) => [r.userId, r])));

    const updateDraft = <K extends keyof AttendanceRow>(userId: number, key: K, val: AttendanceRow[K]) => {
        setDrafts((prev) => ({
            ...prev,
            [userId]: { ...prev[userId], [key]: val },
        }));
    };

    const saveRow = (userId: number) => {
        const row = drafts[userId];
        if (!row) return;
        router.post(
            '/admin/attendance',
            {
                user_id: userId,
                attendance_date: selectedDate,
                status: row.status,
                daily_wage: row.dailyWage,
                commission_amount: row.commissionAmount,
                notes: row.notes || null,
            },
            { preserveScroll: true },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Staff Attendance & Wages" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <Users className="text-primary h-5 w-5" />
                            <DashboardPageTitle>Staff Attendance &amp; Wages</DashboardPageTitle>
                            <Badge
                                variant="secondary"
                                className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold"
                            >
                                Month Payroll: ৳{monthPayroll.toLocaleString()}
                            </Badge>
                        </div>
                        <DashboardPageDescription>
                            Track daily attendance, wages, and job commissions for mechanics and staff.
                        </DashboardPageDescription>
                    </div>

                    <div className="w-44">
                        <DatePicker
                            density="comfortable"
                            value={selectedDate}
                            onChange={(val) => router.get('/admin/attendance', { date: val || selectedDate }, { preserveScroll: true })}
                        />
                    </div>
                </DashboardPageHeader>
                <Card variant="panel" className="overflow-hidden">
                    <CardContent className="p-0">
                        {rows.length === 0 ? (
                            <DataListEmpty>No attendance records to display.</DataListEmpty>
                        ) : (
                            <DataList>
                                {rows.map((r) => {
                                    const d = drafts[r.userId] ?? r;
                                    return (
                                        <DataListRow key={r.userId} className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                            <div className="space-y-0.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-foreground font-bold">{r.name}</span>
                                                    <Badge
                                                        variant="outline"
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold capitalize"
                                                    >
                                                        {r.role}
                                                    </Badge>
                                                    {r.recorded && (
                                                        <Badge
                                                            variant="soft"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                        >
                                                            Saved
                                                        </Badge>
                                                    )}
                                                </div>
                                                {r.phone && <p className="text-muted-foreground text-sm">{r.phone}</p>}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <Select
                                                    value={d.status}
                                                    onValueChange={(val) => updateDraft(r.userId, 'status', val as AttendanceRow['status'])}
                                                >
                                                    <SelectTrigger density="comfortable" className="w-28 capitalize">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                        <SelectItem value="present">Present</SelectItem>
                                                        <SelectItem value="half_day">Half Day</SelectItem>
                                                        <SelectItem value="absent">Absent</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                <Input
                                                    density="comfortable"
                                                    type="number"
                                                    min={0}
                                                    value={d.dailyWage}
                                                    onChange={(e) => updateDraft(r.userId, 'dailyWage', Number(e.target.value) || 0)}
                                                    placeholder="Wage ৳"
                                                    className="w-24 font-mono"
                                                    title="Daily Wage (৳)"
                                                />

                                                <Input
                                                    density="comfortable"
                                                    type="number"
                                                    min={0}
                                                    value={d.commissionAmount}
                                                    onChange={(e) => updateDraft(r.userId, 'commissionAmount', Number(e.target.value) || 0)}
                                                    placeholder="Comm ৳"
                                                    className="w-24 font-mono"
                                                    title="Commission (৳)"
                                                />

                                                <Button type="button" size="comfortable" onClick={() => saveRow(r.userId)} className="gap-1.5">
                                                    <Save className="h-3.5 w-3.5" />
                                                    Save
                                                </Button>
                                            </div>
                                        </DataListRow>
                                    );
                                })}
                            </DataList>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>
        </AppLayout>
    );
}
