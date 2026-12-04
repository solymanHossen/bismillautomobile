import type { ImgHTMLAttributes } from 'react';

export const BRAND_LOGO_SRC = '/images/main-logo.jpg';

export default function AppLogoIcon({
    alt = 'বিসমিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার',
    className = '',
    ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
    return <img {...props} src={BRAND_LOGO_SRC} alt={alt} className={`object-contain ${className}`} width={1312} height={999} />;
}
