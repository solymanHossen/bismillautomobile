import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { useId, useState } from 'react';

export interface FaqItem {
    question: string;
    answer: string;
}
interface FaqSectionProps {
    faqs?: FaqItem[];
}

export function FaqSection({ faqs = [] }: FaqSectionProps) {
    const [openIdx, setOpenIdx] = useState<number | null>(0);
    const prefix = useId();
    if (!faqs.length) return null;
    return (
        <section
            id="faq"
            aria-labelledby={`${prefix}-heading`}
            className="bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-14 font-sans sm:py-20"
        >
            <div className="bg-muted/30 pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
            <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14 lg:px-8">
                <div>
                    <p className="text-primary mb-2 text-sm font-extrabold tracking-[0.14em] uppercase">FAQ</p>
                    <h2 id={`${prefix}-heading`} className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                        Frequently asked questions
                    </h2>
                    <p className="text-muted-foreground mt-4 text-base leading-7">
                        Helpful answers about our workshop, auto parts and rental services.
                    </p>
                    <div className="bg-card mt-6 rounded-3xl p-5 sm:p-6">
                        <p className="text-base font-extrabold">Still have a question?</p>
                        <p className="text-muted-foreground mt-2 mb-4 text-sm leading-6">Our team can help you plan your service or journey.</p>
                        <Button variant="secondary" asChild className="h-11 rounded-xl text-sm font-bold">
                            <Link href="/contact">
                                <MessageCircle className="text-primary size-4" aria-hidden="true" />
                                Contact our team
                            </Link>
                        </Button>
                    </div>
                </div>
                <div className="space-y-3">
                    {faqs.map((item, index) => {
                        const open = openIdx === index;
                        const triggerId = `${prefix}-question-${index}`;
                        const answerId = `${prefix}-answer-${index}`;
                        return (
                            <div key={item.question} className="bg-card overflow-hidden rounded-2xl border-0 shadow-xs">
                                <h3>
                                    <button
                                        id={triggerId}
                                        type="button"
                                        aria-expanded={open}
                                        aria-controls={answerId}
                                        onClick={() => setOpenIdx(open ? null : index)}
                                        className="focus-visible:ring-primary flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl px-5 py-5 text-left text-base leading-6 font-bold outline-none focus-visible:ring-2 focus-visible:ring-inset sm:px-6"
                                    >
                                        <span className="min-w-0 break-words">{item.question}</span>
                                        <span
                                            className={`flex size-9 shrink-0 items-center justify-center rounded-full ${open ? 'bg-primary/7 text-primary' : 'bg-muted text-muted-foreground'}`}
                                            aria-hidden="true"
                                        >
                                            <ChevronDown
                                                className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                                            />
                                        </span>
                                    </button>
                                </h3>
                                <div id={answerId} role="region" aria-labelledby={triggerId} hidden={!open} className="px-5 pb-6 sm:px-6">
                                    <p className="text-muted-foreground text-base leading-7 break-words">{item.answer}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
