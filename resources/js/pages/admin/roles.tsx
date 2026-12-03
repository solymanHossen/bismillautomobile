import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData, type UserRole } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import { Lock, Pencil, Plus, Search, Shield, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

interface ManagedUser {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    role: UserRole;
    created_at: string;
}

interface RoleSummary {
    value: UserRole;
    label: string;
    description: string;
    userCount: number;
}

interface PermissionItem {
    key: string;
    label: string;
    description: string;
    group: string;
}

interface AdminRolesProps {
    users: ManagedUser[];
    roles: RoleSummary[];
    permissionsCatalog: PermissionItem[];
    permissionMatrix: Record<UserRole, Record<string, boolean>>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Role Management', href: '/admin/roles' },
];

const userFormSchema = z.object({
    name: z.string().min(2, 'Full name is required').max(255),
    email: z.string().email('Valid email address is required'),
    phone: z.string().max(30).optional(),
    role: z.enum(['super-admin', 'staff', 'customer']),
    password: z.string().optional(),
});

type UserFormValues = z.infer<typeof userFormSchema>;

function roleBadgeVariant(role: UserRole): 'soft' | 'secondary' | 'outline' {
    if (role === 'super-admin') return 'soft';
    if (role === 'staff') return 'secondary';
    return 'outline';
}

function roleLabel(role: UserRole): string {
    if (role === 'super-admin') return 'Super Admin';
    if (role === 'staff') return 'Staff';
    return 'Customer';
}

export default function AdminRoles({ users, roles, permissionsCatalog, permissionMatrix }: AdminRolesProps) {
    const { auth, errors: pageErrors } = usePage<SharedData & { errors?: Record<string, string> }>().props;

    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
    const [userDialogOpen, setUserDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<UserFormValues>({
        resolver: zodResolver(userFormSchema),
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            role: 'customer',
            password: '',
        },
    });

    const filteredUsers = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return users.filter((u) => {
            const matchesRole = roleFilter === 'all' || u.role === roleFilter;
            const matchesSearch =
                !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.phone ?? '').toLowerCase().includes(q);
            return matchesRole && matchesSearch;
        });
    }, [users, searchQuery, roleFilter]);

    const openCreateUser = () => {
        setEditingUser(null);
        form.reset({
            name: '',
            email: '',
            phone: '',
            role: 'staff',
            password: '',
        });
        setUserDialogOpen(true);
    };

    const openEditUser = (user: ManagedUser) => {
        setEditingUser(user);
        form.reset({
            name: user.name,
            email: user.email,
            phone: user.phone ?? '',
            role: user.role,
            password: '',
        });
        setUserDialogOpen(true);
    };

    const onSubmitUser = (values: UserFormValues) => {
        if (!editingUser && (!values.password || values.password.length < 8)) {
            form.setError('password', { message: 'Password must be at least 8 characters for new accounts.' });
            return;
        }
        if (editingUser && values.password && values.password.length > 0 && values.password.length < 8) {
            form.setError('password', { message: 'New password must be at least 8 characters.' });
            return;
        }

        setSubmitting(true);
        const payload = {
            name: values.name,
            email: values.email,
            phone: values.phone || null,
            role: values.role,
            ...(values.password ? { password: values.password } : {}),
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => setUserDialogOpen(false),
            onError: (errors: Record<string, string>) => {
                Object.entries(errors).forEach(([key, msg]) => {
                    if (key in values) {
                        form.setError(key as keyof UserFormValues, { message: String(msg) });
                    }
                });
            },
            onFinish: () => setSubmitting(false),
        };

        if (editingUser) {
            router.put(`/admin/roles/users/${editingUser.id}`, payload, options);
        } else {
            router.post('/admin/roles/users', payload, options);
        }
    };

    const handleQuickRoleChange = (user: ManagedUser, nextRole: UserRole) => {
        if (user.role === nextRole) return;
        router.put(
            `/admin/roles/users/${user.id}`,
            {
                name: user.name,
                email: user.email,
                phone: user.phone ?? null,
                role: nextRole,
            },
            { preserveScroll: true },
        );
    };

    const handleTogglePermission = (role: UserRole, permission: string, granted: boolean) => {
        if (role === 'super-admin') return;
        router.patch('/admin/roles/permissions', { role, permission, granted }, { preserveScroll: true });
    };

    const handleDeleteUser = () => {
        if (!deleteTarget) return;
        router.delete(`/admin/roles/users/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const roleCountsMap = useMemo(() => {
        const counts: Record<string, number> = { all: users.length };
        roles.forEach((r) => {
            counts[r.value] = r.userCount;
        });
        return counts;
    }, [roles, users.length]);

    const errorBanner = pageErrors?.role || pageErrors?.user || pageErrors?.permission;

    useEffect(() => {
        if (errorBanner) {
            toast.error(errorBanner);
        }
    }, [errorBanner]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Role Management — Super Admin" />

            <DashboardPage>
                {/* User Accounts & Role Assignment */}
                <DashboardPageHeader>
                    <div className="min-w-0 space-y-1 sm:flex-1">
                        <DashboardPageTitle>User Accounts &amp; Role Assignment</DashboardPageTitle>
                        <DashboardPageDescription>
                            Create accounts, assign roles, and manage access cleanly across your organization.
                        </DashboardPageDescription>
                    </div>
                    <Button size="comfortable" onClick={openCreateUser} className="gap-2 self-start sm:self-auto">
                        <Plus className="h-4 w-4" />
                        <span>Add Account</span>
                    </Button>
                </DashboardPageHeader>
                <Card variant="panel" className="bg-card">
                    <CardContent className="space-y-5 px-6 pb-6 sm:px-7 sm:pb-7">
                        {/* Search & Filter Bar */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-sm">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    density="comfortable"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search name, email or phone..."
                                    className="pl-10"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                {(['all', 'super-admin', 'staff', 'customer'] as const).map((filter) => (
                                    <Button
                                        key={filter}
                                        size="comfortable"
                                        variant={roleFilter === filter ? 'default' : 'outline'}
                                        onClick={() => setRoleFilter(filter)}
                                    >
                                        {filter === 'all' ? 'All Roles' : roleLabel(filter)} ({roleCountsMap[filter] ?? 0})
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* Users List */}
                        {filteredUsers.length === 0 ? (
                            <p className="text-muted-foreground py-10 text-center text-base">No matching user accounts found.</p>
                        ) : (
                            <div className="space-y-3">
                                {filteredUsers.map((user) => {
                                    const isSelf = auth.user?.id === user.id;
                                    return (
                                        <div
                                            key={user.id}
                                            className="border-border bg-card hover:bg-muted/20 flex flex-col gap-3 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-foreground text-base font-bold">{user.name}</span>
                                                    <Badge
                                                        className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                        variant={roleBadgeVariant(user.role)}
                                                    >
                                                        {roleLabel(user.role)}
                                                    </Badge>
                                                    {isSelf && (
                                                        <Badge
                                                            variant="outline"
                                                            className="max-w-full rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                                        >
                                                            You
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                                                    <span>{user.email}</span>
                                                    {user.phone && (
                                                        <>
                                                            <span>•</span>
                                                            <span>{user.phone}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                                                <Select
                                                    value={user.role}
                                                    disabled={isSelf}
                                                    onValueChange={(val) => handleQuickRoleChange(user, val as UserRole)}
                                                >
                                                    <SelectTrigger density="comfortable" className="w-[150px]">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                        <SelectItem value="super-admin">Super Admin</SelectItem>
                                                        <SelectItem value="staff">Staff</SelectItem>
                                                        <SelectItem value="customer">Customer</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                <Button variant="secondary" size="comfortable" onClick={() => openEditUser(user)} className="gap-1.5">
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Button>

                                                <Button
                                                    aria-label="Delete item"
                                                    variant="destructive"
                                                    size="icon-lg"
                                                    disabled={isSelf}
                                                    onClick={() => setDeleteTarget(user)}
                                                    title={isSelf ? 'Cannot delete your own account' : 'Delete user'}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Role Permissions Matrix */}
                <Card variant="panel" className="bg-card">
                    <CardHeader className="gap-2 space-y-0 p-6">
                        <div className="flex items-center gap-2.5">
                            <Shield className="text-primary h-5 w-5" />
                            <CardTitle className="text-lg leading-normal font-bold tracking-tight">Role Permissions Matrix</CardTitle>
                        </div>
                        <CardDescription className="text-sm leading-7">
                            Configure capability boundaries for Staff and Customer roles. Super Admin retains full system access.
                        </CardDescription>
                    </CardHeader>
                    <Separator />
                    <CardContent className="p-6 sm:p-7">
                        <div className="overflow-x-auto">
                            <Table className="w-full text-left text-sm">
                                <TableHeader>
                                    <TableRow className="border-border text-muted-foreground border-b text-sm tracking-wider uppercase">
                                        <TableHead className="py-3.5 pr-4 font-semibold">Permission</TableHead>
                                        <TableHead className="px-4 py-3.5 text-center font-semibold">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Lock className="text-primary h-3.5 w-3.5" />
                                                Super Admin
                                            </span>
                                        </TableHead>
                                        <TableHead className="px-4 py-3.5 text-center font-semibold">Staff</TableHead>
                                        <TableHead className="px-4 py-3.5 text-center font-semibold">Customer</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="divide-border divide-y">
                                    {permissionsCatalog.map((perm) => (
                                        <TableRow key={perm.key} className="hover:bg-muted/20">
                                            <TableCell className="py-4 pr-4">
                                                <div className="text-foreground text-sm font-semibold">{perm.label}</div>
                                                <div className="text-muted-foreground mt-0.5 text-sm sm:text-sm">{perm.description}</div>
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-center">
                                                <div className="flex justify-center">
                                                    <Checkbox checked={true} disabled aria-label={`${perm.label} for Super Admin`} />
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-center">
                                                <div className="flex justify-center">
                                                    <Checkbox
                                                        checked={Boolean(permissionMatrix['staff']?.[perm.key])}
                                                        onCheckedChange={(checked) => handleTogglePermission('staff', perm.key, Boolean(checked))}
                                                        aria-label={`${perm.label} for Staff`}
                                                    />
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4 py-3 text-center">
                                                <div className="flex justify-center">
                                                    <Checkbox
                                                        checked={Boolean(permissionMatrix['customer']?.[perm.key])}
                                                        onCheckedChange={(checked) => handleTogglePermission('customer', perm.key, Boolean(checked))}
                                                        aria-label={`${perm.label} for Customer`}
                                                    />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* Create / Edit User Dialog */}
            <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">
                            {editingUser ? `Edit ${editingUser.name}` : 'Create New User Account'}
                        </DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            {editingUser
                                ? 'Update profile details, assigned role, or optionally reset the password.'
                                : 'Add a new Super Admin, Staff member, or Customer account.'}
                        </DialogDescription>
                    </DialogHeader>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmitUser)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm leading-6 font-semibold">Full Name</FormLabel>
                                        <FormControl>
                                            <Input density="comfortable" placeholder="e.g. Md. Karim Hossain" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm leading-6 font-semibold">Email Address</FormLabel>
                                        <FormControl>
                                            <Input density="comfortable" type="email" placeholder="user@bismillahauto.com" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm leading-6 font-semibold">Phone Number</FormLabel>
                                            <FormControl>
                                                <Input density="comfortable" placeholder="+880 17..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="role"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-sm leading-6 font-semibold">Role</FormLabel>
                                            <Select value={field.value} onValueChange={field.onChange} disabled={editingUser?.id === auth.user?.id}>
                                                <FormControl>
                                                    <SelectTrigger density="comfortable">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                    <SelectItem value="super-admin">Super Admin</SelectItem>
                                                    <SelectItem value="staff">Staff</SelectItem>
                                                    <SelectItem value="customer">Customer</SelectItem>
                                                </SelectContent>
                                            </Select>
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
                                        <FormLabel className="text-sm leading-6 font-semibold">
                                            {editingUser ? 'New Password (Optional)' : 'Password'}
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                density="comfortable"
                                                type="password"
                                                placeholder={editingUser ? 'Leave blank to keep current password' : 'Minimum 8 characters'}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <DialogFooter className="gap-3 pt-2">
                                <Button size="comfortable" type="button" variant="outline" onClick={() => setUserDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button size="comfortable" type="submit" disabled={submitting}>
                                    {submitting ? 'Saving...' : editingUser ? 'Save Account' : 'Create Account'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-xl">
                    <DialogHeader className="gap-2 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Remove User Account</DialogTitle>
                        <DialogDescription className="text-base leading-7">
                            Are you sure you want to delete <strong>{deleteTarget?.name}</strong> ({deleteTarget?.email})?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3 pt-2">
                        <Button size="comfortable" variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button size="comfortable" variant="destructive" onClick={handleDeleteUser}>
                            Delete Account
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
