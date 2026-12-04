import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { vaultError, vaultRequest } from '@/lib/vault';
import {
    type VaultAccessResponse,
    type VaultEntry,
    type VaultGrantFlags,
    type VaultPerson,
    type VaultRoleGrant,
    type VaultUserGrant,
} from '@/types/vault';
import { router } from '@inertiajs/react';
import { LoaderCircle, Save, Search, UserPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

const flags: { key: keyof VaultGrantFlags; label: string }[] = [
    { key: 'can_view', label: 'View item' },
    { key: 'can_reveal', label: 'Credentials & notes' },
    { key: 'can_download', label: 'File contents' },
];
const defaults = (): VaultRoleGrant[] =>
    ['staff', 'customer'].map((role) => ({ role: role as 'staff' | 'customer', can_view: false, can_reveal: false, can_download: false }));
function changeFlag<T extends VaultGrantFlags>(value: T, key: keyof VaultGrantFlags, checked: boolean): T {
    return { ...value, [key]: checked, ...(key === 'can_view' && !checked ? { can_reveal: false, can_download: false } : {}) };
}
function PermissionFields({
    id,
    value,
    onChange,
    disabled,
}: {
    id: string;
    value: VaultGrantFlags;
    onChange: (key: keyof VaultGrantFlags, checked: boolean) => void;
    disabled: boolean;
}) {
    return (
        <div className="flex flex-wrap gap-x-5 gap-y-3">
            {flags.map(({ key, label }) => (
                <div key={key} className="flex items-center gap-2">
                    <Checkbox
                        id={`${id}-${key}`}
                        checked={value[key]}
                        disabled={disabled || (key !== 'can_view' && !value.can_view)}
                        onCheckedChange={(checked) => onChange(key, checked === true)}
                    />
                    <Label htmlFor={`${id}-${key}`} className="cursor-pointer text-sm">
                        {label}
                    </Label>
                </div>
            ))}
        </div>
    );
}

export function VaultAccessManager({ entry, onClose }: { entry: VaultEntry; onClose: () => void }) {
    const [roles, setRoles] = useState(defaults);
    const [users, setUsers] = useState<VaultUserGrant[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [query, setQuery] = useState('');
    const [matches, setMatches] = useState<VaultPerson[]>([]);
    const [searching, setSearching] = useState(false);
    useEffect(() => {
        const abort = new AbortController();
        vaultRequest<VaultAccessResponse>(`/admin/vault/entries/${entry.id}/access`, { signal: abort.signal })
            .then((data) => {
                if (abort.signal.aborted) return;
                setRoles(defaults().map((role) => data.roles.find((row) => row.role === role.role) ?? role));
                setUsers(data.users);
                setLoading(false);
            })
            .catch((error) => {
                if (!abort.signal.aborted) {
                    vaultError(error);
                    onClose();
                }
            });
        return () => abort.abort();
    }, [entry.id, onClose]);
    useEffect(() => {
        const abort = new AbortController();
        const timer = window.setTimeout(() => {
            setSearching(true);
            vaultRequest<{ users: VaultPerson[] }>(`/admin/vault/users?q=${encodeURIComponent(query)}`, { signal: abort.signal })
                .then((data) => {
                    if (!abort.signal.aborted) setMatches(data.users);
                })
                .catch((error) => {
                    if (!abort.signal.aborted) vaultError(error);
                })
                .finally(() => {
                    if (!abort.signal.aborted) setSearching(false);
                });
        }, 250);
        return () => {
            window.clearTimeout(timer);
            abort.abort();
        };
    }, [query]);
    const save = async () => {
        setSaving(true);
        try {
            await vaultRequest(`/admin/vault/entries/${entry.id}/access`, {
                method: 'PATCH',
                body: JSON.stringify({ roles, users: users.map(({ user, ...permissions }) => ({ id: user.id, ...permissions })) }),
            });
            toast.success('Access permissions updated.');
            router.reload({ only: ['entries', 'counts'] });
            onClose();
        } catch (error) {
            vaultError(error);
        } finally {
            setSaving(false);
        }
    };
    return (
        <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
            <DialogContent variant="panel" className="sm:max-w-3xl">
                <DialogHeader className="gap-2 pr-8 text-left">
                    <DialogTitle className="text-xl font-bold">Manage Access</DialogTitle>
                    <DialogDescription className="text-sm leading-6">
                        Choose who can access “{entry.title}”. Super Admins always have full access.
                    </DialogDescription>
                </DialogHeader>
                {loading ? (
                    <div className="text-muted-foreground flex items-center gap-2 py-10">
                        <LoaderCircle className="size-5 animate-spin" />
                        Loading permissions...
                    </div>
                ) : (
                    <div className="space-y-6">
                        <section className="space-y-3">
                            <h2 className="text-base font-bold">Access by role</h2>
                            <p className="text-muted-foreground text-sm leading-6">
                                Role and individual permissions are combined. Share with specific people when a whole role should not have access.
                            </p>
                            {roles.map((grant, index) => (
                                <div key={grant.role} className="border-border space-y-3 rounded-xl border p-4">
                                    <Badge variant="outline" className="rounded-lg">
                                        {grant.role === 'staff' ? 'Staff' : 'Customers'}
                                    </Badge>
                                    <PermissionFields
                                        id={`vault-role-${grant.role}`}
                                        value={grant}
                                        disabled={saving}
                                        onChange={(key, checked) =>
                                            setRoles((previous) => previous.map((row, i) => (i === index ? changeFlag(row, key, checked) : row)))
                                        }
                                    />
                                </div>
                            ))}
                        </section>
                        <section className="space-y-3">
                            <h2 className="text-base font-bold">Specific people</h2>
                            <div className="relative">
                                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <Input
                                    density="comfortable"
                                    className="pl-9"
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Find a person by name or email..."
                                    aria-label="Find a person"
                                />
                            </div>
                            <div className="max-h-44 space-y-2 overflow-y-auto">
                                {searching && <p className="text-muted-foreground text-sm">Searching...</p>}
                                {matches
                                    .filter((person) => !users.some((grant) => grant.user.id === person.id))
                                    .map((person) => (
                                        <Button
                                            key={person.id}
                                            type="button"
                                            variant="outline"
                                            size="comfortable"
                                            disabled={saving}
                                            className="h-auto min-h-11 w-full justify-between gap-3 p-3 text-left whitespace-normal"
                                            onClick={() =>
                                                setUsers((previous) => [
                                                    ...previous,
                                                    { user: person, can_view: true, can_reveal: false, can_download: false },
                                                ])
                                            }
                                        >
                                            <span className="min-w-0">
                                                <span className="block text-sm font-semibold break-words">{person.name}</span>
                                                <span className="text-muted-foreground block text-xs break-all">
                                                    {person.email} · {person.role}
                                                </span>
                                            </span>
                                            <UserPlus className="size-4 shrink-0" />
                                        </Button>
                                    ))}
                            </div>
                            {users.map((grant, index) => (
                                <div key={grant.user.id} className="border-border space-y-3 rounded-xl border p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold break-words">{grant.user.name}</p>
                                            <p className="text-muted-foreground text-xs break-all">{grant.user.email}</p>
                                            <Badge variant="secondary" className="mt-2 capitalize">
                                                {grant.user.role}
                                            </Badge>
                                        </div>
                                        <Button
                                            type="button"
                                            size="icon-lg"
                                            variant="ghost"
                                            disabled={saving}
                                            aria-label={`Remove ${grant.user.name}`}
                                            onClick={() => setUsers((previous) => previous.filter((row) => row.user.id !== grant.user.id))}
                                        >
                                            <X className="size-4" />
                                        </Button>
                                    </div>
                                    <PermissionFields
                                        id={`vault-user-${grant.user.id}`}
                                        value={grant}
                                        disabled={saving}
                                        onChange={(key, checked) =>
                                            setUsers((previous) => previous.map((row, i) => (i === index ? changeFlag(row, key, checked) : row)))
                                        }
                                    />
                                </div>
                            ))}
                            {users.length === 0 && <p className="text-muted-foreground text-sm">No individual access added.</p>}
                        </section>
                        <DialogFooter className="gap-3">
                            <Button type="button" size="comfortable" variant="outline" disabled={saving} onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="button" size="comfortable" disabled={saving} onClick={save}>
                                <Save className="size-4" />
                                {saving ? 'Saving...' : 'Save Access'}
                            </Button>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
