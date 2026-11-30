interface BrandLogoProps {
    className?: string;
    light?: boolean;
    compact?: boolean;
}

export function BrandLogo({ className = '', light = false, compact = false }: BrandLogoProps) {
    return (
        <div className={`flex items-center gap-3 cursor-pointer select-none ${className}`}>
            {/* Business Card Authentic Gear & Car Emblem */}
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full bg-gradient-to-br from-red-600 via-rose-600 to-amber-600 p-[2px] shadow-lg shadow-red-600/30">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center relative overflow-hidden">
                    {/* Metallic Cogwheel Gear Silhouette */}
                    <svg viewBox="0 0 100 100" className="w-full h-full text-slate-200">
                        <defs>
                            <linearGradient id="gearGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#DC2626" />
                                <stop offset="50%" stopColor="#EF4444" />
                                <stop offset="100%" stopColor="#F59E0B" />
                            </linearGradient>
                        </defs>
                        {/* Gear Outer Teeth */}
                        <g fill="url(#gearGrad)" opacity="0.9">
                            <rect x="45" y="2" width="10" height="12" rx="2" />
                            <rect x="45" y="86" width="10" height="12" rx="2" />
                            <rect x="2" y="45" width="12" height="10" rx="2" />
                            <rect x="86" y="45" width="12" height="10" rx="2" />
                            <rect x="15" y="15" width="11" height="11" rx="2" transform="rotate(45 20.5 20.5)" />
                            <rect x="74" y="15" width="11" height="11" rx="2" transform="rotate(45 79.5 20.5)" />
                            <rect x="15" y="74" width="11" height="11" rx="2" transform="rotate(45 20.5 79.5)" />
                            <rect x="74" y="74" width="11" height="11" rx="2" transform="rotate(45 79.5 79.5)" />
                        </g>

                        {/* Inner Ring */}
                        <circle cx="50" cy="50" r="36" fill="#0A0E17" stroke="url(#gearGrad)" strokeWidth="3" />

                        {/* Crossed Wrench & Piston */}
                        <path
                            d="M38 30L44 36M62 30L56 36M34 26C35 24 38 24 40 26L42 28L36 34L32 32C30 30 31 27 34 26Z"
                            stroke="#F59E0B"
                            strokeWidth="2"
                            strokeLinecap="round"
                            fill="#F59E0B"
                        />
                        <circle cx="62" cy="28" r="4" fill="#EF4444" />

                        {/* Red Sports Car Body */}
                        <path
                            d="M26 62C27 57 32 50 42 47L58 47C68 50 73 57 74 62L76 65C76 67 74 68 72 68H28C26 68 24 67 24 65L26 62Z"
                            fill="#DC2626"
                        />
                        {/* Windshield */}
                        <path
                            d="M36 53L42 48H58L64 53Z"
                            fill="#F8FAFC"
                            opacity="0.8"
                        />
                        {/* Headlights */}
                        <ellipse cx="30" cy="62" rx="3" ry="1.5" fill="#FEF08A" />
                        <ellipse cx="70" cy="62" rx="3" ry="1.5" fill="#FEF08A" />
                        {/* Wheels */}
                        <circle cx="34" cy="68" r="4" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
                        <circle cx="66" cy="68" r="4" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
                    </svg>
                </div>
            </div>

            {/* Typography */}
            <div className="text-left font-sans">
                <div className="flex items-center gap-1.5">
                    <span className={`text-base sm:text-lg font-black tracking-tight leading-none ${light ? 'text-white' : 'text-slate-900'}`}>
                        BISMILLAH
                    </span>
                    <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-gradient-to-r from-red-600 to-amber-500 text-white tracking-wider">
                        AUTO
                    </span>
                </div>
                {!compact && (
                    <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-xs font-serif font-bold text-amber-500">
                            বিস্মিল্লাহ্ অটোমোবাইল
                        </span>
                        <span className={`text-[10px] font-medium hidden sm:inline ${light ? 'text-slate-300' : 'text-slate-500'}`}>
                            • গাজীপুর
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}