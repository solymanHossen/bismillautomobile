import {
    Car,
    Check,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    Flag,
    Package,
    Paintbrush,
    ShieldCheck,
    Sparkles,
    Truck,
    Wrench,
    XCircle,
    type LucideIcon,
} from 'lucide-react';

export type BookingProcessKind = 'rental' | 'workshop' | 'job_card' | 'order';

interface StepDefinition {
    key: string;
    label: string;
    shortLabel: string;
    description: string;
    icon: LucideIcon;
}

const RENTAL_STEPS: StepDefinition[] = [
    {
        key: 'pending',
        label: 'Requested',
        shortLabel: 'Requested',
        description: 'Request received. Our Sky Net dispatch team is reviewing vehicle & chauffeur availability.',
        icon: Clock,
    },
    {
        key: 'confirmed',
        label: 'Confirmed',
        shortLabel: 'Confirmed',
        description: 'Your vehicle and chauffeur are confirmed and scheduled for pickup.',
        icon: ShieldCheck,
    },
    {
        key: 'on_trip',
        label: 'On Trip',
        shortLabel: 'On Trip',
        description: 'Chauffeur dispatched — your journey is currently underway.',
        icon: Car,
    },
    {
        key: 'completed',
        label: 'Completed',
        shortLabel: 'Completed',
        description: 'Trip completed safely. Thank you for travelling with Sky Net Rent A Car!',
        icon: Flag,
    },
];

const WORKSHOP_STEPS: StepDefinition[] = [
    {
        key: 'pending',
        label: 'Requested',
        shortLabel: 'Requested',
        description: 'Booking logged with our Porabari Bazar supervisor. We will confirm your bay slot shortly.',
        icon: Clock,
    },
    {
        key: 'confirmed',
        label: 'Confirmed',
        shortLabel: 'Confirmed',
        description: 'Appointment confirmed. Bring your vehicle in for supervisor inspection.',
        icon: ShieldCheck,
    },
    {
        key: 'in_progress',
        label: 'In Workshop',
        shortLabel: 'In Service',
        description: 'Our technicians are actively servicing your vehicle in the workshop bay.',
        icon: Wrench,
    },
    {
        key: 'completed',
        label: 'Completed',
        shortLabel: 'Completed',
        description: 'Service completed and verified. Your vehicle is ready!',
        icon: CheckCircle2,
    },
];

const JOB_CARD_STEPS: StepDefinition[] = [
    {
        key: 'inspection',
        label: 'Inspection',
        shortLabel: 'Inspect',
        description: 'Vehicle received and undergoing diagnostic inspection by your assigned mechanic.',
        icon: ClipboardCheck,
    },
    {
        key: 'working',
        label: 'Working',
        shortLabel: 'Working',
        description: 'Mechanical repair, denting, or part replacement is actively in progress.',
        icon: Wrench,
    },
    {
        key: 'painting',
        label: 'Painting',
        shortLabel: 'Paint',
        description: 'Surface preparation, booth painting, or finishing detailing underway.',
        icon: Paintbrush,
    },
    {
        key: 'ready',
        label: 'Ready',
        shortLabel: 'Ready',
        description: 'Quality verified! Your vehicle is ready for pickup at Porabari Bazar.',
        icon: Sparkles,
    },
    {
        key: 'delivered',
        label: 'Delivered',
        shortLabel: 'Delivered',
        description: 'Vehicle delivered. Thank you for trusting Bismillah Automobile!',
        icon: CheckCircle2,
    },
];

const ORDER_STEPS: StepDefinition[] = [
    {
        key: 'pending',
        label: 'Order Placed',
        shortLabel: 'Placed',
        description: 'Order received. Our Porabari Bazar parts desk is verifying stock & payment details.',
        icon: Package,
    },
    {
        key: 'confirmed',
        label: 'Confirmed',
        shortLabel: 'Confirmed',
        description: 'Order confirmed and packed for delivery or workshop pickup.',
        icon: Truck,
    },
    {
        key: 'delivered',
        label: 'Delivered',
        shortLabel: 'Delivered',
        description: 'Order delivered / picked up. Thank you for shopping with Bismillah Automobile!',
        icon: CheckCircle2,
    },
];

