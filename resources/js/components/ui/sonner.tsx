import { CircleCheck, Info, LoaderCircle, OctagonX, TriangleAlert } from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

const Toaster = ({ ...props }: ToasterProps) => {
    return (
        <Sonner
            position="top-right"
            closeButton
            className="toaster group"
            icons={{
                success: (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        <CircleCheck className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                ),
                info: (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400">
                        <Info className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                ),
                warning: (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                        <TriangleAlert className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                ),
                error: (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary">
                        <OctagonX className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                ),
                loading: (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground/10 text-foreground">
                        <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={2.2} />
                    </span>
                ),
            }}
            toastOptions={{
                style: {
                    border: 'none',
                    borderWidth: 0,
                },
                classNames: {
                    toast: [
                        'group toast font-sans relative',
                        '!border-0 !border-none !ring-0 !outline-none',
                        '!rounded-2xl !pl-4 !pr-11 !py-3.5 !gap-3',
                        '!bg-white/75 dark:!bg-neutral-900/75',
                        'backdrop-blur-2xl backdrop-saturate-180',
                        '!text-foreground',
                        '!shadow-[0_20px_50px_-12px_rgba(0,0,0,0.22),0_6px_18px_-4px_rgba(0,0,0,0.08)]',
                    ].join(' '),
                    title: '!text-sm !font-semibold !tracking-tight !text-foreground',
                    description: '!text-xs !text-muted-foreground',
                    icon: '!w-7 !h-7 !m-0 shrink-0',
                    closeButton:
                        '!left-auto !right-2.5 !top-2.5 !translate-x-0 !translate-y-0 !h-6 !w-6 !rounded-full !border-0 !bg-foreground/5 hover:!bg-foreground/15 !text-foreground/70 hover:!text-foreground !transition-colors',
                    actionButton: '!rounded-full !border-0 !bg-primary !text-primary-foreground !font-semibold',
                    cancelButton: '!rounded-full !border-0 !bg-foreground/10 !text-foreground',
                },
            }}
            {...props}
        />
    );
};

export { Toaster };
