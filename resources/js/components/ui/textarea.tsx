import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

const textareaVariants = cva(
    'flex min-h-24 w-full rounded-xl border border-input px-3 py-3 text-base leading-relaxed ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    { variants: { density: { default: 'bg-background', comfortable: 'bg-card shadow-none' } }, defaultVariants: { density: 'default' } },
);
type TextareaProps = React.ComponentProps<'textarea'> & VariantProps<typeof textareaVariants>;
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, density, ...props }, ref) => (
    <textarea ref={ref} data-slot="textarea" className={cn(textareaVariants({ density }), className)} {...props} />
));
Textarea.displayName = 'Textarea';
export { Textarea };
