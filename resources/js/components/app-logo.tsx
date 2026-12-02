export default function AppLogo() {
    return (
        <div className="flex items-center gap-3 overflow-hidden py-1">
            <img
                src="/images/bismillah-emblem.png"
                alt="Bismillah Auto Emblem"
                className="h-9 w-auto shrink-0 object-contain"
            />
            <div className="flex flex-col items-start justify-center leading-none truncate">
                <span className="text-base font-black tracking-tight uppercase text-sidebar-foreground leading-none">
                    BISMILLAH
                </span>
                <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
                        <span className="w-[3px] h-2.5 bg-primary -skew-x-12 rounded-[1px]" />
                        <span className="w-[3px] h-2.5 bg-primary/60 -skew-x-12 rounded-[1px]" />
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.32em] text-primary leading-none">
                        AUTO
                    </span>
                </div>
            </div>
        </div>
    );
}
