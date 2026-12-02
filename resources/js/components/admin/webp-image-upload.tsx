import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
                    <label htmlFor={inputId} className="text-sm font-semibold text-foreground">
                        {label}
                    </label>
                    {description && <p className="text-xs text-muted-foreground">{description}</p>}
                </div>
                {folderHint && (
                    <Badge variant="outline" className="font-mono text-[11px]">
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
                className="group relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 p-4 transition-colors hover:border-primary/50 hover:bg-muted/35"
            >
                <input
                    id={inputId}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => void handleFile(e.target.files?.[0])}
                />

                {previewUrl ? (
                    <div className="w-full space-y-3">
                        <div className={`relative w-full overflow-hidden rounded-xl border border-border bg-card ${aspectClassName}`}>
                            <img src={previewUrl} alt={label} className="h-full w-full object-contain p-2" />
                            {conversionMeta && (
                                <Badge className="bg-primary text-primary-foreground absolute top-2.5 left-2.5 gap-1 text-[11px]">
                                    <Sparkles className="h-3 w-3" />
                                    <span>WEBP Ready</span>
                                </Badge>
                            )}
                            {conversionMeta && (
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="secondary"
                                    onClick={clearSelected}
                                    className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full"
                                    title="Clear uploaded file"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </Button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs text-muted-foreground">
                                {conversionMeta ? (
                                    <span className="font-medium text-foreground">
                                        {conversionMeta.fileName} • {formatFileSize(conversionMeta.originalSize)} →{' '}
                                        <span className="text-primary font-semibold">{formatFileSize(conversionMeta.webpSize)}</span>
                                    </span>
                                ) : (
                                    <span>Current image active</span>
                                )}
                            </div>
                            <Button type="button" variant="outline" size="sm" asChild className="h-8 gap-1.5 rounded-full">
                                <label htmlFor={inputId} className="cursor-pointer">
                                    {converting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                                    <span>{converting ? 'Converting...' : 'Replace Image'}</span>
                                </label>
                            </Button>
                        </div>
                    </div>
                ) : (
                    <label htmlFor={inputId} className="flex w-full cursor-pointer flex-col items-center justify-center py-6 text-center">
                        <div className="bg-primary/10 text-primary mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl">
                            {converting ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                        </div>
                        <p className="text-sm font-semibold text-foreground">
                            {converting ? 'Converting to WebP...' : 'Click or drag & drop any image'}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Auto-converts PNG, JPG, JPEG, AVIF to compressed <span className="font-mono font-semibold">.webp</span>
                        </p>
                    </label>
                )}
            </div>

            {onUrlChange && (
                <Input
                    value={currentUrl ?? ''}
                    onChange={(e) => onUrlChange(e.target.value)}
                    placeholder="Or paste an existing image path / URL"
                    className="h-9 text-xs font-mono"
                />
            )}
        </div>
    );
}
