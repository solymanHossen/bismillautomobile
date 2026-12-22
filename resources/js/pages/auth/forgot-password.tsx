import { AuthPageShell } from '@/components/auth/auth-page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, LoaderCircle, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const forgotPasswordSchema = z.object({
    email: z.string().trim().min(1, 'Email address is required').email('Enter a valid email address'),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword({ status }: { status?: string }) {
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<ForgotPasswordValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: '',
        },
    });

    const onSubmit = (values: ForgotPasswordValues) => {
        setSubmitting(true);
        router.post(route('password.email'), values, {
            onError: (errors) => {
                if (errors.email) {
                    form.setError('email', { type: 'server', message: String(errors.email) });
                }
            },
            onFinish: () => setSubmitting(false),
        });
    };

    return (
        <>
            <Head title="Forgot Password — Bismillah Automobile & Servicing Center" />
            <AuthPageShell>
                <Card className="bg-card rounded-3xl border-0 shadow-[0_6px_28px_-12px_rgba(15,23,42,0.16)]">
                    <CardHeader className="space-y-1.5 pb-4">
                        <h1 className="text-foreground text-[1.75rem] leading-tight font-extrabold tracking-tight">Forgot your password?</h1>
                        <CardDescription className="text-muted-foreground text-base leading-7">
                            Enter your email address to receive a 6-digit password reset code.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">
                        {status && (
                            <div className="border-primary/30 bg-primary/10 text-primary rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm">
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
                                                        placeholder="name@example.com"
                                                        autoComplete="email"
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

                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={submitting}
                                    className="bg-primary hover:bg-primary/90 text-primary-foreground mt-2 h-12 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-none"
                                >
                                    {submitting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRight className="mr-2 h-4 w-4" />}
                                    <span>{submitting ? 'Sending reset code...' : 'Send 6-Digit Reset Code'}</span>
                                </Button>
                            </form>
                        </Form>
                    </CardContent>

                    <Separator />

                    <CardFooter className="text-muted-foreground flex flex-wrap items-center justify-center gap-y-1 py-4 text-sm">
                        <span>Remembered your password?</span>
                        <Link
                            href={route('login')}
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
