export type EmployeeTab = 'employees' | 'attendance' | 'leave' | 'payroll';
export type AttendanceStatus = 'present' | 'half_day' | 'absent' | 'weekly_off' | 'holiday' | 'paid_leave' | 'unpaid_leave';
export type PaymentType = 'salary' | 'advance' | 'loan' | 'repayment' | 'bonus' | 'deduction';
export interface LeaveBalance {
    [type: string]: { used: number; allowance: number | null; remaining: number | null };
}
export interface PayrollSummary {
    wages: number;
    extras: number;
    bonus: number;
    deductions: number;
    net: number;
    paid: number;
    loanRecovered: number;
    due: number;
    overpaid: number;
    loanBalance: number;
    presentDays: number;
    leaveDays: number;
    absentDays: number;
    unmarkedDays: number;
}
export interface Employee {
    id: number;
    code: string;
    name: string;
    phone: string;
    designation: string;
    joinedOn: string;
    endedOn: string;
    salaryType: 'daily' | 'monthly';
    salaryAmount: number;
    weeklyOff: number | null;
    casualAllowance: number;
    sickAllowance: number;
    annualAllowance: number;
    emergencyContact: string;
    address: string;
    leaveBalance?: LeaveBalance;
    payroll?: PayrollSummary;
    attendance?: { recorded: boolean; status: AttendanceStatus; payAmount: number; commissionAmount: number; notes: string; leaveId: number | null };
}
export interface LeaveRecord {
    id: number;
    employeeId: number;
    employeeName: string;
    type: string;
    startsOn: string;
    endsOn: string;
    days: number;
    status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    reason: string;
}
export interface EmployeePayment {
    id: number;
    employeeId: number;
    employeeName: string;
    type: PaymentType;
    paidOn: string;
    payrollMonth: string;
    amount: number;
    loanRecovery: number;
    method: string;
    reference: string;
    notes: string;
    voided: boolean;
    voidReason: string;
}
export interface PageResult<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    prev_page_url: string | null;
    next_page_url: string | null;
}
export interface EmployeeFilters {
    tab: EmployeeTab;
    date: string;
    month: string;
    q: string;
    state: 'active' | 'ended' | 'all';
    status: string;
    employee_id: number | null;
}
export const money = (value: number) => `৳${Number(value).toLocaleString('en-BD', { maximumFractionDigits: 2 })}`;
export const readableDate = (value: string) =>
    new Date(`${value}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const paymentLabels: Record<PaymentType, string> = {
    salary: 'Salary payment',
    advance: 'Salary advance',
    loan: 'Loan issued',
    repayment: 'Loan repaid in cash',
    bonus: 'Bonus / allowance',
    deduction: 'Salary deduction',
};
