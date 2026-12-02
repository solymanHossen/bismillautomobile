import { Link } from '@inertiajs/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export interface FaqItem {
    question: string;
    answer: string;
}

interface FaqSectionProps {
    faqs?: FaqItem[];
}

export function FaqSection({ faqs = [] }: FaqSectionProps) {
    const [openIdx, setOpenIdx] = useState<number | null>(0);

    if (faqs.length === 0) return null;

    return (
        <section id="faq" className="text-foreground relative overflow-hidden py-16 font-sans sm:py-24">
            {/* Soft Overall Primary-Tinted Premium Gradient */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 3.5%, var(--background)) 0%, var(--background) 55%, color-mix(in oklch, var(--primary) 3%, var(--background)) 100%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
                    {/* Left Minimal Header */}
                    <div className="space-y-4 text-left lg:col-span-5">
                        <span className="text-primary text-[11px] font-bold tracking-[0.18em] uppercase">
                            Frequently Asked Questions
                        </span>
                        <h2 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                            Clear Answers Before You Book
                        </h2>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                            Everything you need to know about our workshop servicing, genuine spare parts, and Sky Net Rent A Car fleet.
                        </p>

                        <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="text-primary hover:bg-primary/10 -ml-3 h-9 rounded-full px-3.5 text-xs font-semibold"
                        >
                            <Link href="/services" className="gap-1.5">
                                Explore Workshop Services
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </Button>
                    </div>

                    {/* Right Borderless Shadow-Driven Accordion */}
                    <div className="space-y-3 lg:col-span-7">
                        {faqs.map((item, idx) => {
                            const isOpen = openIdx === idx;

                            return (
                                <div
                                    key={idx}
                                    className={`bg-card/95 overflow-hidden rounded-2xl backdrop-blur-xl transition-all duration-300 ${
                                        isOpen
                                            ? 'shadow-[0_16px_40px_-12px_rgba(0,0,0,0.12),0_4px_12px_-4px_rgba(0,0,0,0.05)]'
                                            : 'shadow-[0_6px_20px_-8px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.1)]'
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenIdx(isOpen ? null : idx)}
                                        aria-expanded={isOpen}
                                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                                    >
                                        <span className="text-foreground text-[14.5px] leading-snug font-bold sm:text-[15px]">
                                            {item.question}
                                        </span>
                                        <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                                                isOpen
                                                    ? 'bg-primary text-primary-foreground rotate-180'
                                                    : 'bg-muted/70 text-muted-foreground'
                                            }`}
                                        >
                                            <ChevronDown className="h-4 w-4" />
                                        </span>
                                    </button>

                                    <div
                                        className={`grid transition-all duration-300 ease-out ${
                                            isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                        }`}
                                    >
                                        <div className="overflow-hidden">
                                            <p className="text-muted-foreground px-5 pb-4 text-[13.5px] leading-relaxed">
                                                {item.answer}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
