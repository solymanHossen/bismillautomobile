import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

import { AvatarUploader } from '@/components/avatar-uploader';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import SettingsLayout from '@/layouts/settings/layout';
import SettingsShell from '@/layouts/settings/settings-shell';
import { CheckCircle2, Save, User } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Profile settings',
        href: '/settings/profile',
    },
];

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        patch(route('profile.update'));
    };

    return (
        <SettingsShell breadcrumbs={breadcrumbs}>
            <Head title="Profile settings" />

            <SettingsLayout>
                <Card variant="panel" className="bg-card">
                    <CardHeader className="gap-2 space-y-0 p-6">
                        <div className="flex items-center gap-2">
                            <User className="text-primary h-4 w-4" />
                            <CardTitle className="text-lg leading-normal font-bold tracking-tight">Profile Information</CardTitle>
                        </div>
                        <CardDescription className="text-sm leading-7">Update your account display name and email address.</CardDescription>
                    </CardHeader>
                    <Separator />
                    <CardContent className="space-y-6 p-6">
                        <AvatarUploader user={auth.user} />
                        <Separator />
                        <form onSubmit={submit} className="max-w-xl space-y-5">
                            <div className="grid gap-2">
                                <Label className="text-sm leading-6 font-semibold" htmlFor="name">
                                    Full Name
                                </Label>
                                <Input
                                    density="comfortable"
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-sm leading-6 font-semibold" htmlFor="email">
                                    Email Address
                                </Label>
                                <Input
                                    density="comfortable"
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    autoComplete="username"
                                    placeholder="Email address"
                                />
                                <InputError message={errors.email} />
                            </div>

                            {mustVerifyEmail && auth.user.email_verified_at === null && (
                                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 text-sm">
                                    <p className="text-foreground">
                                        Your email address is unverified.{' '}
                                        <Link
                                            href={route('verification.send')}
                                            method="post"
                                            as="button"
                                            className="text-primary font-semibold underline underline-offset-4"
                                        >
                                            Click here to re-send the verification email.
                                        </Link>
                                    </p>

                                    {status === 'verification-link-sent' && (
                                        <p className="mt-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                            A new verification link has been sent to your email address.
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <Button size="comfortable" type="submit" disabled={processing} className="gap-2">
                                    <Save className="h-4 w-4" />
                                    <span>{processing ? 'Saving...' : 'Save Changes'}</span>
                                </Button>

                                <Transition
                                    show={recentlySuccessful}
                                    enter="transition ease-in-out"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out"
                                    leaveTo="opacity-0"
                                >
                                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 className="h-4 w-4" />
                                        Saved
                                    </span>
                                </Transition>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card variant="panel" className="bg-card">
                    <CardContent className="p-6">
                        <DeleteUser />
                    </CardContent>
                </Card>
            </SettingsLayout>
        </SettingsShell>
    );
}
