import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle, Lock, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { BrandLogo } from '@/components/landing/brand-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';

const resetPasswordSchema = z
    .object({
        email: z.string().trim().min(1, 'Email address is required').email('Enter a valid email address'),
        otp: z.string().trim().length(6, 'Enter the 6-digit code sent to your email'),
        password: z.string().min(8, 'Password must be at least 8 characters'),
        password_confirmation: z.string().min(1, 'Please confirm your password'),
    })
    .refine((data) => data.password === data.password_confirmation, {
        message: 'Passwords do not match',
        path: ['password_confirmation'],
    });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

interface ResetPasswordProps {
    token?: string;
    email?: string;
    status?: string;
}

export default function ResetPassword({ email = '', status }: ResetPasswordProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const form = useForm<ResetPasswordValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            email,
            otp: '',
            password: '',
            password_confirmation: '',
        },
    });

    const onSubmit = (values: ResetPasswordValues) => {
        setSubmitting(true);
        router.post(route('password.store'), values, {
            onError: (errors) => {
                Object.entries(errors).forEach(([field, message]) => {
                    if (field === 'email' || field === 'otp' || field === 'password' || field === 'password_confirmation') {
                        form.setError(field, { type: 'server', message: String(message) });
                    }
                });
            },
            onFinish: () => {
                setSubmitting(false);
                form.setValue('password', '');
                form.setValue('password_confirmation', '');
            },
        });
    };

    const handleResendOtp = () => {
        const currentEmail = form.getValues('email').trim();
        if (!currentEmail || cooldown > 0 || resending) return;
        setResending(true);
        router.post(
            route('password.email'),
            { email: currentEmail },
            {
                preserveScroll: true,
                onSuccess: () => setCooldown(60),
                onFinish: () => setResending(false),
            },
        );
    };

    return (
        <>
            <Head title="Reset Password — Bismillah Automobile & Servicing Center" />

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
                            <span>6-Digit OTP Recovery</span>
                        </div>
                        <h2 className="text-4xl leading-tight font-extrabold tracking-tight">
                            Verify your code &amp; set a new password.
                        </h2>
                        <p className="text-primary-foreground/85 text-sm leading-relaxed">
                            Enter the 6-digit code sent to your email and choose a strong new password of at least 8 characters.
                        </p>
                    </div>
                </div>

                {/* Right Reset Password Form Panel */}
                <div className="bg-background flex flex-col items-center justify-start px-4 pt-6 pb-10 sm:px-8 sm:pt-8 lg:col-span-6 lg:justify-center lg:p-12">
                    <div className="w-full max-w-lg space-y-6 lg:max-w-md">
                        <div className="flex items-center justify-between">
                            <Link
                                href="/forgot-password"
                                className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Back</span>
                            </Link>
                            <div className="lg:hidden">
                                <BrandLogo />
                            </div>
                        </div>

                        <Card className="border-border bg-card shadow-lg">
                            <CardHeader className="space-y-1.5 pb-4">
                                <CardTitle className="text-foreground text-2xl font-extrabold tracking-tight">
                                    Reset password
                                </CardTitle>
                                <CardDescription className="text-muted-foreground text-sm">
                                    Enter the 6-digit OTP code from your email and your new password.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-4">
                                {status && (
                                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                                        <span>{status}</span>
                                    </div>
                                )}

                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                        <FormField
                                            control={form.control}
                                            name="email"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm font-semibold">Email Address</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                            <Input
                                                                type="email"
                                                                readOnly={Boolean(email)}
                                                                className={`h-11 pl-10 ${email ? 'bg-muted/50' : ''}`}
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="otp"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between">
                                                        <FormLabel className="text-sm font-semibold">6-Digit Reset Code</FormLabel>
                                                        <button
                                                            type="button"
                                                            disabled={cooldown > 0 || resending}
                                                            onClick={handleResendOtp}
                                                            className="text-primary hover:underline inline-flex cursor-pointer items-center gap-1 text-xs font-semibold disabled:opacity-50"
                                                        >
                                                            <RefreshCw className={`h-3 w-3 ${resending ? 'animate-spin' : ''}`} />
                                                            <span>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}</span>
                                                        </button>
                                                    </div>
                                                    <FormControl>
                                                        <div className="pt-1">
                                                            <InputOTP
                                                                maxLength={6}
                                                                value={field.value}
                                                                onChange={field.onChange}
                                                                disabled={submitting}
                                                                autoFocus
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
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="password"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm font-semibold">New Password</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                            <Input
                                                                type={showPassword ? 'text' : 'password'}
                                                                placeholder="At least 8 characters"
                                                                autoComplete="new-password"
                                                                className="h-11 pr-10 pl-10"
                                                                {...field}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowPassword((prev) => !prev)}
                                                                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
                                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                            >
                                                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                            </button>
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="password_confirmation"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm font-semibold">Confirm Password</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                            <Input
                                                                type={showPassword ? 'text' : 'password'}
                                                                placeholder="Re-enter your password"
                                                                autoComplete="new-password"
                                                                className="h-11 pl-10"
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <Button
                                            type="submit"
                                            size="lg"
                                            disabled={submitting}
                                            className="bg-primary hover:bg-primary/90 text-primary-foreground mt-2 h-11 w-full cursor-pointer rounded-full text-sm font-semibold shadow-sm"
                                        >
                                            {submitting ? (
                                                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                            ) : (
                                                <ArrowRight className="mr-2 h-4 w-4" />
                                            )}
                                            <span>{submitting ? 'Resetting password...' : 'Reset Password'}</span>
                                        </Button>
                                    </form>
                                </Form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