function normalizeStatus(kind: BookingProcessKind, rawStatus: string): string {
    const normalized = rawStatus.toLowerCase().trim();
    if (normalized === 'cancelled' || normalized === 'rejected') {
        return 'cancelled';
    }
    if (kind === 'workshop') {
        if (normalized === 'processing' || normalized === 'ongoing' || normalized === 'in_progress') {
            return 'in_progress';
        }
        if (normalized === 'delivered' || normalized === 'done') {
            return 'completed';
        }
    }
    if (kind === 'rental') {
        if (normalized === 'in_progress' || normalized === 'ongoing') {
            return 'on_trip';
        }
    }
    if (kind === 'order') {
        if (normalized === 'processing' || normalized === 'shipped') {
            return 'confirmed';
        }
        if (normalized === 'completed') {
            return 'delivered';
        }
    }
    return normalized;
}

interface BookingProcessStepperProps {
    kind: BookingProcessKind;
    status: string;
    compact?: boolean;
    showDescription?: boolean;
    className?: string;
}

export function BookingProcessStepper({
    kind,
    status,
    compact = false,
    showDescription = true,
    className = '',
}: BookingProcessStepperProps) {
    const steps =
        kind === 'rental'
            ? RENTAL_STEPS
            : kind === 'job_card'
              ? JOB_CARD_STEPS
              : kind === 'order'
                ? ORDER_STEPS
                : WORKSHOP_STEPS;
    const normalized = normalizeStatus(kind, status);

    if (normalized === 'cancelled') {
        return (
            <div
                className={`border-destructive/25 bg-destructive/8 text-destructive flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${className}`}
            >
                <XCircle className="h-4 w-4 shrink-0" />
                <span>
                    {kind === 'order'
                        ? 'This order was cancelled. You can place a new order anytime.'
                        : 'This booking was cancelled. Need a new schedule? You can book again anytime.'}
                </span>
            </div>
        );
    }

    const activeIdx = Math.max(
        0,
        steps.findIndex((step) => step.key === normalized),
    );
    const activeStep = steps[activeIdx] ?? steps[0];
    const isFinished = activeIdx === steps.length - 1;
    const halfColPercent = 100 / (steps.length * 2);
    const fullTrackPercent = ((steps.length - 1) / steps.length) * 100;
    const filledTrackPercent = steps.length > 1 ? (activeIdx / steps.length) * 100 : 0;

    return (
        <div className={`space-y-3 ${className}`}>
            {/* Connected Visual Progress Rail */}
            <div className="relative pt-1">
                {/* Background track */}
                <div
                    className={`bg-muted absolute h-1 rounded-full ${compact ? 'top-[16px]' : 'top-[19px]'}`}
                    style={{
                        left: `${halfColPercent}%`,
                        width: `${fullTrackPercent}%`,
                    }}
                    aria-hidden="true"
                />
                {/* Filled progress track */}
                <div
                    className={`bg-primary absolute h-1 rounded-full transition-all duration-500 ${compact ? 'top-[16px]' : 'top-[19px]'}`}
                    style={{
                        left: `${halfColPercent}%`,
                        width: `${filledTrackPercent}%`,
                    }}
                    aria-hidden="true"
                />

                <ol
                    className="relative grid gap-1"
                    style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
                >
                    {steps.map((step, idx) => {
                        const Icon = step.icon;
                        const isDone = idx < activeIdx || (idx === activeIdx && isFinished);
                        const isCurrent = idx === activeIdx && !isFinished;

                        return (
                            <li key={step.key} className="flex flex-col items-center text-center">
                                <div
                                    className={`relative z-10 flex items-center justify-center rounded-full border-2 transition-all duration-300 ${
                                        compact ? 'h-7 w-7' : 'h-8 w-8'
                                    } ${
                                        isDone
                                            ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                                            : isCurrent
                                              ? 'border-primary bg-card text-primary ring-primary/20 shadow-xs ring-4'
                                              : 'border-border bg-card text-muted-foreground'
                                    }`}
                                >
                                    {isDone ? (
                                        <Check className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={3} />
                                    ) : (
                                        <Icon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                                    )}
                                </div>
                                <span
                                    className={`mt-1.5 leading-tight ${compact ? 'text-[10px]' : 'text-[11px]'} ${
                                        isCurrent
                                            ? 'text-primary font-extrabold'
                                            : isDone
                                              ? 'text-foreground font-bold'
                                              : 'text-muted-foreground font-medium'
                                    }`}
                                >
                                    {compact ? step.shortLabel : step.label}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            </div>

            {showDescription && (
                <div
                    className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        isFinished
                            ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                            : 'bg-primary/[0.06] text-foreground/85'
                    }`}
                >
                    <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            isFinished ? 'bg-emerald-500' : 'bg-primary animate-pulse'
                        }`}
                        aria-hidden="true"
                    />
                    <span>
                        <strong className="font-bold">{activeStep.label}:</strong> {activeStep.description}
                    </span>
                </div>
            )}
        </div>
    );
}
