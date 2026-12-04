import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

const inputVariants = cva(
    'flex w-full border border-input px-3 py-2 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    {
        variants: {
            density: {
                default: 'h-10 rounded-md bg-background text-base md:text-sm',
                comfortable: 'h-12 rounded-xl bg-card text-base shadow-none md:text-base',
            },
        },
        defaultVariants: { density: 'default' },
    },
);
type InputProps = React.ComponentProps<'input'> & VariantProps<typeof inputVariants>;
const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, density, ...props }, ref) => (
    <input ref={ref} data-slot="input" type={type} className={cn(inputVariants({ density }), className)} {...props} />
));
Input.displayName = 'Input';
export { Input, inputVariants };
