import { DataList, DataListEmpty, DataListFooter, DataListRow, DataListToolbar } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageDescription, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { VaultAccessManager } from '@/components/vault/access-manager';
import { VaultEntryEditor } from '@/components/vault/entry-editor';
import { VaultEntryViewer } from '@/components/vault/entry-viewer';
import { useVaultSession } from '@/hooks/use-vault-session';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { type VaultEntry, type VaultKind, type VaultUploadLimits } from '@/types/vault';
import { Head, Link, router } from '@inertiajs/react';
import { Clock, Eye, FileText, KeyRound, LockKeyhole, Pencil, Plus, Search, Share2, StickyNote, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface VaultProps {
    entries: { data: VaultEntry[]; total: number; currentPage: number; lastPage: number; prevPageUrl: string | null; nextPageUrl: string | null };
    filters: { q: string; kind: VaultKind | 'all' };
    counts: Record<VaultKind | 'all', number>;
    canManage: boolean;
    vaultExpiresAt: number;
    uploadLimits: VaultUploadLimits;
}
type VaultDialog = { type: 'view' | 'edit' | 'access' | 'delete'; entry: VaultEntry } | { type: 'create' } | null;
const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Secure Vault', href: '/admin/vault' },
];
const kindNames: Record<VaultKind, string> = { credential: 'Credential', document: 'Document', note: 'Private note' };

