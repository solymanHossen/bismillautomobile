import AppearanceTabs from '@/components/appearance-tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import SettingsLayout from '@/layouts/settings/layout';
import SettingsShell from '@/layouts/settings/settings-shell';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Palette } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Appearance settings',
        href: '/settings/appearance',
    },
];

export default function Appearance() {
    return (
        <SettingsShell breadcrumbs={breadcrumbs}>
            <Head title="Appearance settings" />

            <SettingsLayout>
                <Card variant="panel" className="bg-card">
                    <CardHeader className="gap-2 space-y-0 p-6">
                        <div className="flex items-center gap-2">
                            <Palette className="text-primary h-4 w-4" />
                            <CardTitle className="text-lg leading-normal font-bold tracking-tight">Appearance Settings</CardTitle>
                        </div>
                        <CardDescription className="text-sm leading-7">Customize your light, dark, or system theme preference.</CardDescription>
                    </CardHeader>
                    <Separator />
                    <CardContent className="p-6">
                        <AppearanceTabs />
                    </CardContent>
                </Card>
            </SettingsLayout>
        </SettingsShell>
    );
}
