import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { LockKeyhole } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Secure Vault', href: '/admin/vault' },
];

export default function UnlockVault({ unlockMinutes }: { unlockMinutes: number }) {
    const form = useForm({ password: '' });
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Unlock Secure Vault" />
            <DashboardPage>
                <DashboardPageHeader>
                    <div>
                        <DashboardPageTitle>Secure Vault</DashboardPageTitle>
                        <DashboardPageDescription>A protected place for business credentials and important documents.</DashboardPageDescription>
                    </div>
                </DashboardPageHeader>
                <Card variant="panel" className="w-full max-w-lg overflow-hidden">
                    <CardHeader className="border-border gap-3 space-y-0 border-b p-6">
                        <span className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-2xl">
                            <LockKeyhole className="size-6" aria-hidden="true" />
                        </span>
                        <CardTitle className="text-xl font-bold">Unlock your vault</CardTitle>
                        <CardDescription className="text-base leading-7">
                            Confirm your account password to continue. The vault locks again after {unlockMinutes} minutes.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form
                            className="space-y-5"
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post('/admin/vault/unlock', { onFinish: () => form.reset('password') });
                            }}
                        >
                            <div className="space-y-2">
                                <Label htmlFor="vault-password" className="text-sm font-semibold">
                                    Account password
                                </Label>
                                <Input
                                    id="vault-password"
                                    type="password"
                                    autoComplete="current-password"
                                    autoFocus
                                    required
                                    density="comfortable"
                                    value={form.data.password}
                                    onChange={(event) => form.setData('password', event.target.value)}
                                    disabled={form.processing}
                                />
                                <InputError message={form.errors.password} />
                            </div>
                            <Button type="submit" size="comfortable" className="w-full" disabled={form.processing}>
                                <LockKeyhole className="size-4" />
                                {form.processing ? 'Verifying...' : 'Unlock Vault'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </DashboardPage>
        </AppLayout>
    );
}
