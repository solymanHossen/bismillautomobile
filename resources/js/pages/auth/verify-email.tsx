import { AuthPageShell } from '@/components/auth/auth-page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';
import { Separator } from '@/components/ui/separator';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, LoaderCircle, LogOut, MailCheck, RefreshCw } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

interface VerifyEmailProps {
    status?: string;
    email?: string;
}

export default function VerifyEmail({ status, email }: VerifyEmailProps) {
    const [cooldown, setCooldown] = useState(0);
    const [resending, setResending] = useState(false);

    const form = useForm({
        otp: '',
    });

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post(route('verification.verify.otp'), {
            preserveScroll: true,
        });
    };

    const handleResend = () => {
        if (cooldown > 0 || resending) return;
        setResending(true);
        router.post(
            route('verification.send'),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setCooldown(60),
                onFinish: () => setResending(false),
            },
        );
    };

    return (
        <>
            <Head title="Verify Email — Bismillah Automobile & Servicing Center" />
            <AuthPageShell>
                <Card className="bg-card rounded-3xl border-0 shadow-[0_6px_28px_-12px_rgba(15,23,42,0.16)]">
                    <CardHeader className="space-y-2 pb-4 text-center">
                        <div className="bg-primary/10 text-primary mx-auto flex h-12 w-12 items-center justify-center rounded-2xl">
                            <MailCheck className="h-6 w-6" />
                        </div>
                        <h1 className="text-foreground text-[1.75rem] leading-tight font-extrabold tracking-tight">Verify your email</h1>
                        <CardDescription className="text-muted-foreground text-base leading-7">
                            Enter the 6-digit code sent to <span className="text-foreground font-semibold">{email || 'your email'}</span>
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">
                        {status === 'verification-link-sent' && (
                            <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-center text-xs font-medium text-emerald-700 sm:text-sm dark:text-emerald-400">
                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                                <span>A fresh 6-digit verification code has been sent to your email.</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <InputOTP
                                    maxLength={6}
                                    value={form.data.otp}
                                    onChange={(val) => form.setData('otp', val)}
                                    disabled={form.processing}
                                >
                                    <InputOTPGroup>
                                        <InputOTPSlot index={0} />
                                        <InputOTPSlot index={1} />
                                        <InputOTPSlot index={2} />
                                    </InputOTPGroup>
                                    <InputOTPSeparator />
                                    <InputOTPGroup>
                                        <InputOTPSlot index={3} />
                                        <InputOTPSlot index={4} />
                                        <InputOTPSlot index={5} />
                                    </InputOTPGroup>
                                </InputOTP>

                                {form.errors.otp && <p className="text-destructive text-center text-xs font-medium">{form.errors.otp}</p>}
                            </div>

                            <Button
                                type="submit"
                                size="lg"
                                disabled={form.processing || form.data.otp.length < 6}
                                className="bg-primary hover:bg-primary/90 text-primary-foreground h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-none"
                            >
                                {form.processing ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />}
                                <span>{form.processing ? 'Verifying...' : 'Verify Email'}</span>
                            </Button>
                        </form>

                        <div className="flex justify-center">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={cooldown > 0 || resending}
                                onClick={handleResend}
                                className="text-primary hover:text-primary h-10 cursor-pointer gap-1.5 rounded-xl text-sm font-semibold"
                            >
                                <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                                <span>{cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend 6-digit code'}</span>
                            </Button>
                        </div>
                    </CardContent>

                    <Separator />

                    <CardFooter className="flex items-center justify-center py-4 text-sm">
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="text-muted-foreground hover:text-destructive inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md font-semibold transition-colors"
                        >
                            <LogOut className="h-4 w-4" />
                            <span>Log out</span>
                        </Link>
                    </CardFooter>
                </Card>
            </AuthPageShell>
        </>
    );
}
