import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown, Loader2, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
interface Option {
    id: number;
    name: string;
    designation?: string;
}
export function EmployeeSelect({
    value,
    onChange,
    initial,
    id,
    disabled,
    placeholder = 'Choose employee',
    allowClear = false,
}: {
    value: number | null;
    onChange: (value: number | null) => void;
    initial?: Option | null;
    id: string;
    disabled?: boolean;
    placeholder?: string;
    allowClear?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<Option | null>(initial ?? null);
    const [options, setOptions] = useState<Option[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setLoading(true);
            setError('');
            try {
                const response = await fetch(`/admin/employees/options?q=${encodeURIComponent(query)}`, {
                    signal: controller.signal,
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                });
                if (!response.ok) throw new Error('Could not load employees. Please reopen and try again.');
                const data = await response.json();
                setOptions(data.employees);
            } catch (error) {
                if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'Could not load employees.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 250);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [open, query]);
    return (
        <Popover
            open={open}
            onOpenChange={(value) => {
                setOpen(value);
                if (value) setLoading(true);
            }}
            modal
        >
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    disabled={disabled}
                    type="button"
                    variant="outline"
                    size="comfortable"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full min-w-0 justify-between font-normal"
                >
                    <span className="truncate">{value && selected ? selected.name : placeholder}</span>
                    <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                onCloseAutoFocus={(event) => {
                    // A freshly opened calendar owns focus; do not restore it to this closing picker.
                    if (document.querySelector('[data-picker-popover][data-state="open"]')) event.preventDefault();
                }}
                align="start"
                className="w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-3rem)] min-w-56 p-2"
            >
                <div className="relative">
                    <Search className="text-muted-foreground absolute top-3 left-3 size-4" />
                    <Input
                        aria-label="Search employees"
                        value={query}
                        maxLength={100}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setLoading(true);
                        }}
                        placeholder="Name or phone…"
                        className="pl-9"
                    />
                </div>
                {allowClear && (
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={disabled}
                        className="mt-2 min-h-11 w-full justify-between px-3 font-normal"
                        onClick={() => {
                            setSelected(null);
                            onChange(null);
                            setOpen(false);
                        }}
                    >
                        {placeholder}
                        {!value && <Check className="size-4 shrink-0" />}
                    </Button>
                )}
                <div className="mt-2 max-h-56 overflow-y-auto" role="listbox" aria-label="Employees" aria-busy={loading}>
                    {loading ? (
                        <div className="text-muted-foreground flex justify-center gap-2 p-4 text-sm">
                            <Loader2 className="size-4 animate-spin" />
                            Loading…
                        </div>
                    ) : error ? (
                        <p role="alert" className="text-destructive p-3 text-sm">
                            {error}
                        </p>
                    ) : options.length === 0 ? (
                        <p className="text-muted-foreground p-3 text-sm">No employees found.</p>
                    ) : (
                        options.map((option) => (
                            <Button
                                key={option.id}
                                type="button"
                                variant="ghost"
                                role="option"
                                aria-selected={value === option.id}
                                onClick={() => {
                                    setSelected(option);
                                    onChange(option.id);
                                    setOpen(false);
                                }}
                                className="h-auto min-h-11 w-full justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-normal"
                            >
                                <span className="min-w-0">
                                    <span className="block truncate font-medium">{option.name}</span>
                                    {option.designation && <span className="text-muted-foreground block truncate text-xs">{option.designation}</span>}
                                </span>
                                {value === option.id && <Check className="size-4 shrink-0" />}
                            </Button>
                        ))
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
