import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function useVaultSession(expiresAt: number) {
    const remaining = () => Math.max(0, Math.ceil(expiresAt - Date.now() / 1000));
    const [seconds, setSeconds] = useState(remaining);
    useEffect(() => {
        const check = () => setSeconds(Math.max(0, Math.ceil(expiresAt - Date.now() / 1000)));
        check();
        const timer = window.setInterval(check, 1000);
        window.addEventListener('pageshow', check);
        window.addEventListener('focus', check);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener('pageshow', check);
            window.removeEventListener('focus', check);
        };
    }, [expiresAt]);
    useEffect(() => {
        if (seconds === 0) router.post('/admin/vault/lock', {}, { replace: true });
    }, [seconds]);
    return { expired: seconds === 0, label: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` };
}
