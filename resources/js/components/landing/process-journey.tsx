export function ProcessJourney() {
    const steps = [
        {
            num: '01',
            title: 'Inquire or Book',
            desc: 'Submit your request online or call our Porabari Bazar line for immediate attention.'
        },
        {
            num: '02',
            title: 'Diagnostic or Dispatch',
            desc: 'Thorough vehicle check with itemized quote, or immediate rental car allocation.'
        },
        {
            num: '03',
            title: 'Precision Execution',
            desc: 'OEM mechanical repair and paint baking, or a smooth air-conditioned journey.'
        },
        {
            num: '04',
            title: 'Clean Handover',
            desc: 'Final quality road test, sparkling exterior wash, and warranty-backed invoice.'
        }
    ];

    return (
        <section id="process" className="py-24 bg-[#090B0E] text-white border-b border-white/10">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <span className="text-xs uppercase font-mono tracking-widest text-rose-500 font-semibold">
                        Service Workflow
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        Our 4-Step Process
                    </h2>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Systematic execution ensuring zero delays and total transparency.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                    {steps.map((st, i) => (
                        <div
                            key={i}
                            className="p-8 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3 hover:border-white/20 transition-all"
                        >
                            <span className="text-2xl font-bold font-mono text-rose-500 block">
                                {st.num}
                            </span>
                            <h3 className="text-base font-bold text-white tracking-tight">
                                {st.title}
                            </h3>
                            <p className="text-xs text-slate-400 leading-relaxed font-light">
                                {st.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
