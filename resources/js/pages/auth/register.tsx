import { AuthPageShell } from '@/components/auth/auth-page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { readBookingIntent } from '@/lib/booking-draft';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, CalendarCheck2, Eye, EyeOff, LoaderCircle, Lock, Mail, Phone, User } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const registerSchema = z
    .object({
        name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(255),
        email: z.string().trim().min(1, 'Email address is required').email('Enter a valid email address'),
        phone: z.string().trim().max(32, 'Phone number is too long').optional().or(z.literal('')),
        password: z.string().min(8, 'Password must be at least 8 characters'),
        password_confirmation: z.string().min(1, 'Please confirm your password'),
    })
    .refine((data) => data.password === data.password_confirmation, {
        message: 'Passwords do not match',
        path: ['password_confirmation'],
    });

type RegisterFormValues = z.infer<typeof registerSchema>;

interface RegisterProps {
    redirectTo?: string | null;
    bookingIntent?: boolean;
}

export default function Register({ redirectTo = null, bookingIntent = false }: RegisterProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const pendingIntent = useMemo(() => {
        if (!bookingIntent) return null;
        return readBookingIntent();
    }, [bookingIntent]);
    const isProductOrderIntent = pendingIntent?.kind === 'product_order' || pendingIntent?.kind === 'cart_checkout';
    const pendingBookingLabel = pendingIntent?.label || (isProductOrderIntent ? 'your order' : 'your booking');

    const loginHref = useMemo(() => {
        if (!redirectTo && !bookingIntent) return route('login');
        const params = new URLSearchParams();
        if (redirectTo) params.set('redirect', redirectTo);
        if (bookingIntent) params.set('booking', '1');
        return `${route('login')}?${params.toString()}`;
    }, [redirectTo, bookingIntent]);

    const googleHref = useMemo(() => {
        if (!redirectTo) return '/auth/google';
        return `/auth/google?redirect=${encodeURIComponent(redirectTo)}`;
    }, [redirectTo]);

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            password: '',
            password_confirmation: '',
        },
    });

    const onSubmit = (values: RegisterFormValues) => {
        setSubmitting(true);
        router.post(route('register'), values, {
            onError: (errors) => {
                Object.entries(errors).forEach(([field, message]) => {
                    if (field === 'name' || field === 'email' || field === 'phone' || field === 'password' || field === 'password_confirmation') {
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

    return (
        <>
            <Head title="Create Account — Bismillah Automobile & Servicing Center" />
            <AuthPageShell>
                <Card className="bg-card rounded-3xl border-0 shadow-[0_6px_28px_-12px_rgba(15,23,42,0.16)]">
                    <CardHeader className="space-y-1.5 pb-4">
                        <h1 className="text-foreground text-[1.75rem] leading-tight font-extrabold tracking-tight">Create an account</h1>
                        <CardDescription className="text-muted-foreground text-base leading-7">
                            Sign up as a customer to get started with Bismillah Automobile.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">
                        {bookingIntent && (
                            <div className="border-primary/25 bg-primary/[0.06] flex items-start gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm">
                                <CalendarCheck2 className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                                <div className="space-y-0.5">
                                    <p className="text-foreground font-bold">
                                        {isProductOrderIntent ? 'Create your account to finish your order' : 'Create your account to finish booking'}
                                    </p>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Sign up once to {isProductOrderIntent ? 'order' : 'book'}{' '}
                                        <strong className="text-foreground">{pendingBookingLabel}</strong> and track every stage live.
                                        You&apos;ll be returned right back to {isProductOrderIntent ? 'checkout' : 'your booking'}.
                                    </p>
                                </div>
                            </div>
                        )}

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel htmlFor={`auth-${field.name}`} className="text-sm font-semibold">
                                                Full Name
                                            </FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <User className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                    <Input
                                                        id={`auth-${field.name}`}
                                                        aria-invalid={Boolean(form.formState.errors[field.name])}
                                                        aria-describedby={form.formState.errors[field.name] ? `auth-${field.name}-error` : undefined}
                                                        type="text"
                                                        placeholder="Your full name"
                                                        autoComplete="name"
                                                        autoFocus
                                                        className="h-12 rounded-xl pl-10 text-base"
                                                        {...field}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage id={`auth-${field.name}-error`} />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                                                            aria-describedby={
                                                                form.formState.errors[field.name] ? `auth-${field.name}-error` : undefined
                                                            }
                                                            type="email"
                                                            placeholder="you@example.com"
                                                            autoComplete="email"
                                                            className="h-12 rounded-xl pl-10 text-base"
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
                                        name="phone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel htmlFor={`auth-${field.name}`} className="text-sm font-semibold">
                                                    Phone (Optional)
                                                </FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <Phone className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                                        <Input
                                                            id={`auth-${field.name}`}
                                                            aria-invalid={Boolean(form.formState.errors[field.name])}
                                                            aria-describedby={
                                                                form.formState.errors[field.name] ? `auth-${field.name}-error` : undefined
                                                            }
                                                            type="tel"
                                                            placeholder="017XX-XXXXXX"
                                                            autoComplete="tel"
                                                            className="h-12 rounded-xl pl-10 text-base"
                                                            {...field}
                                                        />
                                                    </div>
                                                </FormControl>
                                                <FormMessage id={`auth-${field.name}-error`} />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel htmlFor={`auth-${field.name}`} className="text-sm font-semibold">
                                                Password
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
                                    <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
                                </Button>

                                <div className="relative my-2 flex items-center justify-center">
                                    <Separator />
                                    <span className="bg-card text-muted-foreground absolute px-3 text-[11px] font-semibold tracking-wider uppercase">
                                        Or
                                    </span>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    asChild
                                    className="h-12 w-full cursor-pointer rounded-xl text-sm font-semibold"
                                >
                                    <a href={googleHref} className="flex items-center justify-center gap-2.5">
                                        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                                            <path
                                                fill="#4285F4"
                                                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                                            />
                                            <path
                                                fill="#34A853"
                                                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                                            />
                                            <path
                                                fill="#FBBC05"
                                                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                                            />
                                            <path
                                                fill="#EA4335"
                                                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                                            />
                                        </svg>
                                        <span>Continue with Google</span>
                                    </a>
                                </Button>
                            </form>
                        </Form>
                    </CardContent>

                    <Separator />

                    <CardFooter className="text-muted-foreground flex flex-wrap items-center justify-center gap-y-1 py-4 text-sm">
                        <span>Already have an account?</span>
                        <Link
                            href={loginHref}
                            className="text-primary ml-1.5 inline-flex min-h-11 items-center rounded-md font-semibold hover:underline"
                        >
                            Sign in
                        </Link>
                    </CardFooter>
                </Card>
            </AuthPageShell>
        </>
    );
}
