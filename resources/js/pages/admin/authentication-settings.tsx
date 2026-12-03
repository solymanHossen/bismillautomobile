import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { MailCheck, Save } from 'lucide-react';
import { toast } from 'sonner';

interface AuthenticationSettingsProps {
    emailVerificationEnabled: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Authentication Settings', href: '/admin/authentication-settings' },
];

export default function AuthenticationSettings({ emailVerificationEnabled }: AuthenticationSettingsProps) {
    const form = useForm({ enabled: emailVerificationEnabled });

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        form.patch('/admin/authentication-settings', {
            preserveScroll: true,
            onSuccess: () => form.setDefaults(),
            onError: () => toast.error('Unable to save authentication settings. Please try again.'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Authentication Settings" />

            <DashboardPage>
                <DashboardPageHeader>
                    <div className="min-w-0 sm:flex-1">
                        <DashboardPageTitle>Authentication Settings</DashboardPageTitle>
                        <DashboardPageDescription>Manage email verification for customer accounts.</DashboardPageDescription>
                    </div>
                </DashboardPageHeader>

                <Card variant="panel" className="w-full max-w-4xl overflow-hidden">
                    <CardHeader className="border-border gap-2 space-y-0 border-b p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <CardTitle className="flex items-center gap-2 text-lg leading-normal font-bold tracking-tight">
                                <MailCheck className="text-primary size-5" aria-hidden="true" />
                                Email Verification
                            </CardTitle>
                            <Badge variant={emailVerificationEnabled ? 'soft' : 'secondary'} className="rounded-lg px-2.5 py-1 text-sm">
                                {emailVerificationEnabled ? 'Enabled' : 'Disabled'}
                            </Badge>
                        </div>
                        <CardDescription className="text-sm leading-7">
                            Choose whether customers must verify their email to access their account.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="flex items-start gap-3">
                                <Checkbox
                                    id="require-email-verification"
                                    checked={form.data.enabled}
                                    onCheckedChange={(checked) => form.setData('enabled', checked === true)}
                                    disabled={form.processing}
                                    aria-describedby="email-verification-description"
                                    aria-invalid={Boolean(form.errors.enabled)}
                                    className="mt-1"
                                />
                                <div className="min-w-0 space-y-2">
                                    <Label htmlFor="require-email-verification" className="cursor-pointer text-sm leading-6 font-semibold">
                                        Require email verification
                                    </Label>
                                    <p id="email-verification-description" className="text-muted-foreground max-w-2xl text-sm leading-6">
                                        Customers verify their email using the one-time code sent to their inbox. When disabled, they can access their
                                        account without completing this step.
                                    </p>
                                    <InputError message={form.errors.enabled} />
                                </div>
                            </div>

                            <div className="border-border flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-muted-foreground text-sm" role="status">
                                    {form.recentlySuccessful ? 'Settings saved.' : 'Changes take effect after saving.'}
                                </p>
                                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="comfortable"
                                        disabled={!form.isDirty || form.processing}
                                        onClick={() => {
                                            form.reset();
                                            form.clearErrors();
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit" size="comfortable" disabled={!form.isDirty || form.processing}>
                                        <Save className="size-4" aria-hidden="true" />
                                        {form.processing ? 'Saving...' : 'Save Changes'}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </DashboardPage>
        </AppLayout>
    );
}
