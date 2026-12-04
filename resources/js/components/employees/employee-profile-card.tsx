import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { money, readableDate, type Employee } from '@/types/employees';
import { ArrowUpRight, CalendarDays, Pencil, Phone, Wallet } from 'lucide-react';

export function EmployeeProfileCard({
    employee,
    today,
    onAccount,
    onEdit,
    onPayment,
}: {
    employee: Employee;
    today: string;
    onAccount: () => void;
    onEdit: () => void;
    onPayment: () => void;
}) {
    const former = Boolean(employee.endedOn && employee.endedOn < today);
    return (
        <Card
            variant="panel"
            data-employee-card
            className="flex h-full flex-col overflow-hidden rounded-2xl shadow-none transition-shadow hover:shadow-md motion-reduce:transition-none"
        >
            <CardHeader className="flex-row items-start gap-3 space-y-0 p-4 pb-4 sm:p-5">
                <Avatar className="size-12 shrink-0 rounded-2xl">
                    <AvatarFallback className="bg-primary/6 text-primary rounded-2xl text-base font-semibold">
                        {employee.name
                            .split(' ')
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join('')}
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="text-base leading-6 font-semibold tracking-tight break-words">{employee.name}</h3>
                        <Badge variant={former ? 'secondary' : 'soft'} className="px-2 text-[10px]">
                            {former ? 'Former' : employee.joinedOn > today ? 'Joining soon' : 'Current'}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground mt-1 text-xs leading-5 break-words">
                        {employee.designation || 'Team member'}
                        <span className="text-border mx-1.5">/</span>
                        {employee.code}
                    </p>
                    {employee.phone && (
                        <a
                            href={`tel:${employee.phone.replace(/[^+\d]/g, '')}`}
                            className="text-muted-foreground hover:text-primary focus-visible:ring-ring mt-1 inline-flex max-w-full items-center gap-1.5 rounded-sm text-xs leading-5 break-all focus-visible:ring-2 focus-visible:outline-none"
                        >
                            <Phone className="size-3 shrink-0" />
                            {employee.phone}
                        </a>
                    )}
                </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4 px-4 pb-5 sm:px-5">
                <div className="bg-muted/40 grid grid-cols-2 gap-3 rounded-xl p-3.5">
                    <div className="min-w-0">
                        <p className="text-muted-foreground text-xs">{employee.salaryType === 'monthly' ? 'Monthly salary' : 'Daily rate'}</p>
                        <p className="mt-1.5 text-lg font-semibold tracking-tight tabular-nums">{money(employee.salaryAmount)}</p>
                    </div>
                    <div className="border-border/70 min-w-0 border-l pl-3">
                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                            <CalendarDays className="size-3.5" />
                            {former ? 'Last working day' : 'Joined'}
                        </p>
                        <p className="mt-2 text-xs font-medium sm:text-sm">{readableDate(former ? employee.endedOn : employee.joinedOn)}</p>
                    </div>
                </div>
                <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold">Leave allowance</p>
                        <span className="text-muted-foreground text-[11px]">Used / allocated</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {Object.entries(employee.leaveBalance ?? {})
                            .filter(([type]) => type !== 'unpaid')
                            .map(([type, balance]) => (
                                <div key={type} className="border-border/70 min-w-0 rounded-xl border p-2.5">
                                    <p className="text-muted-foreground text-[11px] capitalize">{type === 'annual' ? 'Annual' : type}</p>
                                    <p className="mt-1.5 text-sm font-semibold tabular-nums">
                                        {balance.used}
                                        <span className="text-muted-foreground font-normal"> / {balance.allowance ?? '—'}</span>
                                    </p>
                                    <p className="text-muted-foreground mt-1 text-[10px]">
                                        {balance.remaining === null ? 'No fixed limit' : `${balance.remaining} days left`}
                                    </p>
                                </div>
                            ))}
                    </div>
                </div>
            </CardContent>
            <Separator />
            <CardFooter className="bg-muted/15 flex flex-wrap gap-2 p-3 sm:px-5">
                <Button size="comfortable" variant="secondary" onClick={onAccount} className="min-w-0 flex-1">
                    View account
                    <ArrowUpRight className="size-4" />
                </Button>
                <Button size="comfortable" variant="outline" onClick={onEdit} aria-label={`Edit ${employee.name}`} className="px-3">
                    <Pencil className="size-4" />
                    <span className="hidden sm:inline">Edit</span>
                </Button>
                <Button size="icon-lg" variant="outline" onClick={onPayment} aria-label={`Add entry for ${employee.name}`} title="Add payroll entry">
                    <Wallet className="size-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}
