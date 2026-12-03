import { type Employee, type EmployeePayment, type LeaveBalance, type PageResult, type PayrollSummary } from '@/types/employees';
import { useEffect, useState } from 'react';
export interface AccountData {
    employee: Employee;
    payroll: PayrollSummary;
    leaveBalance: LeaveBalance;
    payments: PageResult<EmployeePayment>;
}
export function useEmployeeAccount(id: number | null, month: string, page = 1, revision = 0) {
    const [data, setData] = useState<AccountData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        const controller = new AbortController();
        setData(null);
        setError('');
        if (!id) {
            setLoading(false);
            return;
        }
        setLoading(true);
        (async () => {
            try {
                const response = await fetch(`/admin/employees/${id}/account?month=${encodeURIComponent(month)}&page=${page}`, {
                    signal: controller.signal,
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                });
                if (!response.ok) throw new Error('Could not load this account. Please try again.');
                const account = await response.json();
                if (!controller.signal.aborted) setData(account);
            } catch (error) {
                if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'Could not load this account.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        })();
        return () => controller.abort();
    }, [id, month, page, revision]);
    return { data, loading, error };
}
