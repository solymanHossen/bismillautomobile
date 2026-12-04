import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import { DayPicker, type DayButtonProps, type DropdownProps } from 'react-day-picker';

import { Button, buttonVariants } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function CalendarDropdown({ options, value, onChange, disabled, 'aria-label': ariaLabel }: DropdownProps) {
    const trigger = React.useRef<HTMLButtonElement>(null);
    const [open, setOpen] = React.useState(false);
    return (
        <Select
            open={open}
            onOpenChange={setOpen}
            disabled={disabled}
            value={String(value)}
            onValueChange={(next) => onChange?.({ target: { value: next } } as React.ChangeEvent<HTMLSelectElement>)}
        >
            <SelectTrigger
                ref={trigger}
                aria-label={ariaLabel}
                className="hover:bg-muted h-9 w-auto min-w-0 gap-1 rounded-lg border-transparent bg-transparent px-1.5 text-xs font-medium shadow-none [&>span]:line-clamp-none [&>svg]:size-3.5"
            >
                <SelectValue />
            </SelectTrigger>
            <SelectContent
                portalContainer={trigger.current?.closest<HTMLElement>('[data-slot="dialog-content"]')}
                onEscapeKeyDown={(event) => {
                    event.preventDefault();
                    setOpen(false);
                }}
                className="z-[100] max-h-64 rounded-xl"
                position="popper"
            >
                {options?.map((option) => (
                    <SelectItem key={option.value} value={String(option.value)} disabled={option.disabled} className="min-h-9 rounded-lg">
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function CalendarDayButton({ day, modifiers, className, ...props }: DayButtonProps) {
    const ref = React.useRef<HTMLButtonElement>(null);
    React.useEffect(() => {
        if (modifiers.focused) ref.current?.focus();
    }, [modifiers.focused]);
    return (
        <Button
            ref={ref}
            type="button"
            variant="ghost"
            data-day={day.isoDate}
            data-selected={modifiers.selected || undefined}
            data-today={modifiers.today || undefined}
            className={cn(
                'data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:hover:bg-primary/90 data-[selected=true]:hover:text-primary-foreground aspect-square h-auto min-h-9 w-full rounded-xl p-0 text-sm font-normal',
                modifiers.today && !modifiers.selected && 'bg-muted font-semibold',
                className,
            )}
            {...props}
        />
    );
}

function Calendar({ className, classNames, components, showOutsideDays = true, ...props }: CalendarProps) {
    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            className={cn('relative w-full p-0', className)}
            classNames={{
                months: 'relative flex w-full flex-col gap-4 sm:flex-row',
                month: 'flex w-full min-w-0 flex-col gap-3',
                month_caption: 'flex min-h-11 w-full items-center justify-center px-9',
                caption_label: 'text-sm font-semibold',
                dropdowns: 'flex min-w-0 items-center justify-center gap-0.5',
                nav: 'pointer-events-none absolute inset-x-0 top-1 flex items-center justify-between',
                button_previous: cn(buttonVariants({ variant: 'ghost' }), 'text-muted-foreground pointer-events-auto size-9 rounded-xl p-0'),
                button_next: cn(buttonVariants({ variant: 'ghost' }), 'text-muted-foreground pointer-events-auto size-9 rounded-xl p-0'),
                month_grid: 'w-full border-collapse',
                weekdays: 'grid grid-cols-7',
                weekday: 'py-2 text-center text-[11px] font-medium text-muted-foreground',
                week: 'mt-1 grid w-full grid-cols-7 gap-0.5',
                day: 'relative min-w-0 p-0 text-center focus-within:z-20',
                day_button: '',
                selected: '',
                today: '',
                outside: 'text-muted-foreground/55',
                disabled: 'text-muted-foreground opacity-30',
                hidden: 'invisible',
                ...classNames,
            }}
            components={{
                Chevron: ({ orientation }) => (orientation === 'left' ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />),
                Dropdown: CalendarDropdown,
                DayButton: CalendarDayButton,
                ...components,
            }}
            {...props}
        />
    );
}
Calendar.displayName = 'Calendar';
export { Calendar };
