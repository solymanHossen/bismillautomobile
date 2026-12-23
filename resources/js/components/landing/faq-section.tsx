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
            className="bg-background text-foreground relative isolate scroll-mt-24 overflow-hidden py-10 font-sans sm:py-20"
        >
            <div className="bg-muted/30 pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
            <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 sm:gap-8 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14 lg:px-8">
                <div>
                    <p className="text-primary mb-1.5 text-xs font-extrabold tracking-[0.14em] uppercase sm:mb-2 sm:text-sm">FAQ</p>
                    <h2 id={`${prefix}-heading`} className="text-[1.5rem] leading-tight font-extrabold tracking-[-0.035em] sm:text-4xl">
                        Frequently asked questions
                    </h2>
                    <p className="text-muted-foreground mt-2 text-sm leading-6 sm:mt-4 sm:text-base sm:leading-7">
                        Helpful answers about our workshop, auto parts and rental services.
                    </p>
                    <div className="bg-card mt-5 rounded-2xl p-4 sm:mt-6 sm:rounded-3xl sm:p-6">
                        <p className="text-sm font-extrabold sm:text-base">Still have a question?</p>
                        <p className="text-muted-foreground mt-1.5 mb-3.5 text-xs leading-5 sm:mt-2 sm:mb-4 sm:text-sm sm:leading-6">
                            Our team can help you plan your service or journey.
                        </p>
                        <Button variant="secondary" asChild className="h-10 rounded-xl text-xs font-bold sm:h-11 sm:text-sm">
                            <Link href="/contact">
                                <MessageCircle className="text-primary size-4" aria-hidden="true" />
                                Contact our team
                            </Link>
                        </Button>
                    </div>
                </div>
                <div className="space-y-2.5 sm:space-y-3">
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
                                        className="focus-visible:ring-primary flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl px-4 py-4 text-left text-sm leading-5 font-bold outline-none focus-visible:ring-2 focus-visible:ring-inset sm:min-h-16 sm:gap-4 sm:px-6 sm:py-5 sm:text-base sm:leading-6"
                                    >
                                        <span className="min-w-0 break-words">{item.question}</span>
                                        <span
                                            className={`flex size-8 shrink-0 items-center justify-center rounded-full sm:size-9 ${open ? 'bg-primary/7 text-primary' : 'bg-muted text-muted-foreground'}`}
                                            aria-hidden="true"
                                        >
                                            <ChevronDown
                                                className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                                            />
                                        </span>
                                    </button>
                                </h3>
                                <div id={answerId} role="region" aria-labelledby={triggerId} hidden={!open} className="px-4 pb-4 sm:px-6 sm:pb-6">
                                    <p className="text-muted-foreground text-sm leading-6 break-words sm:text-base sm:leading-7">{item.answer}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
