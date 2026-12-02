import { Plus } from 'lucide-react';
import { useState } from 'react';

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
        <section
            id="faq"
            className="text-foreground relative overflow-hidden py-16 font-sans sm:py-24"
        >
            {/* Premium Ambient Primary-Tinted Gradient & Soft Spotlights */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(135deg, color-mix(in oklch, var(--primary) 3.5%, var(--background)) 0%, var(--background) 50%, color-mix(in oklch, var(--primary) 4%, var(--background)) 100%)',
                }}
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 12% 20%, color-mix(in oklch, var(--primary) 6.5%, transparent) 0%, transparent 45%), radial-gradient(circle at 88% 85%, color-mix(in oklch, var(--primary) 5.5%, transparent) 0%, transparent 45%)',
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
                {/* Signature Site Header */}
                <div className="space-y-2 text-left">
                    <div className="flex items-center gap-2">
                        <div className="bg-primary h-4 w-1 rounded-full" />
                        <span className="text-primary text-xs font-semibold tracking-widest uppercase">
                            FAQ
                        </span>
                    </div>
                    <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Frequently Asked Questions
                    </h2>
                </div>

                {/* Full-Width Premium Elevated Accordion */}
                <div className="space-y-3.5">
                    {faqs.map((item, idx) => {
                        const isOpen = openIdx === idx;
                        const numberLabel = String(idx + 1).padStart(2, '0');

                        return (
                            <div
                                key={idx}
                                className={`bg-card/95 group relative overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
                                    isOpen
                                        ? 'border-primary/40 shadow-[0_20px_48px_-16px_color-mix(in_oklch,var(--primary)_22%,transparent),0_8px_20px_-8px_rgba(0,0,0,0.08)]'
                                        : 'border-border/60 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_14px_32px_-12px_rgba(0,0,0,0.1)]'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        setOpenIdx(isOpen ? null : idx)
                                    }
                                    aria-expanded={isOpen}
                                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left sm:px-7 sm:py-5"
                                >
                                    <div className="flex min-w-0 items-center gap-4">
                                        <span
                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold transition-all duration-300 ${
                                                isOpen
                                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                                    : 'bg-muted/80 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                                            }`}
                                        >
                                            {numberLabel}
                                        </span>
                                        <span className="text-foreground text-[15px] leading-snug font-bold tracking-tight sm:text-base">
                                            {item.question}
                                        </span>
                                    </div>

                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                                            isOpen
                                                ? 'border-primary/30 bg-primary/10 text-primary rotate-45'
                                                : 'border-border/70 bg-background/80 text-muted-foreground group-hover:border-primary/30 group-hover:text-primary'
                                        }`}
                                    >
                                        <Plus className="h-4 w-4" />
                                    </span>
                                </button>

                                <div
                                    className={`grid transition-all duration-300 ease-out ${
                                        isOpen
                                            ? 'grid-rows-[1fr] opacity-100'
                                            : 'grid-rows-[0fr] opacity-0'
                                    }`}
                                >
                                    <div className="overflow-hidden">
                                        <div className="border-border/50 mx-5 border-t pt-3.5 pb-6 pl-[52px] sm:mx-7">
                                            <p className="text-muted-foreground text-sm leading-relaxed sm:text-[15px]">
                                                {item.answer}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
