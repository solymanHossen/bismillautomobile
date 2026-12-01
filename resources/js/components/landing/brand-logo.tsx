interface BrandLogoProps {
    className?: string;
    light?: boolean;
}

export function BrandLogo({ className = '', light = false }: BrandLogoProps) {
    return (
        <div className={`flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none ${className}`}>
            <img
                src="/images/bismillah-emblem.png"
                alt="Bismillah Auto Emblem"
                className="h-9 sm:h-11 w-auto object-contain shrink-0"
            />

            <div className="flex flex-col items-start justify-center font-sans leading-none">
                <span
                    className={`text-lg sm:text-xl font-black tracking-tight uppercase leading-none ${
                        light ? 'text-primary-foreground' : 'text-foreground'
                    }`}
                >
                    BISMILLAH
                </span>
                <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-md bg-primary text-primary-foreground text-[10px] sm:text-[11px] font-black uppercase tracking-[0.22em] leading-none shadow-xs">
                    AUTO
                </span>
            </div>
        </div>
    );
}
