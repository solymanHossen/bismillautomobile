import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function ProcessJourney() {
    const steps = [
        {
            num: '01',
            title: 'Inquire or Book',
            desc: 'Submit your reservation online or ring our Porabari Bazar hotline for instantaneous dispatch attention.'
        },
        {
            num: '02',
            title: 'Diagnostic or Dispatch',
            desc: 'Multi-point vehicle inspection with transparent itemized estimate, or immediate sanitized rental car allocation.'
        },
        {
            num: '03',
            title: 'Precision Execution',
            desc: 'OEM mechanical repair and heated paint baking, or a smooth highway journey with an expert chauffeur.'
        },
        {
            num: '04',
            title: 'Clean Handover',
            desc: 'Comprehensive road test verification, sparkling clean foam wash, and warranty-backed invoice.'
        }
    ];

    return (
        <section id="process" className="py-24 bg-white text-slate-900 border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                    <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-700 font-semibold px-3 py-1">
                        Service Workflow
                    </Badge>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-950 tracking-tight">
                        Our 4-Step Process
                    </h2>
                    <p className="text-slate-600 text-base leading-relaxed">
                        A systematic, transparent customer journey ensuring zero delays and total reliability.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                    {steps.map((st, i) => (
                        <Card
                            key={i}
                            className="border-slate-200 bg-slate-50/50 shadow-sm hover:shadow-md transition-all space-y-3 p-6"
                        >
                            <span className="text-3xl font-extrabold font-mono text-rose-600 block">
                                {st.num}
                            </span>
                            <CardTitle className="text-lg font-bold text-slate-950">
                                {st.title}
                            </CardTitle>
                            <CardDescription className="text-xs text-slate-600 leading-relaxed font-normal">
                                {st.desc}
                            </CardDescription>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
