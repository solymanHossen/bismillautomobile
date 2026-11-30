interface BrandLogoProps {
    className?: string;
    light?: boolean;
}

export function BrandLogo({ className = '', light = false }: BrandLogoProps) {
    return (
        <div className={`flex cursor-pointer items-center gap-2.5 select-none ${className}`}>
            <div className="bg-foreground ring-primary relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full p-1 shadow-md ring-2 sm:h-11 sm:w-11">
                <svg viewBox="0 0 100 100" className="h-full w-full">
                    {/* Outer Red Gear Cog Teeth */}
                    <g fill="currentColor" className="text-primary">
                        <rect x="46" y="2" width="8" height="10" rx="1.5" />
                        <rect x="46" y="88" width="8" height="10" rx="1.5" />
                        <rect x="2" y="46" width="10" height="8" rx="1.5" />
                        <rect x="88" y="46" width="10" height="8" rx="1.5" />
                        <rect x="15" y="15" width="9" height="9" rx="1.5" transform="rotate(45 19.5 19.5)" />
                        <rect x="76" y="15" width="9" height="9" rx="1.5" transform="rotate(45 80.5 19.5)" />
                        <rect x="15" y="76" width="9" height="9" rx="1.5" transform="rotate(45 19.5 80.5)" />
                        <rect x="76" y="76" width="9" height="9" rx="1.5" transform="rotate(45 80.5 80.5)" />
                    </g>
                    {/* Inner Dark Disc */}
                    <circle cx="50" cy="50" r="35" fill="currentColor" className="text-foreground" stroke="currentColor" strokeWidth="2.5" />

                    {/* Crossed Tools */}
                    <path
                        d="M38 28L44 34M62 28L56 34"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className="text-primary-foreground opacity-90"
                    />
                    <circle cx="50" cy="30" r="3" fill="currentColor" className="text-primary" />

                    {/* Red Sports Car */}
                    <path
                        d="M26 62C28 55 34 50 42 47L58 47C66 50 72 55 74 62L76 66C76 68 74 69 71 69H29C26 69 24 68 24 66L26 62Z"
                        fill="currentColor"
                        className="text-primary"
                    />
                    <path d="M35 53L40 48H60L65 53Z" fill="currentColor" className="text-primary-foreground opacity-90" />
                    <ellipse cx="30" cy="63" rx="3" ry="1.5" fill="currentColor" className="text-primary-foreground" />
                    <ellipse cx="70" cy="63" rx="3" ry="1.5" fill="currentColor" className="text-primary-foreground" />
                    <circle cx="34" cy="69" r="4" fill="currentColor" className="text-foreground" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="66" cy="69" r="4" fill="currentColor" className="text-foreground" stroke="currentColor" strokeWidth="1.5" />
                </svg>
            </div>

            <div className="flex items-center gap-1.5 font-sans">
                <span
                    className={`text-xl leading-none font-black tracking-tight sm:text-2xl ${light ? 'text-primary-foreground' : 'text-foreground'}`}
                >
                    BISMILLAH
                </span>
                <span className="bg-primary text-primary-foreground rounded-lg px-2 py-0.5 text-xs font-black tracking-wider uppercase shadow-xs sm:text-sm">
                    AUTO
                </span>
            </div>
        </div>
    );
}