export default function SecureVault({ entries, filters, counts, canManage, vaultExpiresAt, uploadLimits }: VaultProps) {
    const session = useVaultSession(vaultExpiresAt);
    const [query, setQuery] = useState(filters.q);
    const [kind, setKind] = useState(filters.kind);
    const [dialog, setDialog] = useState<VaultDialog>(null);
    const [deleting, setDeleting] = useState(false);
    const close = useCallback(() => setDialog(null), []);
    useEffect(() => {
        if (query === filters.q && kind === filters.kind) return;
        const timer = window.setTimeout(
            () => router.get('/admin/vault', { q: query, kind }, { preserveState: true, preserveScroll: true, replace: true }),
            300,
        );
        return () => window.clearTimeout(timer);
    }, [query, kind, filters.q, filters.kind]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Secure Vault" />
            <DashboardPage>
                {session.expired ? (
                    <Card variant="panel" className="p-6">
                        <p className="font-semibold">Your vault is locked.</p>
                        <Button asChild size="comfortable" className="mt-4">
                            <Link href="/admin/vault/unlock">Unlock Vault</Link>
                        </Button>
                    </Card>
                ) : (
                    <>
                        <DashboardPageHeader>
                            <div className="min-w-0 sm:flex-1">
                                <DashboardPageTitle>Secure Vault</DashboardPageTitle>
                                <DashboardPageDescription>Business credentials, private notes and important documents.</DashboardPageDescription>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="outline" className="h-11 gap-2 rounded-xl px-3 text-sm tabular-nums">
                                    <Clock className="size-4" />
                                    {session.label}
                                </Badge>
                                <Button
                                    type="button"
                                    size="comfortable"
                                    variant="outline"
                                    onClick={() => {
                                        close();
                                        router.post('/admin/vault/lock');
                                    }}
                                >
                                    <LockKeyhole className="size-4" />
                                    Lock Vault
                                </Button>
                                {canManage && (
                                    <Button type="button" size="comfortable" onClick={() => setDialog({ type: 'create' })}>
                                        <Plus className="size-4" />
                                        Add Item
                                    </Button>
                                )}
                            </div>
                        </DashboardPageHeader>
                        <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary" className="rounded-lg px-3 py-1.5 text-sm">
                                {counts.all} items
                            </Badge>
                            <Badge variant="outline" className="rounded-lg px-3 py-1.5 text-sm">
                                {counts.credential} credentials
                            </Badge>
                            <Badge variant="outline" className="rounded-lg px-3 py-1.5 text-sm">
                                {counts.document} documents
                            </Badge>
                            <Badge variant="outline" className="rounded-lg px-3 py-1.5 text-sm">
                                {counts.note} notes
                            </Badge>
                        </div>
                        <Card variant="panel" className="overflow-hidden">
                            <CardContent className="p-0">
                                <DataListToolbar>
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="relative w-full sm:max-w-sm">
                                            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                            <Input
                                                density="comfortable"
                                                className="pl-9"
                                                value={query}
                                                onChange={(event) => setQuery(event.target.value)}
                                                placeholder="Search item name or category..."
                                                aria-label="Search vault"
                                                maxLength={100}
                                            />
                                        </div>
                                        <Select value={kind} onValueChange={(value) => setKind(value as typeof kind)}>
                                            <SelectTrigger density="comfortable" className="w-full sm:w-48" aria-label="Item type">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All items</SelectItem>
                                                <SelectItem value="credential">Credentials</SelectItem>
                                                <SelectItem value="document">Documents</SelectItem>
                                                <SelectItem value="note">Private notes</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </DataListToolbar>
                                {entries.data.length === 0 ? (
                                    <DataListEmpty>
                                        <LockKeyhole className="mx-auto mb-3 size-7" />
                                        <p className="font-semibold">{query || kind !== 'all' ? 'No matching items' : 'Your vault is ready'}</p>
                                        <p className="mt-2">
                                            {canManage ? 'Add an item, then choose who can access it.' : 'Only items shared with you appear here.'}
                                        </p>
                                    </DataListEmpty>
                                ) : (
                                    <DataList>
                                        {entries.data.map((entry) => {
                                            const Icon = entry.kind === 'credential' ? KeyRound : entry.kind === 'document' ? FileText : StickyNote;
                                            return (
                                                <DataListRow
                                                    key={entry.id}
                                                    className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between"
                                                >
                                                    <div className="flex min-w-0 items-start gap-3.5">
                                                        <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                                                            <Icon className="size-5" />
                                                        </span>
                                                        <div className="min-w-0 space-y-2">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="text-base font-bold break-words">{entry.title}</p>
                                                                <Badge variant="outline" className="rounded-lg">
                                                                    {kindNames[entry.kind]}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-muted-foreground text-sm">
                                                                {entry.category} · {entry.filesCount} files · Updated{' '}
                                                                {new Date(entry.updatedAt).toLocaleDateString()}
                                                            </p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {canManage ? (
                                                                    <>
                                                                        {entry.sharedRoles.map((role) => (
                                                                            <Badge key={role} variant="secondary" className="rounded-lg capitalize">
                                                                                {role}
                                                                            </Badge>
                                                                        ))}
                                                                        {entry.sharedUsersCount > 0 && (
                                                                            <Badge variant="secondary" className="rounded-lg">
                                                                                {entry.sharedUsersCount} people
                                                                            </Badge>
                                                                        )}
                                                                        {entry.sharedRoles.length === 0 && entry.sharedUsersCount === 0 && (
                                                                            <Badge variant="soft" className="rounded-lg">
                                                                                Private
                                                                            </Badge>
                                                                        )}
                                                                    </>
                                                                ) : (
                                                                    <Badge variant="secondary" className="rounded-lg">
                                                                        Shared with you
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 flex-wrap gap-2">
                                                        <Button
                                                            type="button"
                                                            size="comfortable"
                                                            variant="outline"
                                                            onClick={() => setDialog({ type: 'view', entry })}
                                                        >
                                                            <Eye className="size-4" />
                                                            Open
                                                        </Button>
                                                        {canManage && (
                                                            <>
                                                                <Button
                                                                    type="button"
                                                                    size="comfortable"
                                                                    variant="secondary"
                                                                    onClick={() => setDialog({ type: 'edit', entry })}
                                                                >
                                                                    <Pencil className="size-4" />
                                                                    Edit
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    size="comfortable"
                                                                    variant="outline"
                                                                    onClick={() => setDialog({ type: 'access', entry })}
                                                                >
                                                                    <Share2 className="size-4" />
                                                                    Access
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    size="icon-lg"
                                                                    variant="destructive"
                                                                    aria-label={`Delete ${entry.title}`}
                                                                    onClick={() => setDialog({ type: 'delete', entry })}
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                </DataListRow>
                                            );
                                        })}
                                    </DataList>
                                )}
                                {entries.lastPage > 1 && (
                                    <DataListFooter className="flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-muted-foreground text-sm">
                                            Page {entries.currentPage} of {entries.lastPage} · {entries.total} items
                                        </p>
                                        <div className="flex gap-2">
                                            {entries.prevPageUrl && (
                                                <Button variant="outline" size="comfortable" asChild>
                                                    <Link href={entries.prevPageUrl}>Previous</Link>
                                                </Button>
                                            )}
                                            {entries.nextPageUrl && (
                                                <Button variant="outline" size="comfortable" asChild>
                                                    <Link href={entries.nextPageUrl}>Next</Link>
                                                </Button>
                                            )}
                                        </div>
                                    </DataListFooter>
                                )}
                            </CardContent>
                        </Card>
                        {dialog?.type === 'view' && <VaultEntryViewer entry={dialog.entry} onClose={close} />}
                        {(dialog?.type === 'edit' || dialog?.type === 'create') && (
                            <VaultEntryEditor
                                key={dialog.type === 'edit' ? dialog.entry.id : 'new'}
                                entry={dialog.type === 'edit' ? dialog.entry : null}
                                limits={uploadLimits}
                                onClose={close}
                            />
                        )}
                        {dialog?.type === 'access' && <VaultAccessManager entry={dialog.entry} onClose={close} />}
                        {dialog?.type === 'delete' && (
                            <Dialog open onOpenChange={(open) => !open && !deleting && close()}>
                                <DialogContent variant="panel">
                                    <DialogHeader className="pr-8 text-left">
                                        <DialogTitle className="text-xl font-bold">Delete Vault Item</DialogTitle>
                                        <DialogDescription className="text-sm leading-6">
                                            Delete “{dialog.entry.title}” and its attached files? This cannot be undone.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <DialogFooter className="gap-3">
                                        <Button type="button" size="comfortable" variant="outline" disabled={deleting} onClick={close}>
                                            Cancel
                                        </Button>
                                        <Button
                                            type="button"
                                            size="comfortable"
                                            variant="destructive"
                                            disabled={deleting}
                                            onClick={() => {
                                                setDeleting(true);
                                                router.delete(`/admin/vault/entries/${dialog.entry.id}`, {
                                                    preserveScroll: true,
                                                    onSuccess: close,
                                                    onFinish: () => setDeleting(false),
                                                });
                                            }}
                                        >
                                            {deleting ? 'Deleting...' : 'Delete Item'}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        )}
                    </>
                )}
            </DashboardPage>
        </AppLayout>
    );
}
