interface BrandLogoProps {
    className?: string;
    light?: boolean;
}

export function BrandLogo({ className = '', light = false }: BrandLogoProps) {
    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
                <svg
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6 text-primary-foreground"
                >
                    <path
                        d="M8 29C10.5 24.5 14 20 20 18L26 15C31 12.5 37 13.5 40 18C42 21 44 26 44 29"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <path
                        d="M6 31C10 31 13 31 16 31M32 31C35 31 38 31 42 31"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <circle cx="16" cy="31" r="3" stroke="currentColor" strokeWidth="2.5" />
                    <circle cx="32" cy="31" r="3" stroke="currentColor" strokeWidth="2.5" />
                    <path
                        d="M17 22H29C32 22 34 24 35 27H13L17 22Z"
                        fill="currentColor"
                        fillOpacity="0.25"
                    />
                </svg>
            </div>
            <div className="text-left font-sans">
                <div className="flex items-center gap-1.5">
                    <span className={`text-sm sm:text-base font-extrabold tracking-tight ${light ? 'text-white' : 'text-foreground'}`}>
                        BISMILLAH
                    </span>
                    <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-primary text-primary-foreground tracking-widest">
                        AUTO
                    </span>
                </div>
                <div className={`text-[10px] tracking-wider font-semibold uppercase ${light ? 'text-slate-300' : 'text-muted-foreground'}`}>
                    & Sky Net Rent A Car
                </div>
            </div>
        </div>
    );
}
