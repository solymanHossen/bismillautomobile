export default function AppLogo() {
    return (
        <div className="flex min-w-0 items-center gap-3 overflow-hidden">
            <img src="/images/bismillah-emblem.png" alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <span className="text-sidebar-foreground block text-base leading-5 font-black tracking-[.02em]">BISMILLAH</span>
                <span className="text-primary mt-1 block text-xs leading-4 font-bold tracking-[.22em]">AUTOMOBILE</span>
            </div>
        </div>
    );
}
