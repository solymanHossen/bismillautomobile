import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, LogOut, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { BrandLogo } from '@/components/landing/brand-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';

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

            <div className="bg-background text-foreground grid min-h-screen w-full grid-cols-1 font-sans lg:grid-cols-12">
                {/* Left Editorial Visual Panel (Desktop) */}
                <div className="bg-muted relative hidden flex-col justify-between overflow-hidden p-10 lg:col-span-6 lg:flex">
                    <img
                        src="/images/hero-showroom-workshop.webp"
                        alt="Bismillah Automobile & Servicing Center"
                        className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                    <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                            background:
                                'linear-gradient(180deg, color-mix(in oklch, var(--foreground) 72%, transparent) 0%, color-mix(in oklch, var(--foreground) 45%, transparent) 48%, color-mix(in oklch, var(--foreground) 88%, transparent) 100%)',
                        }}
                    />

                    <div className="relative z-10 flex items-center justify-between">
                        <Link href="/" className="bg-background/95 inline-block rounded-2xl px-4 py-2.5 shadow-md backdrop-blur-md">
                            <BrandLogo />
                        </Link>
                        <Badge className="bg-primary text-primary-foreground px-3.5 py-1 font-semibold shadow-sm">
                            Porabari Bazar, Gazipur
                        </Badge>
                    </div>

                    <div className="text-primary-foreground relative z-10 max-w-lg space-y-4">
                        <div className="text-primary-foreground/90 flex items-center gap-2 text-xs font-semibold tracking-widest uppercase">
                            <ShieldCheck className="text-primary h-4 w-4" />
                            <span>6-Digit OTP Verification</span>
                        </div>
                        <h2 className="text-4xl leading-tight font-extrabold tracking-tight">
                            Verify your email to unlock your account.
                        </h2>
                        <p className="text-primary-foreground/85 text-sm leading-relaxed">
                            We sent a 6-digit one-time verification code to your email address. Enter it below to confirm your identity.
                        </p>
                    </div>
                </div>

                {/* Right OTP Verification Panel */}
                <div className="bg-background flex flex-col items-center justify-start px-4 pt-6 pb-10 sm:px-8 sm:pt-8 lg:col-span-6 lg:justify-center lg:p-12">
                    <div className="w-full max-w-lg space-y-6 lg:max-w-md">
                        <div className="flex items-center justify-between">
                            <Link
                                href="/"
                                className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Back to Home</span>
                            </Link>
                            <div className="lg:hidden">
                                <BrandLogo />
                            </div>
                        </div>

                        <Card className="border-border bg-card shadow-lg">
                            <CardHeader className="space-y-2 pb-4 text-center">
                                <div className="bg-primary/10 text-primary mx-auto flex h-12 w-12 items-center justify-center rounded-2xl">
                                    <MailCheck className="h-6 w-6" />
                                </div>
                                <CardTitle className="text-foreground text-2xl font-extrabold tracking-tight">
                                    Enter Verification Code
                                </CardTitle>
                                <CardDescription className="text-muted-foreground text-sm">
                                    We sent a 6-digit OTP to{' '}
                                    <span className="text-foreground font-semibold">{email || 'your email'}</span>
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-5">
                                {status === 'verification-link-sent' && (
                                    <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center text-xs font-medium text-emerald-700 dark:text-emerald-400">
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

                                        {form.errors.otp && (
                                            <p className="text-destructive text-center text-xs font-medium">{form.errors.otp}</p>
                                        )}
                                    </div>

                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={form.processing || form.data.otp.length < 6}
                                        className="bg-primary hover:bg-primary/90 text-primary-foreground h-11 w-full cursor-pointer rounded-full text-sm font-semibold shadow-sm"
                                    >
                                        {form.processing ? (
                                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <ArrowRight className="mr-2 h-4 w-4" />
                                        )}
                                        <span>{form.processing ? 'Verifying...' : 'Verify Email'}</span>
                                    </Button>
                                </form>

                                <div className="flex flex-col items-center gap-3 pt-1 text-center">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        disabled={cooldown > 0 || resending}
                                        onClick={handleResend}
                                        className="text-muted-foreground hover:text-foreground h-9 cursor-pointer gap-1.5 rounded-full text-xs font-semibold"
                                    >
                                        <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                                        <span>
                                            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend 6-digit code'}
                                        </span>
                                    </Button>

                                    <Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        className="text-muted-foreground hover:text-destructive inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium transition-colors"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                        <span>Log out</span>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
