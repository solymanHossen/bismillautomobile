import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { parsePickerDate, pickerDateValue, type DatePickerProps } from './date-picker';

export function MonthPicker({
    value,
    onChange,
    id,
    name,
    placeholder = 'Select month',
    className,
    density = 'default',
    today,
    required = false,
    disabled = false,
    clearable = !required,
    min,
    max,
    'aria-label': ariaLabel,
    'aria-invalid': ariaInvalid,
}: DatePickerProps) {
    const current = parsePickerDate(today) ?? new Date();
    const selected = parsePickerDate(`${value}-01`);
    const [yearOpen, setYearOpen] = useState(false);
    const [open, setOpen] = useState(false);
    const [year, setYear] = useState(selected?.getFullYear() ?? current.getFullYear());
    const trigger = useRef<HTMLButtonElement>(null);
    const startYear = min ? Number(min.slice(0, 4)) : Math.min(1900, selected?.getFullYear() ?? 1900);
    const endYear = max ? Number(max.slice(0, 4)) : Math.max(current.getFullYear() + 10, selected?.getFullYear() ?? 0);
    const years = Array.from({ length: endYear - startYear + 1 }, (_, index) => startYear + index);
    const currentMonth = pickerDateValue(current).slice(0, 7);
    const allowed = (month: string) => (!min || month >= min) && (!max || month <= max);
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
                if (!disabled) {
                    if (next) setYear(selected?.getFullYear() ?? current.getFullYear());
                    setOpen(next);
                }
            }}
        >
            <div className="relative min-w-0">
                <Input
                    type="month"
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
                        setYear(selected?.getFullYear() ?? current.getFullYear());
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
                        data-slot="month-picker-trigger"
                        className={cn(
                            'bg-card aria-invalid:border-destructive h-10 w-full min-w-0 justify-start gap-2.5 rounded-xl px-3 text-left font-normal shadow-none',
                            density === 'comfortable' && 'h-12 text-base',
                            !selected && 'text-muted-foreground',
                            className,
                        )}
                    >
                        <CalendarDays className="text-primary size-4 shrink-0" />
                        <span className="min-w-0 flex-1 truncate">
                            {selected ? selected.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : placeholder}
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
                data-picker-popover
                onEscapeKeyDown={(event) => {
                    event.preventDefault();
                    if (!document.querySelector('[role="listbox"]')) setOpen(false);
                }}
                align="start"
                collisionPadding={16}
                sideOffset={8}
                aria-label="Choose month"
                className="z-[80] max-h-[var(--radix-popover-content-available-height)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl p-3 shadow-xl"
            >
                <div className="mb-3 flex items-center justify-between gap-3">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-10 rounded-xl"
                        aria-label="Previous year"
                        disabled={year <= startYear}
                        onClick={() => setYear(year - 1)}
                    >
                        <ChevronLeft className="size-4" />
                    </Button>
                    <Select open={yearOpen} onOpenChange={setYearOpen} value={String(year)} onValueChange={(next) => setYear(Number(next))}>
                        <SelectTrigger aria-label="Choose year" className="h-10 w-auto gap-3 rounded-xl border-transparent font-semibold shadow-none">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent
                            portalContainer={trigger.current?.closest<HTMLElement>('[data-slot="dialog-content"]')}
                            onEscapeKeyDown={(event) => {
                                event.preventDefault();
                                setYearOpen(false);
                            }}
                            className="z-[100] max-h-64 rounded-xl"
                        >
                            {years.map((option) => (
                                <SelectItem key={option} value={String(option)} className="min-h-9 rounded-lg">
                                    {option}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-10 rounded-xl"
                        aria-label="Next year"
                        disabled={year >= endYear}
                        onClick={() => setYear(year + 1)}
                    >
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label={`Months in ${year}`}>
                    {Array.from({ length: 12 }, (_, month) => {
                        const key = `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}`;
                        const date = new Date(year, month, 1);
                        return (
                            <Button
                                key={key}
                                type="button"
                                variant={value === key ? 'default' : 'ghost'}
                                disabled={!allowed(key)}
                                aria-pressed={value === key}
                                aria-label={date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                                onClick={() => choose(key)}
                                className={cn('h-12 rounded-xl font-normal', currentMonth === key && value !== key && 'bg-muted font-semibold')}
                            >
                                {date.toLocaleDateString('en-GB', { month: 'short' })}
                            </Button>
                        );
                    })}
                </div>
                <div className="border-border mt-3 flex items-center justify-between gap-2 border-t pt-3">
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-10 rounded-xl"
                        disabled={!allowed(currentMonth)}
                        onClick={() => choose(currentMonth)}
                    >
                        This month
                    </Button>
                    {clearable && value && (
                        <Button type="button" size="sm" variant="ghost" className="text-muted-foreground h-10 rounded-xl" onClick={() => choose('')}>
                            Clear month
                        </Button>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
