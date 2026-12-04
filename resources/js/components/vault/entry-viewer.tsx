import { DataList, DataListEmpty, DataListRow } from '@/components/dashboard/data-list';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { fileSize, vaultError, vaultRequest } from '@/lib/vault';
import { type VaultAttachment, type VaultDetails, type VaultEntry, type VaultItemResponse } from '@/types/vault';
import { Copy, Download, Eye, EyeOff, FileText, Image, LoaderCircle, LockKeyhole } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export function VaultEntryViewer({ entry, onClose }: { entry: VaultEntry; onClose: () => void }) {
    const [item, setItem] = useState<VaultItemResponse | null>(null);
    const [details, setDetails] = useState<VaultDetails | null>(null);
    const [revealing, setRevealing] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [preview, setPreview] = useState<VaultAttachment | null>(null);
    const revealAbort = useRef<AbortController | null>(null);
    useEffect(() => {
        const abort = new AbortController();
        vaultRequest<VaultItemResponse>(`/admin/vault/entries/${entry.id}`, { signal: abort.signal })
            .then(setItem)
            .catch((error) => {
                if (!abort.signal.aborted) {
                    vaultError(error);
                    onClose();
                }
            });
        const hide = () => {
            if (document.hidden) {
                revealAbort.current?.abort();
                setDetails(null);
                setShowPassword(false);
                setPreview(null);
                setRevealing(false);
            }
        };
        document.addEventListener('visibilitychange', hide);
        return () => {
            abort.abort();
            revealAbort.current?.abort();
            document.removeEventListener('visibilitychange', hide);
        };
    }, [entry.id, onClose]);

    const reveal = async () => {
        revealAbort.current?.abort();
        const abort = new AbortController();
        revealAbort.current = abort;
        setRevealing(true);
        setDetails(null);
        try {
            const response = await vaultRequest<{ details: VaultDetails }>(`/admin/vault/entries/${entry.id}/reveal`, {
                method: 'POST',
                signal: abort.signal,
            });
            if (!abort.signal.aborted && !document.hidden) setDetails(response.details);
        } catch (error) {
            vaultError(error);
        } finally {
            if (!abort.signal.aborted) setRevealing(false);
        }
    };
    const copy = async (value: string) => {
        try {
            await navigator.clipboard.writeText(value);
            toast.success('Copied to clipboard.');
        } catch {
            toast.error('Clipboard access is unavailable.');
        }
    };
    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent variant="panel" className="sm:max-w-2xl">
                <DialogHeader className="gap-2 pr-8 text-left">
                    <DialogTitle className="text-xl leading-snug font-bold break-words">{entry.title}</DialogTitle>
                    <DialogDescription>
                        {entry.category} · {entry.kind === 'note' ? 'Private note' : entry.kind === 'document' ? 'Document' : 'Credential'}
                    </DialogDescription>
                </DialogHeader>
                {!item ? (
                    <div className="text-muted-foreground flex items-center gap-2 py-10">
                        <LoaderCircle className="size-5 animate-spin" />
                        Opening item...
                    </div>
                ) : (
                    <div className="space-y-6">
                        <section className="space-y-3" aria-label="Protected details">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h2 className="text-base font-bold">Protected details</h2>
                                {item.entry.permissions.reveal && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="comfortable"
                                        disabled={revealing}
                                        onClick={() => {
                                            if (details) {
                                                setDetails(null);
                                                setShowPassword(false);
                                            } else void reveal();
                                        }}
                                    >
                                        {details ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                        {details ? 'Hide Details' : revealing ? 'Opening...' : 'Reveal Details'}
                                    </Button>
                                )}
                            </div>
                            {!details ? (
                                <div className="bg-muted/30 text-muted-foreground flex items-start gap-3 rounded-xl p-4 text-sm leading-6">
                                    <LockKeyhole className="mt-1 size-4 shrink-0" />
                                    <p>
                                        {item.entry.permissions.reveal
                                            ? 'Credentials and notes stay hidden until you choose to reveal them.'
                                            : 'Credentials and notes have not been shared with you.'}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {details.username && (
                                        <div className="space-y-2">
                                            <p className="text-muted-foreground text-sm">Email / username</p>
                                            <div className="flex min-w-0 items-center gap-2">
                                                <Input
                                                    density="comfortable"
                                                    readOnly
                                                    aria-label="Saved email or username"
                                                    value={details.username}
                                                    className="min-w-0"
                                                />
                                                <Button
                                                    type="button"
                                                    size="icon-lg"
                                                    variant="outline"
                                                    aria-label="Copy email or username"
                                                    onClick={() => copy(details.username)}
                                                >
                                                    <Copy className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                    {details.password && (
                                        <div className="space-y-2">
                                            <p className="text-muted-foreground text-sm">Password / secret</p>
                                            <div className="flex min-w-0 items-center gap-2">
                                                <Input
                                                    density="comfortable"
                                                    readOnly
                                                    autoComplete="off"
                                                    aria-label="Saved password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={details.password}
                                                    className="min-w-0 font-mono"
                                                />
                                                <Button
                                                    type="button"
                                                    size="icon-lg"
                                                    variant="outline"
                                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                    onClick={() => setShowPassword((value) => !value)}
                                                >
                                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon-lg"
                                                    variant="outline"
                                                    aria-label="Copy password"
                                                    onClick={() => copy(details.password)}
                                                >
                                                    <Copy className="size-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                    {details.website && (
                                        <div className="space-y-1">
                                            <p className="text-muted-foreground text-sm">Website</p>
                                            {/^https?:\/\//i.test(details.website) ? (
                                                <a
                                                    href={details.website}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-primary text-sm break-all underline underline-offset-4"
                                                >
                                                    {details.website}
                                                </a>
                                            ) : (
                                                <p className="text-sm break-all">{details.website}</p>
                                            )}
                                        </div>
                                    )}
                                    {details.notes && (
                                        <div className="space-y-1">
                                            <p className="text-muted-foreground text-sm">Private notes</p>
                                            <p className="bg-muted/30 rounded-xl p-4 text-sm leading-7 break-words whitespace-pre-wrap">
                                                {details.notes}
                                            </p>
                                        </div>
                                    )}
                                    {!Object.values(details).some(Boolean) && (
                                        <p className="text-muted-foreground text-sm">No protected details have been added.</p>
                                    )}
                                    <p className="text-muted-foreground text-xs">Revealed details hide when you leave this tab.</p>
                                </div>
                            )}
                        </section>
                        <section className="space-y-3" aria-label="Attached files">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-base font-bold">Documents & images</h2>
                                <Badge variant="secondary">{item.attachments.length} files</Badge>
                            </div>
                            <div className="border-border overflow-hidden rounded-xl border">
                                <DataList>
                                    {item.attachments.length === 0 ? (
                                        <DataListEmpty>No files attached.</DataListEmpty>
                                    ) : (
                                        item.attachments.map((file) => (
                                            <DataListRow key={file.id} className="flex min-w-0 flex-wrap items-center gap-3">
                                                <FileText className="text-muted-foreground size-5 shrink-0" />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-semibold break-words">{file.name}</p>
                                                    <p className="text-muted-foreground text-xs">{fileSize(file.size)}</p>
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {file.previewUrl && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-lg"
                                                            aria-label={`Preview ${file.name}`}
                                                            onClick={() => setPreview(file)}
                                                        >
                                                            <Image className="size-4" />
                                                        </Button>
                                                    )}
                                                    {file.downloadUrl && (
                                                        <Button variant="outline" size="icon-lg" asChild>
                                                            <a href={file.downloadUrl} aria-label={`Download ${file.name}`}>
                                                                <Download className="size-4" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                </div>
                                            </DataListRow>
                                        ))
                                    )}
                                </DataList>
                            </div>
                            {!item.entry.permissions.download && item.attachments.length > 0 && (
                                <p className="text-muted-foreground text-sm">File contents have not been shared with you.</p>
                            )}
                            {preview?.previewUrl && (
                                <div className="bg-muted/30 space-y-3 rounded-xl p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="min-w-0 truncate text-sm">{preview.name}</p>
                                        <Button type="button" variant="ghost" size="comfortable" onClick={() => setPreview(null)}>
                                            Close Preview
                                        </Button>
                                    </div>
                                    <img src={preview.previewUrl} alt={preview.name} className="max-h-80 w-full rounded-lg object-contain" />
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
