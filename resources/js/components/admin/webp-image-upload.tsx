import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { convertImageToWebP, formatFileSize } from '@/lib/webp-converter';
import { ImagePlus, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';

interface WebpImageUploadProps {
    label: string;
    description?: string;
    currentUrl?: string | null;
    onFileConverted: (file: File | null) => void;
    onUrlChange?: (url: string) => void;
    maxWidth?: number;
    maxHeight?: number;
    aspectClassName?: string;
    folderHint?: string;
}

export function WebpImageUpload({
    label,
    description,
    currentUrl,
    onFileConverted,
    onUrlChange,
    maxWidth = 1600,
    maxHeight = 1600,
    aspectClassName = 'h-36',
    folderHint,
}: WebpImageUploadProps) {
    const inputId = useId();
    const [converting, setConverting] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl || null);
    const [conversionMeta, setConversionMeta] = useState<{
        fileName: string;
        originalSize: number;
        webpSize: number;
    } | null>(null);

    useEffect(() => {
        if (!conversionMeta) {
            setPreviewUrl(currentUrl || null);
        }
    }, [currentUrl, conversionMeta]);

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleFile = async (file: File | undefined) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            toast.error('Please select a valid image file.');
            return;
        }

        setConverting(true);
        try {
            const webpFile = await convertImageToWebP(file, {
                maxWidth,
                maxHeight,
                quality: 0.88,
            });

            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }

            const objectUrl = URL.createObjectURL(webpFile);
            setPreviewUrl(objectUrl);
            setConversionMeta({
                fileName: webpFile.name,
                originalSize: file.size,
                webpSize: webpFile.size,
            });
            onFileConverted(webpFile);
            toast.success(`Converted to WebP (${formatFileSize(file.size)} → ${formatFileSize(webpFile.size)})`);
        } catch {
            toast.error('Failed to convert image to WebP. Please try another file.');
        } finally {
            setConverting(false);
        }
    };

    const clearSelected = () => {
        if (previewUrl && previewUrl.startsWith('blob:')) {
            URL.revokeObjectURL(previewUrl);
        }
        setConversionMeta(null);
        setPreviewUrl(currentUrl || null);
        onFileConverted(null);
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <Label htmlFor={inputId} className="text-foreground text-sm font-semibold">
                        {label}
                    </Label>
                    {description && <p className="text-muted-foreground text-xs">{description}</p>}
                </div>
                {folderHint && (
                    <Badge variant="outline" className="max-w-full rounded-lg px-2.5 py-1 font-mono text-[0.8125rem] leading-snug font-semibold">
                        {folderHint}
                    </Badge>
                )}
            </div>

            <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                    e.preventDefault();
                    void handleFile(e.dataTransfer.files?.[0]);
                }}
                className="group border-border bg-muted/20 hover:border-primary/50 hover:bg-muted/35 relative flex flex-col items-center justify-center rounded-2xl border border-dashed p-4 transition-colors"
            >
                <input id={inputId} type="file" accept="image/*" className="sr-only" onChange={(e) => void handleFile(e.target.files?.[0])} />

                {previewUrl ? (
                    <div className="w-full space-y-3">
                        <div className={`border-border bg-card relative w-full overflow-hidden rounded-xl border ${aspectClassName}`}>
                            <img src={previewUrl} alt={label} className="h-full w-full object-contain p-2" />
                            {conversionMeta && (
                                <Badge
                                    variant="soft"
                                    className="absolute top-2.5 left-2.5 max-w-full gap-1 rounded-lg px-2.5 py-1 text-[0.8125rem] leading-snug font-semibold"
                                >
                                    <Sparkles className="h-3 w-3" />
                                    <span>WEBP Ready</span>
                                </Badge>
                            )}
                            {conversionMeta && (
                                <Button
                                    type="button"
                                    size="icon-lg"
                                    variant="secondary"
                                    onClick={clearSelected}
                                    className="absolute top-2.5 right-2.5"
                                    title="Clear uploaded file"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </Button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-muted-foreground text-xs">
                                {conversionMeta ? (
                                    <span className="text-foreground font-medium">
                                        {conversionMeta.fileName} • {formatFileSize(conversionMeta.originalSize)} →{' '}
                                        <span className="text-primary font-semibold">{formatFileSize(conversionMeta.webpSize)}</span>
                                    </span>
                                ) : (
                                    <span>Current image active</span>
                                )}
                            </div>
                            <Button type="button" variant="outline" size="comfortable" asChild className="gap-1.5">
                                <Label htmlFor={inputId} className="cursor-pointer">
                                    {converting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                                    <span>{converting ? 'Converting...' : 'Replace Image'}</span>
                                </Label>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <Label htmlFor={inputId} className="flex w-full cursor-pointer flex-col items-center justify-center py-6 text-center">
                        <div className="bg-primary/10 text-primary mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl">
                            {converting ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                        </div>
                        <p className="text-foreground text-sm font-semibold">
                            {converting ? 'Converting to WebP...' : 'Click or drag & drop any image'}
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs">
                            Auto-converts PNG, JPG, JPEG, AVIF to compressed <span className="font-mono font-semibold">.webp</span>
                        </p>
                    </Label>
                )}
            </div>

            {onUrlChange && (
                <Input
                    id={`${inputId}-url`}
                    aria-label={`${label} URL`}
                    density="comfortable"
                    value={currentUrl ?? ''}
                    onChange={(e) => onUrlChange(e.target.value)}
                    placeholder="Or paste an existing image path / URL"
                    className="font-mono"
                />
            )}
        </div>
    );
}
