import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface DatePickerProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    density?: 'default' | 'comfortable';
    id?: string;
    name?: string;
    min?: string;
    max?: string;
    today?: string;
    required?: boolean;
    disabled?: boolean;
    clearable?: boolean;
    'aria-label'?: string;
    'aria-invalid'?: boolean;
}

export function parsePickerDate(value?: string): Date | undefined {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(0);
    date.setFullYear(year, month - 1, day);
    date.setHours(12, 0, 0, 0);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : undefined;
}
export function pickerDateValue(date: Date): string {
    return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function DatePicker({
    value,
    onChange,
    placeholder = 'Select date',
    className,
    density = 'default',
    id,
    name,
    min,
    max,
    today,
    required = false,
    disabled = false,
    clearable = !required,
    'aria-label': ariaLabel,
    'aria-invalid': ariaInvalid,
}: DatePickerProps) {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const selected = parsePickerDate(value);
    const minimum = parsePickerDate(min);
    const maximum = parsePickerDate(max);
    const current = parsePickerDate(today) ?? new Date();
    const currentValue = pickerDateValue(current);
    const todayAllowed = (!min || currentValue >= min) && (!max || currentValue <= max);
    const start = minimum ?? new Date(Math.min(1900, selected?.getFullYear() ?? 1900), 0, 1);
    const end = maximum ?? new Date(Math.max(current.getFullYear() + 10, selected?.getFullYear() ?? 0), 11, 31);
    const choose = (next: string) => {
        onChange(next);
        setOpen(false);
    };
    useEffect(() => {
        if (disabled) setOpen(false);
    }, [disabled]);
    return (
        <Popover
            open={open}
            onOpenChange={(next) => {
                if (!disabled) setOpen(next);
            }}
        >
            <div className="relative min-w-0">
                <Input
                    type="date"
                    name={name}
                    value={value}
                    min={min}
                    max={max}
                    required={required}
                    disabled={disabled}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="sr-only"
                    onChange={(event) => onChange(event.target.value)}
                    onInvalid={(event) => {
                        event.preventDefault();
                        trigger.current?.focus();
                        setOpen(true);
                    }}
                />
                <PopoverTrigger asChild>
                    <Button
                        ref={trigger}
                        id={id}
                        type="button"
                        variant="outline"
                        disabled={disabled}
                        aria-label={ariaLabel}
                        aria-invalid={ariaInvalid}
                        data-slot="date-picker-trigger"
                        className={cn(
                            'bg-card aria-invalid:border-destructive h-10 w-full min-w-0 justify-start gap-2.5 rounded-xl px-3 text-left font-normal shadow-none',
                            density === 'comfortable' && 'h-12 text-base',
                            !selected && 'text-muted-foreground',
                            className,
                        )}
                    >
                        <CalendarDays className="text-primary size-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">
                            {selected ? selected.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : placeholder}
                        </span>
                        <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
                    </Button>
                </PopoverTrigger>
            </div>
            <PopoverContent
                portalContainer={trigger.current?.closest<HTMLElement>('[data-slot="dialog-content"]')}
                collisionBoundary={trigger.current?.closest<HTMLElement>('[data-slot="dialog-content"]')}
                onInteractOutside={(event) => {
                    if (event.target instanceof Element && event.target.closest('[data-slot="select-content"]')) event.preventDefault();
                }}
                onOpenAutoFocus={(event) => event.preventDefault()}
                data-picker-popover
                onEscapeKeyDown={(event) => {
                    event.preventDefault();
                    if (!document.querySelector('[role="listbox"]')) setOpen(false);
                }}
                align="start"
                collisionPadding={16}
                sideOffset={8}
                aria-label="Choose date"
                className="border-border z-[80] flex max-h-[min(32rem,var(--radix-popover-content-available-height))] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl p-3 shadow-xl"
            >
                <div className="min-h-0 overflow-y-auto overscroll-contain">
                    <Calendar
                        mode="single"
                        required
                        selected={selected}
                        defaultMonth={selected ?? current}
                        today={current}
                        captionLayout="dropdown"
                        startMonth={start}
                        endMonth={end}
                        disabled={[...(minimum ? [{ before: minimum }] : []), ...(maximum ? [{ after: maximum }] : [])]}
                        onSelect={(date) => choose(pickerDateValue(date))}
                        autoFocus
                    />
                </div>
                <div className="border-border bg-popover mt-3 flex shrink-0 items-center justify-between gap-2 border-t pt-3">
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={!todayAllowed}
                        onClick={() => choose(currentValue)}
                        className="h-10 rounded-xl"
                    >
                        Today
                    </Button>
                    {clearable && value ? (
                        <Button type="button" size="sm" variant="ghost" onClick={() => choose('')} className="text-muted-foreground h-10 rounded-xl">
                            Clear date
                        </Button>
                    ) : (
                        <span className="text-muted-foreground px-2 text-[11px]">Day / month / year</span>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
