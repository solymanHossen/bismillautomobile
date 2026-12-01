import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData, type UserRole } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Lock,
    Pencil,
    Plus,
    Search,
    Shield,
    ShieldCheck,
    Trash2,
    UserCheck,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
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

function roleBadgeVariant(role: UserRole): 'default' | 'secondary' | 'outline' {
    if (role === 'super-admin') return 'default';
    if (role === 'staff') return 'secondary';
    return 'outline';
}

function roleLabel(role: UserRole): string {
    if (role === 'super-admin') return 'Super Admin';
    if (role === 'staff') return 'Staff';
    return 'Customer';
}

export default function AdminRoles({ users, roles, permissionsCatalog, permissionMatrix }: AdminRolesProps) {
    const { auth, flash, errors: pageErrors } = usePage<
        SharedData & { flash?: { success?: string; error?: string }; errors?: Record<string, string> }
    >().props;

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
                !q ||
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                (u.phone ?? '').toLowerCase().includes(q);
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
            { preserveScroll: true }
        );
    };

    const handleTogglePermission = (role: UserRole, permission: string, granted: boolean) => {
        if (role === 'super-admin') return;
        router.patch(
            '/admin/roles/permissions',
            { role, permission, granted },
            { preserveScroll: true }
        );
    };

    const handleDeleteUser = () => {
        if (!deleteTarget) return;
        router.delete(`/admin/roles/users/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const errorBanner = pageErrors?.role || pageErrors?.user || pageErrors?.permission;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Role Management — Super Admin" />

            <div className="flex flex-1 flex-col gap-5 p-4 md:p-6">
                {flash?.success && (
                    <Alert className="border-primary/30 bg-primary/5">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <AlertDescription className="text-foreground font-medium">{flash.success}</AlertDescription>
                    </Alert>
                )}

                {errorBanner && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{errorBanner}</AlertDescription>
                    </Alert>
                )}

                {/* Role Summary Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    {roles.map((role) => (
                        <Card key={role.value}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <div className="flex items-center gap-2">
                                    {role.value === 'super-admin' ? (
                                        <ShieldCheck className="h-4 w-4 text-primary" />
                                    ) : role.value === 'staff' ? (
                                        <UserCheck className="h-4 w-4 text-primary" />
                                    ) : (
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                    )}
                                    <CardTitle className="text-base font-bold">{role.label}</CardTitle>
                                </div>
                                <Badge variant={roleBadgeVariant(role.value)}>{role.userCount} users</Badge>
                            </CardHeader>
                            <CardContent>
                                <p className="text-xs leading-relaxed text-muted-foreground">{role.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* User Accounts & Role Assignment */}
                <Card>
                    <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="text-lg font-bold">User Accounts &amp; Role Assignment</CardTitle>
                            <CardDescription>
                                Create accounts, assign roles (`Super Admin`, `Staff`, `Customer`), and manage access safely.
                            </CardDescription>
                        </div>
                        <Button onClick={openCreateUser} className="gap-2 self-start sm:self-auto">
                            <Plus className="h-4 w-4" />
                            <span>Add Account</span>
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Search & Filter Bar */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative w-full sm:max-w-xs">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search name, email or phone..."
                                    className="pl-9"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(['all', 'super-admin', 'staff', 'customer'] as const).map((filter) => (
                                    <Button
                                        key={filter}
                                        size="sm"
                                        variant={roleFilter === filter ? 'default' : 'outline'}
                                        onClick={() => setRoleFilter(filter)}
                                    >
                                        {filter === 'all' ? 'All Roles' : roleLabel(filter)}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* Users List */}
                        {filteredUsers.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">No matching user accounts found.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {filteredUsers.map((user) => {
                                    const isSelf = auth.user?.id === user.id;
                                    return (
                                        <div
                                            key={user.id}
                                            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="min-w-0 space-y-0.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-semibold text-foreground">{user.name}</span>
                                                    <Badge variant={roleBadgeVariant(user.role)}>{roleLabel(user.role)}</Badge>
                                                    {isSelf && (
                                                        <Badge variant="outline" className="text-[11px]">
                                                            You
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                    <span>{user.email}</span>
                                                    {user.phone && (
                                                        <>
                                                            <span>•</span>
                                                            <span>{user.phone}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                                <Select
                                                    value={user.role}
                                                    disabled={isSelf}
                                                    onValueChange={(val) => handleQuickRoleChange(user, val as UserRole)}
                                                >
                                                    <SelectTrigger className="w-[145px]">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="super-admin">Super Admin</SelectItem>
                                                        <SelectItem value="staff">Staff</SelectItem>
                                                        <SelectItem value="customer">Customer</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                <Button variant="secondary" size="sm" onClick={() => openEditUser(user)} className="gap-1.5">
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit</span>
                                                </Button>

                                                <Button
                                                    variant="destructive"
                                                    size="icon"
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
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-primary" />
                            <CardTitle className="text-lg font-bold">Role Permissions Matrix</CardTitle>
                        </div>
                        <CardDescription>
                            Configure capability boundaries for Staff and Customer roles. Super Admin retains full system access.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                                        <th className="py-3 pr-4 font-semibold">Permission</th>
                                        <th className="px-4 py-3 text-center font-semibold">
                                            <span className="inline-flex items-center gap-1">
                                                <Lock className="h-3 w-3 text-primary" />
                                                Super Admin
                                            </span>
                                        </th>
                                        <th className="px-4 py-3 text-center font-semibold">Staff</th>
                                        <th className="px-4 py-3 text-center font-semibold">Customer</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {permissionsCatalog.map((perm) => (
                                        <tr key={perm.key} className="hover:bg-muted/20">
                                            <td className="py-3 pr-4">
                                                <div className="font-medium text-foreground">{perm.label}</div>
                                                <div className="text-xs text-muted-foreground">{perm.description}</div>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="flex justify-center">
                                                    <Checkbox checked={true} disabled aria-label={`${perm.label} for Super Admin`} />
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="flex justify-center">
                                                    <Checkbox
                                                        checked={Boolean(permissionMatrix['staff']?.[perm.key])}
                                                        onCheckedChange={(checked) =>
                                                            handleTogglePermission('staff', perm.key, Boolean(checked))
                                                        }
                                                        aria-label={`${perm.label} for Staff`}
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="flex justify-center">
                                                    <Checkbox
                                                        checked={Boolean(permissionMatrix['customer']?.[perm.key])}
                                                        onCheckedChange={(checked) =>
                                                            handleTogglePermission('customer', perm.key, Boolean(checked))
                                                        }
                                                        aria-label={`${perm.label} for Customer`}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Create / Edit User Dialog */}
            <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{editingUser ? `Edit ${editingUser.name}` : 'Create New User Account'}</DialogTitle>
                        <DialogDescription>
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
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Md. Karim Hossain" {...field} />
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
                                        <FormLabel>Email Address</FormLabel>
                                        <FormControl>
                                            <Input type="email" placeholder="user@bismillahauto.com" {...field} />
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
                                            <FormLabel>Phone Number</FormLabel>
                                            <FormControl>
                                                <Input placeholder="+880 17..." {...field} />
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
                                            <FormLabel>Role</FormLabel>
                                            <Select
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                disabled={editingUser?.id === auth.user?.id}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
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
                                        <FormLabel>{editingUser ? 'New Password (Optional)' : 'Password'}</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="password"
                                                placeholder={editingUser ? 'Leave blank to keep current password' : 'Minimum 8 characters'}
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setUserDialogOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={submitting}>
                                    {submitting ? 'Saving...' : editingUser ? 'Save Account' : 'Create Account'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Remove User Account</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>{deleteTarget?.name}</strong> ({deleteTarget?.email})?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteUser}>
                            Delete Account
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
