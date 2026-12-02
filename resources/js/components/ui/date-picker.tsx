import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { CalendarIcon, X } from 'lucide-react';
import { useState } from 'react';

interface DatePickerProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

function parseYmd(value: string): Date | undefined {
    if (!value) return undefined;
    const [y, m, d] = value.split('-').map(Number);
    if (!y || !m || !d) return undefined;
    return new Date(y, m - 1, d);
}

function formatYmd(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatReadable(date: Date): string {
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function DatePicker({ value, onChange, placeholder = 'Pick a date', className }: DatePickerProps) {
    const [open, setOpen] = useState(false);
    const selectedDate = parseYmd(value);

    return (
        <Popover open={open} onOpenChange={setOpen} modal={true}>
            <div className="relative flex items-center">
                <PopoverTrigger asChild>
                    <Button
                        type="button"
                        variant="outline"
                        className={cn(
                            'h-10 w-full justify-start text-left font-normal',
                            !selectedDate && 'text-muted-foreground',
                            selectedDate && 'pr-8',
                            className,
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate">{selectedDate ? formatReadable(selectedDate) : placeholder}</span>
                    </Button>
                </PopoverTrigger>
                {selectedDate && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onChange('');
                        }}
                        className="text-muted-foreground hover:text-foreground absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full hover:bg-muted"
                        title="Clear date"
                    >
                        <X className="h-3 w-3" />
                    </button>
                )}
            </div>
            <PopoverContent className="z-[80] w-auto p-3" align="start">
                <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                        onChange(date ? formatYmd(date) : '');
                        setOpen(false);
                    }}
                    autoFocus
                />
            </PopoverContent>
        </Popover>
    );
}
