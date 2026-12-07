import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useInitials } from '@/hooks/use-initials';
import { convertImageToWebP } from '@/lib/webp-converter';
import { type User } from '@/types';
import { router } from '@inertiajs/react';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

interface AvatarUploaderProps {
    user: User;
}

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function AvatarUploader({ user }: AvatarUploaderProps) {
    const getInitials = useInitials();
    const inputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const displaySrc = previewUrl ?? user.avatar ?? undefined;
    const busy = uploading || removing;

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const rawFile = e.target.files?.[0];
        e.target.value = '';
        if (!rawFile) return;

        if (!rawFile.type.startsWith('image/')) {
            setError('Please select a valid image file (JPG, PNG, WebP, or GIF).');
            return;
        }

        setError(null);
        setUploading(true);

        let uploadFile = rawFile;
        try {
            uploadFile = await convertImageToWebP(rawFile, { maxWidth: 512, maxHeight: 512, quality: 0.88 });
        } catch {
            uploadFile = rawFile;
        }

        if (uploadFile.size > MAX_UPLOAD_BYTES) {
            setUploading(false);
            setError('Image must be smaller than 4 MB.');
            return;
        }

        const localPreview = URL.createObjectURL(uploadFile);
        setPreviewUrl(localPreview);

        router.post(
            route('profile.avatar.update'),
            { avatar: uploadFile },
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => {
                    const msg = errors.avatar ?? 'Failed to upload profile photo.';
                    setError(msg);
                    toast.error(msg);
                },
                onFinish: () => {
                    URL.revokeObjectURL(localPreview);
                    setPreviewUrl(null);
                    setUploading(false);
                },
            },
        );
    };

    const handleRemove = () => {
        if (!user.avatar || busy) return;
        setError(null);
        setRemoving(true);

        router.delete(route('profile.avatar.destroy'), {
            preserveScroll: true,
            onError: () => {
                toast.error('Failed to remove profile photo.');
            },
            onFinish: () => {
                setRemoving(false);
            },
        });
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-5">
                <button
                    type="button"
                    onClick={() => !busy && inputRef.current?.click()}
                    disabled={busy}
                    aria-label="Change profile photo"
                    className="group focus-visible:ring-ring relative shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed"
                >
                    <Avatar className="size-20 shadow-xs">
                        <AvatarImage src={displaySrc} alt={user.name} className="object-cover" />
                        <AvatarFallback className="bg-primary/10 text-primary text-xl font-extrabold">
                            {getInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>
                    <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        {uploading ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
                    </span>
                </button>

                <div className="min-w-0 flex-1 space-y-2">
                    <div>
                        <p className="text-foreground text-sm font-bold">Profile Photo</p>
                        <p className="text-muted-foreground text-xs leading-5">
                            JPG, PNG, or WebP up to 4 MB. Automatically optimized to square WebP.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => inputRef.current?.click()}
                            className="gap-1.5"
                        >
                            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Camera className="size-3.5" />}
                            <span>{uploading ? 'Uploading...' : user.avatar ? 'Change Photo' : 'Upload Photo'}</span>
                        </Button>
                        {user.avatar && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={busy}
                                onClick={handleRemove}
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive gap-1.5"
                            >
                                {removing ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                                <span>{removing ? 'Removing...' : 'Remove'}</span>
                            </Button>
                        )}
                    </div>
                </div>

                <input
                    ref={inputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileChange}
                    className="hidden"
                />
            </div>
            <InputError message={error ?? undefined} />
        </div>
    );
}
