import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fileSize, vaultError, vaultRequest } from '@/lib/vault';
import { type VaultDetails, type VaultEntry, type VaultItemResponse, type VaultKind, type VaultUploadLimits } from '@/types/vault';
import { router, useForm } from '@inertiajs/react';
import { FileText, LoaderCircle, Save, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface EntryForm {
    title: string;
    kind: VaultKind;
    category: string;
    username: string;
    password: string;
    website: string;
    notes: string;
    clear_password: boolean;
    files: File[];
}

export function VaultEntryEditor({ entry, limits, onClose }: { entry: VaultEntry | null; limits: VaultUploadLimits; onClose: () => void }) {
    const [loading, setLoading] = useState(Boolean(entry));
    const [existing, setExisting] = useState<VaultItemResponse['attachments']>([]);
    const [deletingFile, setDeletingFile] = useState<string | null>(null);
    const form = useForm<EntryForm>({
        title: entry?.title ?? '',
        kind: entry?.kind ?? 'credential',
        category: entry?.category ?? 'General',
        username: '',
        password: '',
        website: '',
        notes: '',
        clear_password: false,
        files: [],
    });
    const { setData } = form;
    const uploadError = (files: File[]) => {
        if (files.length + existing.length > limits.maxFiles) return `An item can contain up to ${limits.maxFiles} files.`;
        if (files.some((file) => file.size > limits.maxMegabytes * 1024 * 1024)) return `Each file must be ${limits.maxMegabytes} MB or smaller.`;
        if (files.reduce((total, file) => total + file.size, 0) > limits.maxTotalMegabytes * 1024 * 1024)
            return `Choose no more than ${limits.maxTotalMegabytes} MB of files in one upload.`;
        return null;
    };
    useEffect(() => {
        if (!entry) return;
        const abort = new AbortController();
        Promise.all([
            vaultRequest<VaultItemResponse>(`/admin/vault/entries/${entry.id}`, { signal: abort.signal }),
            vaultRequest<{ details: VaultDetails }>(`/admin/vault/entries/${entry.id}/reveal`, { method: 'POST', signal: abort.signal }),
        ])
            .then(([item, { details }]) => {
                if (abort.signal.aborted) return;
                setExisting(item.attachments);
                setData((previous) => ({
                    ...previous,
                    username: details.username ?? '',
                    website: details.website ?? '',
                    notes: details.notes ?? '',
                }));
                setLoading(false);
            })
            .catch((error) => {
                if (!abort.signal.aborted) {
                    vaultError(error);
                    onClose();
                }
            });
        return () => abort.abort();
    }, [entry, setData, onClose]);

    const removeFile = async (id: string) => {
        if (!entry) return;
        setDeletingFile(id);
        try {
            await vaultRequest(`/admin/vault/entries/${entry.id}/files/${id}`, { method: 'DELETE' });
            setExisting((files) => files.filter((file) => file.id !== id));
            router.reload({ only: ['entries'] });
        } catch (error) {
            vaultError(error);
        } finally {
            setDeletingFile(null);
        }
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !form.processing) onClose();
            }}
        >
            <DialogContent variant="panel" className="sm:max-w-2xl">
                <DialogHeader className="gap-2 pr-8 text-left">
                    <DialogTitle className="text-xl font-bold">{entry ? 'Edit Vault Item' : 'Add Vault Item'}</DialogTitle>
                    <DialogDescription className="text-sm leading-6">
                        Only Super Admins can change items. New items are private until access is shared.
                    </DialogDescription>
                </DialogHeader>
                {loading ? (
                    <div className="text-muted-foreground flex items-center gap-2 py-10">
                        <LoaderCircle className="size-5 animate-spin" />
                        Opening protected details...
                    </div>
                ) : (
                    <form
                        className="space-y-5"
                        autoComplete="off"
                        onSubmit={(event) => {
                            event.preventDefault();
                            const fileError = uploadError(form.data.files);
                            if (fileError) {
                                form.setError('files', fileError);
                                return;
                            }
                            form.transform((data) => (entry ? { ...data, _method: 'put' } : data));
                            form.post(entry ? `/admin/vault/entries/${entry.id}` : '/admin/vault/entries', {
                                forceFormData: true,
                                preserveScroll: true,
                                onSuccess: onClose,
                            });
                        }}
                    >
                        <div className="space-y-2">
                            <Label htmlFor="vault-title">Item name</Label>
                            <Input
                                density="comfortable"
                                id="vault-title"
                                required
                                maxLength={160}
                                value={form.data.title}
                                onChange={(event) => form.setData('title', event.target.value)}
                                placeholder="e.g. Business email account"
                            />
                            <InputError message={form.errors.title} />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="vault-kind">Item type</Label>
                                <Select value={form.data.kind} onValueChange={(value) => form.setData('kind', value as VaultKind)}>
                                    <SelectTrigger id="vault-kind" density="comfortable">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="credential">Credential</SelectItem>
                                        <SelectItem value="document">Document</SelectItem>
                                        <SelectItem value="note">Private note</SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.kind} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="vault-category">Category</Label>
                                <Input
                                    id="vault-category"
                                    density="comfortable"
                                    maxLength={80}
                                    value={form.data.category}
                                    onChange={(event) => form.setData('category', event.target.value)}
                                    placeholder="General"
                                />
                                <InputError message={form.errors.category} />
                            </div>
                        </div>
                        {form.data.kind === 'credential' && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="vault-username">Email / username</Label>
                                    <Input
                                        id="vault-username"
                                        density="comfortable"
                                        autoComplete="off"
                                        value={form.data.username}
                                        onChange={(event) => form.setData('username', event.target.value)}
                                    />
                                    <InputError message={form.errors.username} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="vault-secret">{entry ? 'New password' : 'Password / secret'}</Label>
                                    <Input
                                        id="vault-secret"
                                        type="password"
                                        density="comfortable"
                                        autoComplete="new-password"
                                        disabled={form.data.clear_password}
                                        value={form.data.password}
                                        onChange={(event) => form.setData('password', event.target.value)}
                                        placeholder={entry ? 'Leave blank to keep current password' : ''}
                                    />
                                    <InputError message={form.errors.password} />
                                    {entry && (
                                        <div className="flex items-center gap-2">
                                            <Checkbox
                                                id="vault-clear-password"
                                                checked={form.data.clear_password}
                                                onCheckedChange={(checked) => form.setData('clear_password', checked === true)}
                                            />
                                            <Label htmlFor="vault-clear-password" className="text-muted-foreground text-sm">
                                                Remove saved password
                                            </Label>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="vault-website">Website URL (optional)</Label>
                            <Input
                                id="vault-website"
                                type="url"
                                density="comfortable"
                                placeholder="https://"
                                value={form.data.website}
                                onChange={(event) => form.setData('website', event.target.value)}
                            />
                            <InputError message={form.errors.website} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vault-notes">Protected notes{form.data.kind !== 'note' && ' (optional)'}</Label>
                            <Textarea
                                id="vault-notes"
                                density="comfortable"
                                rows={4}
                                required={form.data.kind === 'note'}
                                value={form.data.notes}
                                onChange={(event) => form.setData('notes', event.target.value)}
                            />
                            <InputError message={form.errors.notes} />
                        </div>
                        <div className="space-y-3">
                            <Label htmlFor="vault-files">Documents & images</Label>
                            <p className="text-muted-foreground text-sm">
                                Up to {limits.maxFiles} files per item, {limits.maxMegabytes} MB each and {limits.maxTotalMegabytes} MB per upload.
                                Images, PDF, Word, Excel, PowerPoint and text files.
                            </p>
                            <Input
                                id="vault-files"
                                type="file"
                                multiple
                                accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                                className="min-w-0"
                                onChange={(event) => {
                                    const files = [...(event.target.files ?? [])];
                                    const error = uploadError(files);
                                    if (error) {
                                        form.setError('files', error);
                                        form.setData('files', []);
                                    } else {
                                        form.clearErrors('files');
                                        form.setData('files', files);
                                    }
                                    event.target.value = '';
                                }}
                            />
                            <InputError message={form.errors.files} />
                            {Object.entries(form.errors)
                                .filter(([key]) => key.startsWith('files.'))
                                .map(([key, message]) => (
                                    <InputError key={key} message={message} />
                                ))}
                            {form.data.files.map((file, index) => (
                                <div key={`${file.name}-${index}`} className="border-border flex min-w-0 items-center gap-3 border-b py-2">
                                    <FileText className="text-muted-foreground size-4 shrink-0" />
                                    <span className="min-w-0 flex-1 truncate text-sm">
                                        {file.name} <span className="text-muted-foreground">({fileSize(file.size)})</span>
                                    </span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-lg"
                                        aria-label={`Remove selected ${file.name}`}
                                        onClick={() =>
                                            form.setData(
                                                'files',
                                                form.data.files.filter((_, i) => i !== index),
                                            )
                                        }
                                    >
                                        <X className="size-4" />
                                    </Button>
                                </div>
                            ))}
                            {existing.map((file) => (
                                <div key={file.id} className="border-border flex min-w-0 items-center gap-3 border-b py-2">
                                    <FileText className="text-muted-foreground size-4 shrink-0" />
                                    <span className="min-w-0 flex-1 truncate text-sm">{file.name}</span>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-lg"
                                        disabled={Boolean(deletingFile)}
                                        aria-label={`Delete ${file.name}`}
                                        onClick={() => removeFile(file.id)}
                                    >
                                        <Trash2 className="text-destructive size-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                        <DialogFooter className="gap-3">
                            <Button type="button" variant="outline" size="comfortable" disabled={form.processing} onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="submit" size="comfortable" disabled={form.processing || Boolean(deletingFile)}>
                                <Save className="size-4" />
                                {form.processing ? 'Saving...' : 'Save Item'}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
