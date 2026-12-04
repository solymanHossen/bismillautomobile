import AppLogoIcon from '@/components/app-logo-icon';

interface BrandLogoProps {
    className?: string;
}

export function BrandLogo({ className = '' }: BrandLogoProps) {
    return (
        <div className={`group flex shrink-0 items-center select-none ${className}`}>
            <AppLogoIcon className="h-16 w-auto shrink-0 object-contain" />
        </div>
    );
}
