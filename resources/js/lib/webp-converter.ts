/**
 * Convert any browser-supported image File (PNG, JPG, JPEG, BMP, GIF, AVIF, WebP)
 * into an optimized `.webp` File on the client before uploading.
 */
export async function convertImageToWebP(
    file: File,
    options: { maxWidth?: number; maxHeight?: number; quality?: number } = {},
): Promise<File> {
    const { maxWidth = 1600, maxHeight = 1600, quality = 0.88 } = options;

    const bitmap = await loadImageForCanvas(file);
    let { width, height } = bitmap;

    if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Canvas 2D context unavailable for WebP conversion.');
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bitmap.source, 0, 0, width, height);
    bitmap.cleanup?.();

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (result) => {
                if (!result) {
                    reject(new Error('Failed to encode image as WebP.'));
                    return;
                }
                resolve(result);
            },
            'image/webp',
            quality,
        );
    });

    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-').toLowerCase() || 'image';
    return new File([blob], `${baseName}.webp`, {
        type: 'image/webp',
        lastModified: Date.now(),
    });
}

/**
 * Generate a lightweight, universally supported PNG version of a brand logo
 * for transactional emails (Gmail, Outlook, Apple Mail) without CID attachments.
 */
export async function convertImageToEmailPng(file: File, maxWidth = 360): Promise<File> {
    const bitmap = await loadImageForCanvas(file);
    let { width, height } = bitmap;

    if (width > maxWidth) {
        const ratio = maxWidth / width;
        width = maxWidth;
        height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Canvas 2D context unavailable for PNG conversion.');
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(bitmap.source, 0, 0, width, height);
    bitmap.cleanup?.();

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
            if (!result) {
                reject(new Error('Failed to encode logo as PNG.'));
                return;
            }
            resolve(result);
        }, 'image/png');
    });

    return new File([blob], 'email-logo.png', {
        type: 'image/png',
        lastModified: Date.now(),
    });
}

async function loadImageForCanvas(
    file: File,
): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup?: () => void }> {
    if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(file);
        return {
            source: bitmap,
            width: bitmap.width,
            height: bitmap.height,
            cleanup: () => bitmap.close(),
        };
    }

    const objectUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error('Unable to load image for WebP conversion.'));
            image.src = objectUrl;
        });
        return {
            source: img,
            width: img.naturalWidth,
            height: img.naturalHeight,
            cleanup: () => URL.revokeObjectURL(objectUrl),
        };
    } catch (error) {
        URL.revokeObjectURL(objectUrl);
        throw error;
    }
}

export function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
