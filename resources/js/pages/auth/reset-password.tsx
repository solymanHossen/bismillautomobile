import { AuthPageShell } from '@/components/auth/auth-page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';
import { Separator } from '@/components/ui/separator';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle, Lock, Mail, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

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
            <AuthPageShell>
                <Card className="bg-card rounded-3xl border-0 shadow-[0_6px_28px_-12px_rgba(15,23,42,0.16)]">
                    <CardHeader className="space-y-1.5 pb-4">
                        <h1 className="text-foreground text-[1.75rem] leading-tight font-extrabold tracking-tight">Reset password</h1>
                        <CardDescription className="text-muted-foreground text-base leading-7">
                            Enter the 6-digit code sent to your email and choose a new password.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">
                        {status && (
                            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 sm:text-sm dark:text-emerald-400">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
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
                                            <FormLabel htmlFor={`auth-${field.name}`} className="text-sm font-semibold">
                                                Email Address
                                            </FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                    <Input
                                                        id={`auth-${field.name}`}
                                                        aria-invalid={Boolean(form.formState.errors[field.name])}
                                                        aria-describedby={form.formState.errors[field.name] ? `auth-${field.name}-error` : undefined}
                                                        type="email"
                                                        readOnly={Boolean(email)}
                                                        placeholder="name@example.com"
                                                        autoComplete="email"
                                                        className={`h-12 rounded-xl pl-10 text-base ${email ? 'bg-muted/50' : ''}`}
                                                        {...field}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage id={`auth-${field.name}-error`} />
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
                                                    className="text-primary inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-semibold hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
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
                                            <FormLabel htmlFor={`auth-${field.name}`} className="text-sm font-semibold">
                                                New Password
                                            </FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                    <Input
                                                        id={`auth-${field.name}`}
                                                        aria-invalid={Boolean(form.formState.errors[field.name])}
                                                        aria-describedby={form.formState.errors[field.name] ? `auth-${field.name}-error` : undefined}
                                                        type={showPassword ? 'text' : 'password'}
                                                        placeholder="At least 8 characters"
                                                        autoComplete="new-password"
                                                        className="h-12 rounded-xl pr-12 pl-10 text-base"
                                                        {...field}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword((prev) => !prev)}
                                                        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg outline-none focus-visible:ring-2"
                                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                    >
                                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                    </button>
                                                </div>
                                            </FormControl>
                                            <FormMessage id={`auth-${field.name}-error`} />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="password_confirmation"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel htmlFor={`auth-${field.name}`} className="text-sm font-semibold">
                                                Confirm Password
                                            </FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                    <Input
                                                        id={`auth-${field.name}`}
                                                        aria-invalid={Boolean(form.formState.errors[field.name])}
                                                        aria-describedby={form.formState.errors[field.name] ? `auth-${field.name}-error` : undefined}
                                                        type={showPassword ? 'text' : 'password'}
                                                        placeholder="Re-enter your password"
                                                        autoComplete="new-password"
                                                        className="h-12 rounded-xl pl-10 text-base"
                                                        {...field}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage id={`auth-${field.name}-error`} />
                                        </FormItem>
                                    )}
                                />

                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={submitting}
                                    className="bg-primary hover:bg-primary/90 text-primary-foreground mt-2 h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-none"
                                >
                                    {submitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />}
                                    <span>{submitting ? 'Resetting password...' : 'Reset Password'}</span>
                                </Button>
                            </form>
                        </Form>
                    </CardContent>

                    <Separator />

                    <CardFooter className="text-muted-foreground flex flex-wrap items-center justify-center gap-y-1 py-4 text-sm">
                        <span>Wrong email address?</span>
                        <Link
                            href={route('password.request')}
                            className="text-primary ml-1.5 inline-flex min-h-11 items-center rounded-md font-semibold hover:underline"
                        >
                            Request a new code
                        </Link>
                    </CardFooter>
                </Card>
            </AuthPageShell>
        </>
    );
}
