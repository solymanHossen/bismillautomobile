import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { KeyRound, Palette, Settings, User } from 'lucide-react';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        url: '/settings/profile',
        icon: User,
    },
    {
        title: 'Password',
        url: '/settings/password',
        icon: KeyRound,
    },
    {
        title: 'Appearance',
        url: '/settings/appearance',
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

    return (
        <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
            <Card className="border-border bg-card shadow-xs">
                <CardHeader className="p-6">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
                            <Settings className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                Account Settings
                            </CardTitle>
                            <CardDescription className="text-sm">
                                Manage your profile information, password security, and theme preferences.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <Separator />
                <CardContent className="p-6">
                    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
                        <aside className="w-full lg:w-56 shrink-0">
                            <nav className="flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
                                {sidebarNavItems.map((item) => {
                                    const Icon = item.icon;
                                    const active = currentPath === item.url;
                                    return (
                                        <Link
                                            key={item.url}
                                            href={item.url}
                                            prefetch
                                            className={cn(
                                                'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap',
                                                active
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                            )}
                                        >
                                            {Icon && <Icon className="h-4 w-4 shrink-0" />}
                                            <span>{item.title}</span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </aside>

                        <div className="min-w-0 flex-1 space-y-6">{children}</div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
