import * as React from 'react';
import { Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InputOTPContextValue {
    value: string;
    maxLength: number;
    disabled?: boolean;
    activeIndex: number | null;
    setActiveIndex: (idx: number | null) => void;
    handleInputChange: (idx: number, char: string) => void;
    handleKeyDown: (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
    handlePaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
    registerRef: (idx: number, el: HTMLInputElement | null) => void;
}

const InputOTPContext = React.createContext<InputOTPContextValue | null>(null);

interface InputOTPProps {
    maxLength?: number;
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    className?: string;
    containerClassName?: string;
    children: React.ReactNode;
    autoFocus?: boolean;
}

export function InputOTP({
    maxLength = 6,
    value,
    onChange,
    disabled = false,
    className,
    containerClassName,
    children,
    autoFocus = true,
}: InputOTPProps) {
    const [activeIndex, setActiveIndex] = React.useState<number | null>(autoFocus ? 0 : null);
    const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);

    const registerRef = React.useCallback((idx: number, el: HTMLInputElement | null) => {
        inputRefs.current[idx] = el;
    }, []);

    React.useEffect(() => {
        if (autoFocus && inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
    }, [autoFocus]);

    const focusAt = (idx: number) => {
        const clamped = Math.max(0, Math.min(maxLength - 1, idx));
        inputRefs.current[clamped]?.focus();
        setActiveIndex(clamped);
    };

    const handleInputChange = (idx: number, raw: string) => {
        if (disabled) return;
        const digits = raw.replace(/\D/g, '');
        if (!digits) {
            const chars = value.padEnd(maxLength, ' ').split('');
            chars[idx] = ' ';
            onChange(chars.join('').trimEnd().replace(/\s/g, ''));
            return;
        }

        const chars = Array.from({ length: maxLength }, (_, i) => value[i] ?? '');
        let cursor = idx;
        for (const ch of digits) {
            if (cursor >= maxLength) break;
            chars[cursor] = ch;
            cursor++;
        }

        const nextValue = chars.join('').slice(0, maxLength);
        onChange(nextValue);

        if (cursor < maxLength) {
            focusAt(cursor);
        } else {
            focusAt(maxLength - 1);
        }
    };

    const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        if (e.key === 'Backspace') {
            e.preventDefault();
            const chars = Array.from({ length: maxLength }, (_, i) => value[i] ?? '');
            if (chars[idx]) {
                chars[idx] = '';
                onChange(chars.join(''));
            } else if (idx > 0) {
                chars[idx - 1] = '';
                onChange(chars.join(''));
                focusAt(idx - 1);
            }
        } else if (e.key === 'ArrowLeft' && idx > 0) {
            e.preventDefault();
            focusAt(idx - 1);
        } else if (e.key === 'ArrowRight' && idx < maxLength - 1) {
            e.preventDefault();
            focusAt(idx + 1);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, maxLength);
        if (!pasted) return;
        e.preventDefault();
        onChange(pasted);
        focusAt(Math.min(pasted.length, maxLength - 1));
    };

    return (
        <InputOTPContext.Provider
            value={{
                value,
                maxLength,
                disabled,
                activeIndex,
                setActiveIndex,
                handleInputChange,
                handleKeyDown,
                handlePaste,
                registerRef,
            }}
        >
            <div className={cn('flex items-center justify-center gap-2', containerClassName, className)}>
                {children}
            </div>
        </InputOTPContext.Provider>
    );
}

export function InputOTPGroup({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('flex items-center gap-1.5 sm:gap-2', className)} {...props} />;
}

export function InputOTPSlot({ index, className }: { index: number; className?: string }) {
    const ctx = React.useContext(InputOTPContext);
    if (!ctx) {
        throw new Error('InputOTPSlot must be used inside InputOTP');
    }

    const char = ctx.value[index] ?? '';
    const isActive = ctx.activeIndex === index;

    return (
        <input
            ref={(el) => ctx.registerRef(index, el)}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            disabled={ctx.disabled}
            value={char}
            aria-label={`Digit ${index + 1}`}
            onFocus={(e) => {
                ctx.setActiveIndex(index);
                e.currentTarget.select();
            }}
            onBlur={() => ctx.setActiveIndex(null)}
            onChange={(e) => ctx.handleInputChange(index, e.target.value)}
            onKeyDown={(e) => ctx.handleKeyDown(index, e)}
            onPaste={ctx.handlePaste}
            className={cn(
                'border-input bg-background text-foreground flex h-12 w-10 rounded-xl border text-center font-mono text-lg font-extrabold shadow-xs transition-all duration-150 outline-none sm:h-13 sm:w-12 sm:text-xl',
                'focus:border-primary focus:ring-primary/25 focus:ring-[3px]',
                isActive && 'border-primary ring-primary/25 ring-[3px]',
                char && 'border-primary/50 bg-primary/[0.03]',
                ctx.disabled && 'cursor-not-allowed opacity-50',
                className,
            )}
        />
    );
}

export function InputOTPSeparator({ className }: { className?: string }) {
    return (
        <div role="separator" className={cn('text-muted-foreground/60 flex items-center px-0.5', className)}>
            <Minus className="h-4 w-4" />
        </div>
    );
}
