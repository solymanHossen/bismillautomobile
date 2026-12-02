import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, LoaderCircle, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/landing/brand-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

const forgotPasswordSchema = z.object({
    email: z.string().trim().min(1, 'Email address is required').email('Enter a valid email address')
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword({ status }: { status?: string }) {
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<ForgotPasswordValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: ''
        }
    });

    const onSubmit = (values: ForgotPasswordValues) => {
        setSubmitting(true);
        router.post(route('password.email'), values, {
            onError: (errors) => {
                if (errors.email) {
                    form.setError('email', { type: 'server', message: String(errors.email) });
                }
            },
            onFinish: () => setSubmitting(false)
        });
    };

    return (
        <>
            <Head title="Forgot Password — Bismillah Automobile & Servicing Center" />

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
                            <span>Secure Account Recovery</span>
                        </div>
                        <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
                            Reset your password in seconds.
                        </h2>
                        <p className="text-sm text-primary-foreground/85 leading-relaxed">
                            Enter the email address associated with your Bismillah Automobile account and we will send you a secure password reset link.
                        </p>
                    </div>
                </div>

                {/* Right Forgot Password Form Panel */}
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
                                    Forgot your password?
                                </CardTitle>
                                <CardDescription className="text-sm text-muted-foreground">
                                    Enter your email address to receive a password reset link.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-5">
                                {status && (
                                    <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs sm:text-sm font-medium text-primary">
                                        {status}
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
                                                            <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                                            <Input
                                                                type="email"
                                                                placeholder="name@example.com"
                                                                autoComplete="email"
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
                                            <span>{submitting ? 'Sending reset link...' : 'Email password reset link'}</span>
                                        </Button>
                                    </form>
                                </Form>
                            </CardContent>

                            <Separator />

                            <CardFooter className="py-4 flex items-center justify-center text-sm text-muted-foreground">
                                <span>Remembered your password?</span>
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
