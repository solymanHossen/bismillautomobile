interface BrandLogoProps {
    className?: string;
    light?: boolean;
}

export function BrandLogo({ className = '', light = false }: BrandLogoProps) {
    return (
        <div className={`flex items-center gap-3 cursor-pointer select-none group ${className}`}>
            <img
                src="/images/bismillah-emblem.png"
                alt="Bismillah Auto Emblem"
                className="h-9 sm:h-11 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
            />

            <div className="flex flex-col items-start justify-center font-sans leading-none">
                <span
                    className={`text-[18px] sm:text-[21px] font-black tracking-[0.03em] uppercase leading-none ${
                        light ? 'text-primary-foreground' : 'text-foreground'
                    }`}
                >
                    BISMILLAH
                </span>

                <div className="mt-1.5 flex items-center gap-2">
                    <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                        <span className="w-[3px] h-2.5 bg-primary -skew-x-12 rounded-[1px]" />
                        <span className="w-[3px] h-2.5 bg-primary/60 -skew-x-12 rounded-[1px]" />
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.42em] text-primary leading-none">
                        AUTO
                    </span>
                </div>
            </div>
        </div>
    );
}
