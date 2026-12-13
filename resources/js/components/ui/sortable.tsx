import {
    closestCenter,
    defaultDropAnimationSideEffects,
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MeasuringStrategy,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
    type Announcements,
    type DraggableAttributes,
    type DraggableSyntheticListeners,
    type DragEndEvent,
    type DragOverEvent,
    type DragStartEvent,
    type DropAnimation,
    type UniqueIdentifier,
} from '@dnd-kit/core';
import { restrictToHorizontalAxis, restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
    arrayMove,
    horizontalListSortingStrategy,
    rectSortingStrategy,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/utils';

const INTERACTIVE_SELECTOR =
    'button, a, input, select, textarea, label, [role="button"], [role="combobox"], [role="menuitem"], [data-radix-collection-item], [data-no-dnd]';

class SmartMouseSensor extends MouseSensor {
    static activators = [
        {
            eventName: 'onMouseDown' as const,
            handler: ({ nativeEvent }: React.MouseEvent) => {
                if (nativeEvent.button !== 0) return false;
                const target = nativeEvent.target as HTMLElement | null;
                if (!target) return false;
                if (target.closest('[data-slot="sortable-item-handle"]')) return true;
                if (target.closest(INTERACTIVE_SELECTOR)) return false;
                return true;
            },
        },
    ];
}

class HandleTouchSensor extends TouchSensor {
    static activators = [
        {
            eventName: 'onTouchStart' as const,
            handler: ({ nativeEvent }: React.TouchEvent) => {
                const target = nativeEvent.target as HTMLElement | null;
                if (!target) return false;
                return Boolean(target.closest('[data-slot="sortable-item-handle"]'));
            },
        },
    ];
}

type Orientation = 'vertical' | 'horizontal' | 'mixed';

interface SortableRootContextValue<T> {
    id: string;
    items: UniqueIdentifier[];
    valueMap: Map<UniqueIdentifier, T>;
    activeId: UniqueIdentifier | null;
    overId: UniqueIdentifier | null;
    orientation: Orientation;
    flatCursor: boolean;
}

const SortableRootContext = React.createContext<SortableRootContextValue<unknown> | null>(null);

function useSortableRootContext(consumerName: string) {
    const context = React.useContext(SortableRootContext);
    if (!context) {
        throw new Error(`\`${consumerName}\` must be used within \`Sortable\``);
    }
    return context;
}

export interface SortableProps<T> {
    value: T[];
    onValueChange?: (items: T[]) => void;
    onMove?: (event: { items: T[]; activeIndex: number; overIndex: number }) => void;
    getItemValue: (item: T) => UniqueIdentifier;
    orientation?: Orientation;
    restrictToContainer?: boolean;
    flatCursor?: boolean;
    onDragStart?: (activeId: UniqueIdentifier) => void;
    onDragOver?: (overId: UniqueIdentifier | null) => void;
    onDragEnd?: () => void;
    children: React.ReactNode;
}

function Sortable<T>({
    value,
    onValueChange,
    onMove,
    getItemValue,
    orientation = 'vertical',
    restrictToContainer = false,
    flatCursor = false,
    onDragStart,
    onDragOver,
    onDragEnd,
    children,
}: SortableProps<T>) {
    const id = React.useId();
    const [activeId, setActiveId] = React.useState<UniqueIdentifier | null>(null);
    const [overId, setOverId] = React.useState<UniqueIdentifier | null>(null);

    const sensors = useSensors(
        useSensor(SmartMouseSensor, {
            activationConstraint: { distance: 4 },
        }),
        useSensor(HandleTouchSensor, {
            activationConstraint: { delay: 80, tolerance: 6 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const items = React.useMemo(() => value.map((item) => getItemValue(item)), [value, getItemValue]);

    const valueMap = React.useMemo(() => {
        const map = new Map<UniqueIdentifier, T>();
        for (const item of value) {
            map.set(getItemValue(item), item);
        }
        return map;
    }, [value, getItemValue]);

    const modifiers = React.useMemo(() => {
        const list = [];
        if (orientation === 'vertical') list.push(restrictToVerticalAxis);
        else if (orientation === 'horizontal') list.push(restrictToHorizontalAxis);
        if (restrictToContainer) list.push(restrictToParentElement);
        return list;
    }, [orientation, restrictToContainer]);

    const announcements: Announcements = React.useMemo(
        () => ({
            onDragStart({ active }) {
                const idx = items.indexOf(active.id) + 1;
                return `Picked up sortable item at position ${idx} of ${items.length}.`;
            },
            onDragOver({ active, over }) {
                if (!over) return undefined;
                const from = items.indexOf(active.id) + 1;
                const to = items.indexOf(over.id) + 1;
                return `Moved item from position ${from} to position ${to} of ${items.length}.`;
            },
            onDragEnd({ active, over }) {
                if (!over) return 'Sortable item dropped.';
                const to = items.indexOf(over.id) + 1;
                return `Dropped item ${String(active.id)} at position ${to} of ${items.length}.`;
            },
            onDragCancel() {
                return 'Sorting cancelled.';
            },
        }),
        [items],
    );

    const handleDragStart = React.useCallback(
        (event: DragStartEvent) => {
            setActiveId(event.active.id);
            setOverId(event.active.id);
            document.body.style.cursor = 'grabbing';
            onDragStart?.(event.active.id);
        },
        [onDragStart],
    );

    const handleDragOver = React.useCallback(
        (event: DragOverEvent) => {
            const nextOver = event.over?.id ?? null;
            setOverId(nextOver);
            onDragOver?.(nextOver);
        },
        [onDragOver],
    );

    const handleDragEnd = React.useCallback(
        (event: DragEndEvent) => {
            const { active, over } = event;
            document.body.style.cursor = '';

            if (over && active.id !== over.id) {
                const activeIndex = value.findIndex((item) => getItemValue(item) === active.id);
                const overIndex = value.findIndex((item) => getItemValue(item) === over.id);

                if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
                    const reordered = arrayMove(value, activeIndex, overIndex);
                    if (onMove) {
                        onMove({ items: reordered, activeIndex, overIndex });
                    } else {
                        onValueChange?.(reordered);
                    }
                }
            }

            setActiveId(null);
            setOverId(null);
            onDragEnd?.();
        },
        [value, getItemValue, onMove, onValueChange, onDragEnd],
    );

    const handleDragCancel = React.useCallback(() => {
        document.body.style.cursor = '';
        setActiveId(null);
        setOverId(null);
        onDragEnd?.();
    }, [onDragEnd]);

    const contextValue = React.useMemo<SortableRootContextValue<T>>(
        () => ({
            id,
            items,
            valueMap,
            activeId,
            overId,
            orientation,
            flatCursor,
        }),
        [id, items, valueMap, activeId, overId, orientation, flatCursor],
    );

    return (
        <SortableRootContext.Provider value={contextValue as SortableRootContextValue<unknown>}>
            <DndContext
                id={id}
                sensors={sensors}
                modifiers={modifiers}
                collisionDetection={closestCenter}
                measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
                accessibility={{ announcements }}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
                onDragCancel={handleDragCancel}
            >
                {children}
            </DndContext>
        </SortableRootContext.Provider>
    );
}

export interface SortableContentProps extends React.ComponentPropsWithoutRef<'div'> {
    asChild?: boolean;
}

const SortableContent = React.forwardRef<HTMLDivElement, SortableContentProps>(
    ({ asChild = false, className, children, ...props }, ref) => {
        const { items, orientation } = useSortableRootContext('SortableContent');

        const strategy = React.useMemo(() => {
            if (orientation === 'horizontal') return horizontalListSortingStrategy;
            if (orientation === 'mixed') return rectSortingStrategy;
            return verticalListSortingStrategy;
        }, [orientation]);

        const Comp = asChild ? Slot : 'div';

        return (
            <SortableContext items={items} strategy={strategy}>
                <Comp ref={ref} data-slot="sortable-content" className={className} {...props}>
                    {children}
                </Comp>
            </SortableContext>
        );
    },
);
SortableContent.displayName = 'SortableContent';

interface SortableItemContextValue {
    id: UniqueIdentifier;
    attributes: DraggableAttributes;
    listeners: DraggableSyntheticListeners;
    setActivatorNodeRef: (element: HTMLElement | null) => void;
    isDragging: boolean;
    disabled?: boolean;
}

const SortableItemContext = React.createContext<SortableItemContextValue | null>(null);

function useSortableItemContext(consumerName: string) {
    const context = React.useContext(SortableItemContext);
    if (!context) {
        throw new Error(`\`${consumerName}\` must be used within \`SortableItem\``);
    }
    return context;
}

export interface SortableItemProps extends React.ComponentPropsWithoutRef<'div'> {
    value: UniqueIdentifier;
    asHandle?: boolean;
    /** Attach pointer drag listeners to the row container without setting role="button" (use when a SortableItemHandle is present). */
    dragOnRow?: boolean;
    asChild?: boolean;
    disabled?: boolean;
}

const SortableItem = React.forwardRef<HTMLDivElement, SortableItemProps>(
    ({ value, asHandle = false, dragOnRow = false, asChild = false, disabled = false, className, style, ...props }, forwardedRef) => {
        const { flatCursor } = useSortableRootContext('SortableItem');

        const {
            attributes,
            listeners,
            setNodeRef,
            setActivatorNodeRef,
            transform,
            transition,
            isDragging,
        } = useSortable({
            id: value,
            disabled,
            transition: {
                duration: 220,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            },
        });

        const composedRef = React.useCallback(
            (node: HTMLDivElement | null) => {
                setNodeRef(node);
                if (typeof forwardedRef === 'function') {
                    forwardedRef(node);
                } else if (forwardedRef) {
                    forwardedRef.current = node;
                }
            },
            [setNodeRef, forwardedRef],
        );

        const composedStyle = React.useMemo<React.CSSProperties>(
            () => ({
                transform: CSS.Translate.toString(transform),
                transition,
                ...style,
            }),
            [transform, transition, style],
        );

        const itemContext = React.useMemo<SortableItemContextValue>(
            () => ({
                id: value,
                attributes,
                listeners,
                setActivatorNodeRef,
                isDragging,
                disabled,
            }),
            [value, attributes, listeners, setActivatorNodeRef, isDragging, disabled],
        );

        const Comp = asChild ? Slot : 'div';

        const rowInteractive = (asHandle || dragOnRow) && !disabled;

        return (
            <SortableItemContext.Provider value={itemContext}>
                <Comp
                    ref={composedRef}
                    data-slot="sortable-item"
                    data-dragging={isDragging ? '' : undefined}
                    data-disabled={disabled ? '' : undefined}
                    style={composedStyle}
                    {...(asHandle && !disabled ? attributes : {})}
                    {...(rowInteractive ? listeners : {})}
                    className={cn(
                        isDragging && 'z-10',
                        rowInteractive && (flatCursor ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'),
                        className,
                    )}
                    {...props}
                />
            </SortableItemContext.Provider>
        );
    },
);
SortableItem.displayName = 'SortableItem';

export interface SortableItemHandleProps extends React.ComponentPropsWithoutRef<'button'> {
    asChild?: boolean;
}

const SortableItemHandle = React.forwardRef<HTMLButtonElement, SortableItemHandleProps>(
    ({ asChild = false, disabled: disabledProp, className, ...props }, forwardedRef) => {
        const { attributes, listeners, setActivatorNodeRef, isDragging, disabled: itemDisabled } =
            useSortableItemContext('SortableItemHandle');
        const { flatCursor } = useSortableRootContext('SortableItemHandle');

        const isDisabled = Boolean(disabledProp || itemDisabled);

        const composedRef = React.useCallback(
            (node: HTMLButtonElement | null) => {
                setActivatorNodeRef(node);
                if (typeof forwardedRef === 'function') {
                    forwardedRef(node);
                } else if (forwardedRef) {
                    forwardedRef.current = node;
                }
            },
            [setActivatorNodeRef, forwardedRef],
        );

        const Comp = asChild ? Slot : 'button';

        return (
            <Comp
                type={asChild ? undefined : 'button'}
                ref={composedRef}
                data-slot="sortable-item-handle"
                data-dragging={isDragging ? '' : undefined}
                disabled={isDisabled}
                {...attributes}
                {...(!isDisabled ? listeners : {})}
                className={cn(
                    'touch-none select-none',
                    !flatCursor && !isDisabled && (isDragging ? 'cursor-grabbing' : 'cursor-grab active:cursor-grabbing'),
                    isDisabled && 'cursor-not-allowed opacity-40',
                    className,
                )}
                {...props}
            />
        );
    },
);
SortableItemHandle.displayName = 'SortableItemHandle';

const DEFAULT_DROP_ANIMATION: DropAnimation = {
    duration: 200,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    sideEffects: defaultDropAnimationSideEffects({
        styles: {
            active: {
                opacity: '0.35',
            },
        },
    }),
};

export interface SortableOverlayProps<T = unknown>
    extends Omit<React.ComponentPropsWithoutRef<typeof DragOverlay>, 'children'> {
    children?: React.ReactNode | ((params: { value: UniqueIdentifier; item: T | undefined; fromIndex: number; toIndex: number }) => React.ReactNode);
}

function SortableOverlay<T = unknown>({
    dropAnimation = DEFAULT_DROP_ANIMATION,
    children,
    className,
    ...props
}: SortableOverlayProps<T>) {
    const { activeId, overId, items, valueMap } = useSortableRootContext('SortableOverlay');
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || typeof document === 'undefined') {
        return null;
    }

    const fromIndex = activeId !== null ? items.indexOf(activeId) : -1;
    const toIndex = overId !== null ? items.indexOf(overId) : fromIndex;
    const activeItem = activeId !== null ? (valueMap.get(activeId) as T | undefined) : undefined;

    const overlayContent =
        activeId !== null
            ? typeof children === 'function'
                ? children({ value: activeId, item: activeItem, fromIndex, toIndex })
                : children
            : null;

    return createPortal(
        <DragOverlay dropAnimation={dropAnimation} className={cn('z-50', className)} {...props}>
            {overlayContent}
        </DragOverlay>,
        document.body,
    );
}

export {
    arrayMove,
    Sortable,
    SortableContent,
    SortableItem,
    SortableItemHandle,
    SortableOverlay,
};
