import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { type ReactNode } from 'react';
import { Footer } from '@/components/landing/footer';
import { Header } from '@/components/landing/header';
import { openQuickBooking } from '@/components/landing/quick-booking-modal';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem as BreadcrumbItemType, type SharedData } from '@/types';

interface SettingsShellProps {
    breadcrumbs: BreadcrumbItemType[];
    children: ReactNode;
}

export default function SettingsShell({ breadcrumbs, children }: SettingsShellProps) {
    const { auth } = usePage<SharedData>().props;
    const isCustomer = auth?.user?.role === 'customer';

    if (!isCustomer) {
        return <AppLayout breadcrumbs={breadcrumbs}>{children}</AppLayout>;
    }

    const currentTitle = breadcrumbs[breadcrumbs.length - 1]?.title ?? 'Settings';

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
            <Header onSelectBookingMode={(mode, preset) => openQuickBooking(mode, preset)} />

            <main className="flex-1 py-6 sm:py-10">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink asChild>
                                        <Link href="/">Home</Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbLink asChild>
                                        <Link href={route('customer.account')}>My Account &amp; Orders</Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbPage className="font-semibold">{currentTitle}</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>

                        <Link
                            href={route('customer.account')}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Back to My Account
                        </Link>
                    </div>

                    <Card className="rounded-2xl border border-border/70 bg-card shadow-sm">
                        <CardContent className="p-2 sm:p-4">{children}</CardContent>
                    </Card>
                </div>
            </main>

            <Footer />
        </div>
    );
}
