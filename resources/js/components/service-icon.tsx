import type { ServiceDetail } from '@/data/services';
import { cn } from '@/lib/utils';
import { Car, Cog, Cpu, Droplets, Gauge, Hammer, ShieldCheck, Sparkles, SprayCan, Wrench, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

type IconService = Pick<ServiceDetail, 'slug' | 'iconName' | 'iconImage'>;
interface ServiceIconProps {
    service: IconService;
    inverse?: boolean;
    className?: string;
}
const BUNDLED_SERVICES = new Set(['dent-repair', 'paint', 'engine', 'gearbox', 'car-wash']);
const FALLBACK_ICONS: Record<string, LucideIcon> = {
    hammer: Hammer,
    'spray-can': SprayCan,
    cpu: Cpu,
    cog: Cog,
    droplets: Droplets,
    car: Car,
    'shield-check': ShieldCheck,
    sparkles: Sparkles,
    gauge: Gauge,
};

/** The supplied artwork uses one asset per service, tinted by the current UI state. */
export function ServiceIcon({ service, inverse = false, className }: ServiceIconProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const supplied = service.iconImage;
    const bundled =
        BUNDLED_SERVICES.has(service.slug) &&
        (!supplied || supplied === `/images/services/${service.slug}.png` || supplied === `/images/icon-${service.slug}.png`);
    const src = bundled ? `/images/services/${service.slug}.png` : supplied;
    const Fallback = FALLBACK_ICONS[service.iconName] ?? Wrench;
    return (
        <span
            className={cn('text-primary inline-flex size-8 shrink-0 items-center justify-center', inverse && 'text-primary-foreground', className)}
            aria-hidden="true"
        >
            {bundled ? (
                <span className="block size-full" style={{ filter: 'drop-shadow(0 0 0 currentColor)' }}>
                    <span
                        className="block size-full bg-current"
                        style={{
                            maskImage: `url("${src}")`,
                            WebkitMaskImage: `url("${src}")`,
                            maskSize: 'contain',
                            WebkitMaskSize: 'contain',
                            maskRepeat: 'no-repeat',
                            WebkitMaskRepeat: 'no-repeat',
                            maskPosition: 'center',
                            WebkitMaskPosition: 'center',
                        }}
                    />
                </span>
            ) : src && failedSrc !== src ? (
                <img
                    src={src}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailedSrc(src)}
                    className={cn('size-full rounded-lg object-contain', inverse && 'brightness-0 invert')}
                />
            ) : (
                <Fallback className="size-2/3" strokeWidth={1.75} />
            )}
        </span>
    );
}
