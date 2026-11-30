interface BrandLogoProps {
    className?: string;
    light?: boolean;
}

export function BrandLogo({ className = '', light = false }: BrandLogoProps) {
    return (
        <div className={`flex flex-col items-start justify-center cursor-pointer select-none ${className}`}>
            <svg
                viewBox="0 0 110 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={`w-20 h-5 transition-colors ${light ? 'text-white' : 'text-slate-900'}`}
            >
                <path
                    d="M4 17C10 17 16 16.8 20 16C26 15 34 9 42 6C50 3.2 64 3.8 75 7.5C83 10.2 91 13.5 97 15.5C102 16.5 106 17 108 17"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                />
                <path
                    d="M34 9.5C39 7 48 5.5 60 5.5C70 5.5 77 7.5 81 9.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeOpacity="0.75"
                />
                <circle cx="26" cy="17.5" r="3" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="86" cy="17.5" r="3" stroke="currentColor" strokeWidth="1.8" />
                <path
                    d="M2 18H20M32 18H80M92 18H108"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                />
            </svg>
            <div className="flex items-baseline gap-1 mt-0.5">
                <span className={`text-sm sm:text-base font-black tracking-[0.22em] uppercase font-sans leading-none ${light ? 'text-white' : 'text-slate-900'}`}>
                    AUTODRIVE
                </span>
                <span className={`text-[9px] font-bold tracking-wider uppercase ${light ? 'text-primary' : 'text-primary'}`}>
                    • BISMILLAH
                </span>
            </div>
        </div>
    );
}