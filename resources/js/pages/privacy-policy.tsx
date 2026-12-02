import { Head, Link, router } from '@inertiajs/react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { Card, CardContent } from '@/components/ui/card';

export default function PrivacyPolicyPage() {
    const handleSelectBookingMode = () => {
        router.visit('/services');
    };

    const sections = [
        {
            title: '1. Information We Collect',
            body: 'When you register an account, sign in with Google, book a workshop service, reserve a Sky Net Rent A Car vehicle, or order spare parts, we collect only the details needed to fulfill your request—such as your name, email address, phone number, vehicle model, delivery address, and payment verification details (e.g. bKash/Nagad sender number and Transaction ID).',
        },
        {
            title: '2. How We Use Your Information',
            body: 'Your information is used strictly to confirm workshop appointments, dispatch rental vehicles, process and deliver spare part orders, send one-time verification codes (OTP) for email verification or password recovery, and keep your order and service history accessible in your account.',
        },
        {
            title: '3. Payment & Verification Security',
            body: 'We support Cash on Delivery (COD) and verified mobile banking payments (bKash / Nagad). We never store your bKash/Nagad PIN or card credentials. Only your payment method, sender number, and Transaction ID (TrxID) are recorded for order verification by our authorized staff.',
        },
        {
            title: '4. Data Protection & Access Control',
            body: 'Account passwords and one-time passcodes (OTPs) are cryptographically hashed and expire automatically. Access to customer bookings, orders, and audit records is restricted to authorized Bismillah Automobile staff and administrators.',
        },
        {
            title: '5. Data Retention & Your Rights',
            body: 'You may view your bookings, rentals, and orders at any time from your account dashboard, and you can request profile updates or account deletion from your account settings or by contacting our desk directly.',
        },
        {
            title: '6. Contact Regarding Privacy',
            body: 'If you have any questions about this Privacy Policy or how your data is handled, please contact Bismillah Automobile & Servicing Center at Porabari Bazar, Gazipur, call 01723-955460, or email noreply@bismillahautomobile.com.',
        },
    ];

    return (
        <>
            <Head>
                <title>Privacy Policy — Bismillah Automobile &amp; Servicing Center</title>
                <meta
                    name="description"
                    content="Privacy Policy for Bismillah Automobile & Servicing Center and Sky Net Rent A Car."
                />
            </Head>

            <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-screen font-sans">
                <Header onSelectBookingMode={handleSelectBookingMode} />

                <main>
                    <section className="relative overflow-hidden py-16 sm:py-24">
                        <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background:
                                    'linear-gradient(135deg, color-mix(in oklch, var(--primary) 4.5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 3.5%, var(--background)) 100%)',
                            }}
                        />

                        <div className="relative z-10 mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
                            <div className="space-y-3 text-left">
                                <span className="text-primary inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] uppercase">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    Legal &amp; Privacy
                                </span>
                                <h1 className="text-foreground text-3xl font-black tracking-tight sm:text-4xl">
                                    Privacy Policy
                                </h1>
                                <p className="text-muted-foreground text-sm">
                                    Effective for Bismillah Automobile &amp; Servicing Center and Sky Net Rent A Car · Last updated December 2026
                                </p>
                            </div>

                            <Card className="bg-card/95 rounded-3xl border-0 p-6 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)] sm:p-10">
                                <CardContent className="space-y-7 p-0">
                                    {sections.map((sec, idx) => (
                                        <div key={idx} className="space-y-2">
                                            <h2 className="text-foreground text-base font-extrabold tracking-tight sm:text-lg">
                                                {sec.title}
                                            </h2>
                                            <p className="text-muted-foreground text-sm leading-relaxed">{sec.body}</p>
                                        </div>
                                    ))}

                                    <div className="bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-xs">
                                        <span className="text-muted-foreground inline-flex items-center gap-2 font-medium">
                                            <Lock className="text-primary h-4 w-4 shrink-0" />
                                            Your personal data is never sold or shared with third-party marketers.
                                        </span>
                                        <Link href="/contact" className="text-primary font-bold hover:underline">
                                            Contact Support →
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        </>
    );
}
