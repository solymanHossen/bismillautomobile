import { usePage } from '@inertiajs/react';
import { useEffect, useState, type ImgHTMLAttributes } from 'react';

export const BRAND_LOGO_SRC = '/images/main-logo.jpg';
export const BRAND_LOGO_ALT = 'বিসমিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার';

interface BrandPageProps {
    [key: string]: unknown;
    siteSettings?: {
        brandLogo?: string;
        brandLogoAlt?: string;
    };
}

export default function AppLogoIcon({ alt, src, className = '', onError, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
    const page = usePage<BrandPageProps>();
    const dynamicSrc = src || page?.props?.siteSettings?.brandLogo || BRAND_LOGO_SRC;
    const dynamicAlt = alt ?? page?.props?.siteSettings?.brandLogoAlt ?? BRAND_LOGO_ALT;

    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [dynamicSrc]);

    const resolvedSrc = failed ? BRAND_LOGO_SRC : dynamicSrc;

    return (
        <img
            {...props}
            src={resolvedSrc}
            alt={dynamicAlt}
            onError={(event) => {
                if (!failed && resolvedSrc !== BRAND_LOGO_SRC) {
                    setFailed(true);
                }
                onError?.(event);
            }}
            className={`object-contain ${className}`}
            width={1312}
            height={999}
        />
    );
}
