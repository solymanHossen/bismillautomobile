export default function AppLogo() {
    return (
        <div className="flex items-center gap-2.5 overflow-hidden">
            <img
                src="/images/bismillah-emblem.png"
                alt="Bismillah Auto Emblem"
                className="h-7 w-auto shrink-0 object-contain"
            />
            <div className="flex flex-col items-start justify-center leading-none truncate">
                <span className="text-sm font-black tracking-tight uppercase text-sidebar-foreground leading-none">
                    BISMILLAH
                </span>
                <div className="mt-1 flex items-center gap-1.5">
                    <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                        <span className="w-[2.5px] h-2 bg-primary -skew-x-12 rounded-[1px]" />
                        <span className="w-[2.5px] h-2 bg-primary/60 -skew-x-12 rounded-[1px]" />
                    </span>
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.35em] text-primary leading-none">
                        AUTO
                    </span>
                </div>
            </div>
        </div>
    );
}
