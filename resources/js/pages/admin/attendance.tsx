import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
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
    const [drafts, setDrafts] = useState<Record<number, AttendanceRow>>(() =>
        Object.fromEntries(rows.map((r) => [r.userId, r])),
    );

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

            <div className="flex flex-1 flex-col gap-5 p-6 lg:p-8">
                <Card className="border-border bg-card shadow-xs">
                    <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <Users className="h-5 w-5 text-primary" />
                                <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                    Staff Attendance &amp; Wages
                                </CardTitle>
                                <Badge variant="secondary" className="font-mono text-xs">
                                    Month Payroll: ৳{monthPayroll.toLocaleString()}
                                </Badge>
                            </div>
                            <CardDescription className="text-sm">
                                Track daily attendance, wages, and job commissions for mechanics and staff.
                            </CardDescription>
                        </div>

                        <div className="w-44">
                            <DatePicker
                                value={selectedDate}
                                onChange={(val) =>
                                    router.get('/admin/attendance', { date: val || selectedDate }, { preserveScroll: true })
                                }
                            />
                        </div>
                    </CardHeader>

                    <Separator />

                    <CardContent className="p-6">
                        <div className="divide-y divide-border rounded-2xl border border-border">
                            {rows.map((r) => {
                                const d = drafts[r.userId] ?? r;
                                return (
                                    <div key={r.userId} className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-foreground">{r.name}</span>
                                                <Badge variant="outline" className="text-[10px] capitalize">
                                                    {r.role}
                                                </Badge>
                                                {r.recorded && (
                                                    <Badge variant="default" className="text-[10px]">
                                                        Saved
                                                    </Badge>
                                                )}
                                            </div>
                                            {r.phone && <p className="text-xs text-muted-foreground">{r.phone}</p>}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <Select
                                                value={d.status}
                                                onValueChange={(val) =>
                                                    updateDraft(r.userId, 'status', val as AttendanceRow['status'])
                                                }
                                            >
                                                <SelectTrigger className="h-9 w-28 text-xs capitalize">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="present">Present</SelectItem>
                                                    <SelectItem value="half_day">Half Day</SelectItem>
                                                    <SelectItem value="absent">Absent</SelectItem>
                                                </SelectContent>
                                            </Select>

                                            <Input
                                                type="number"
                                                min={0}
                                                value={d.dailyWage}
                                                onChange={(e) => updateDraft(r.userId, 'dailyWage', Number(e.target.value) || 0)}
                                                placeholder="Wage ৳"
                                                className="h-9 w-24 font-mono text-xs"
                                                title="Daily Wage (৳)"
                                            />

                                            <Input
                                                type="number"
                                                min={0}
                                                value={d.commissionAmount}
                                                onChange={(e) => updateDraft(r.userId, 'commissionAmount', Number(e.target.value) || 0)}
                                                placeholder="Comm ৳"
                                                className="h-9 w-24 font-mono text-xs"
                                                title="Commission (৳)"
                                            />

                                            <Button type="button" size="sm" onClick={() => saveRow(r.userId)} className="h-9 gap-1.5 px-3 text-xs">
                                                <Save className="h-3.5 w-3.5" />
                                                Save
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
