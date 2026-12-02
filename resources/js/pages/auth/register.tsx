import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { BrandLogo } from '@/components/landing/brand-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

const registerSchema = z
    .object({
        name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(255),
        email: z.string().trim().min(1, 'Email address is required').email('Enter a valid email address'),
        phone: z
            .string()
            .trim()
            .max(32, 'Phone number is too long')
            .optional()
            .or(z.literal('')),
        password: z.string().min(8, 'Password must be at least 8 characters'),
        password_confirmation: z.string().min(1, 'Please confirm your password')
    })
    .refine((data) => data.password === data.password_confirmation, {
        message: 'Passwords do not match',
        path: ['password_confirmation']
    });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            password: '',
            password_confirmation: ''
        }
    });

    const onSubmit = (values: RegisterFormValues) => {
        setSubmitting(true);
        router.post(route('register'), values, {
            onError: (errors) => {
                Object.entries(errors).forEach(([field, message]) => {
                    if (
                        field === 'name' ||
                        field === 'email' ||
                        field === 'phone' ||
                        field === 'password' ||
                        field === 'password_confirmation'
                    ) {
                        form.setError(field, { type: 'server', message: String(message) });
                    }
                });
            },
            onFinish: () => {
                setSubmitting(false);
                form.setValue('password', '');
                form.setValue('password_confirmation', '');
            }
        });
    };

    return (
        <>
            <Head title="Create Account — Bismillah Automobile & Servicing Center" />

            <div className="min-h-screen w-full bg-background text-foreground font-sans grid grid-cols-1 lg:grid-cols-12">
                {/* Left Editorial Visual Panel (Desktop) */}
                <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-muted flex-col justify-between p-10">
                    <img
                        src="/images/hero-showroom-workshop.webp"
                        alt="Bismillah Automobile & Servicing Center"
                        className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background:
                                'linear-gradient(180deg, color-mix(in oklch, var(--foreground) 72%, transparent) 0%, color-mix(in oklch, var(--foreground) 45%, transparent) 48%, color-mix(in oklch, var(--foreground) 88%, transparent) 100%)'
                        }}
                    />

                    <div className="relative z-10 flex items-center justify-between">
                        <Link href="/" className="inline-block bg-background/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-md">
                            <BrandLogo />
                        </Link>
                        <Badge className="bg-primary text-primary-foreground font-semibold px-3.5 py-1 shadow-sm">
                            Porabari Bazar, Gazipur
                        </Badge>
                    </div>

                    <div className="relative z-10 max-w-lg space-y-4 text-primary-foreground">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary-foreground/90">
                            <ShieldCheck className="w-4 h-4 text-primary" />
                            <span>Customer Account Registration</span>
                        </div>
                        <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
                            Track your service &amp; rental bookings easily.
                        </h2>
                        <p className="text-sm text-primary-foreground/85 leading-relaxed">
                            Create your customer account in seconds to book denting, oven-bake painting, engine diagnostics, or reserve a chauffeur-driven vehicle.
                        </p>
                    </div>
                </div>

                {/* Right Sign Up Form Panel */}
                <div className="lg:col-span-6 flex flex-col justify-start lg:justify-center items-center px-4 pt-6 pb-10 sm:px-8 sm:pt-8 lg:p-12 bg-background">
                    <div className="w-full max-w-lg lg:max-w-md space-y-6">
                        <div className="flex items-center justify-between">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                <span>Back to Home</span>
                            </Link>
                            <div className="lg:hidden">
                                <BrandLogo />
                            </div>
                        </div>

                        <Card className="border-border bg-card shadow-lg">
                            <CardHeader className="space-y-1.5 pb-4">
                                <CardTitle className="text-2xl font-extrabold tracking-tight text-foreground">
                                    Create an account
                                </CardTitle>
                                <CardDescription className="text-sm text-muted-foreground">
                                    Sign up as a customer to get started with Bismillah Automobile.
                                </CardDescription>
                            </CardHeader>

                            <CardContent>
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                        <FormField
                                            control={form.control}
                                            name="name"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm font-semibold">Full Name</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <User className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                            <Input
                                                                type="text"
                                                                placeholder="Your full name"
                                                                autoComplete="name"
                                                                autoFocus
                                                                className="pl-10 h-11"
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="email"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm font-semibold">Email Address</FormLabel>
                                                        <FormControl>
                                                            <div className="relative">
                                                                <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                                <Input
                                                                    type="email"
                                                                    placeholder="you@example.com"
                                                                    autoComplete="email"
                                                                    className="pl-10 h-11"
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
                                                name="phone"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm font-semibold">Phone (Optional)</FormLabel>
                                                        <FormControl>
                                                            <div className="relative">
                                                                <Phone className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                                <Input
                                                                    type="tel"
                                                                    placeholder="017XX-XXXXXX"
                                                                    autoComplete="tel"
                                                                    className="pl-10 h-11"
                                                                    {...field}
                                                                />
                                                            </div>
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>

                                        <FormField
                                            control={form.control}
                                            name="password"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-sm font-semibold">Password</FormLabel>
                                                    <FormControl>
                                                        <div className="relative">
                                                            <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                            <Input
                                                                type={showPassword ? 'text' : 'password'}
                                                                placeholder="At least 8 characters"
                                                                autoComplete="new-password"
                                                                className="pl-10 pr-10 h-11"
                                                                {...field}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowPassword((prev) => !prev)}
                                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                            >
                                                                {showPassword ? (
                                                                    <EyeOff className="w-4 h-4" />
                                                                ) : (
                                                                    <Eye className="w-4 h-4" />
                                                                )}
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
                                                            <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                            <Input
                                                                type={showPassword ? 'text' : 'password'}
                                                                placeholder="Re-enter your password"
                                                                autoComplete="new-password"
                                                                className="pl-10 h-11"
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
                                            className="w-full h-11 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm shadow-sm cursor-pointer mt-2"
                                        >
                                            {submitting ? (
                                                <LoaderCircle className="w-4 h-4 animate-spin mr-2" />
                                            ) : (
                                                <ArrowRight className="w-4 h-4 mr-2" />
                                            )}
                                            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
                                        </Button>

                                        <div className="relative my-2 flex items-center justify-center">
                                            <Separator />
                                            <span className="bg-card text-muted-foreground absolute px-3 text-[11px] font-semibold uppercase tracking-wider">
                                                Or
                                            </span>
                                        </div>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="lg"
                                            asChild
                                            className="w-full h-11 rounded-full font-semibold text-sm cursor-pointer"
                                        >
                                            <a href="/auth/google" className="flex items-center justify-center gap-2.5">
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

                            <CardFooter className="py-4 flex items-center justify-center text-sm text-muted-foreground">
                                <span>Already have an account?</span>
                                <Link href={route('login')} className="ml-1.5 font-semibold text-primary hover:underline">
                                    Sign in
                                </Link>
                            </CardFooter>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}
