import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';

function arrayMove<T>(list: T[], fromIndex: number, toIndex: number): T[] {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
        return list;
    }
    const next = list.slice();
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    return next;
}

interface UseSortableListOptions<T extends { id?: number | string }> {
    items: T[];
    disabled?: boolean;
    onReorder: (orderedIds: number[]) => void;
}

export function useSortableList<T extends { id?: number | string }>({ items, disabled = false, onReorder }: UseSortableListOptions<T>) {
    const [localItems, setLocalItems] = useState<T[]>(items);
    const [draggingId, setDraggingId] = useState<string | null>(null);

    const containerRef = useRef<HTMLDivElement | null>(null);
    const localItemsRef = useRef<T[]>(items);
    const activeIdRef = useRef<string | null>(null);
    const pointerYRef = useRef<number>(0);
    const startIdsRef = useRef<number[]>([]);
    const onReorderRef = useRef(onReorder);

    onReorderRef.current = onReorder;
    localItemsRef.current = localItems;

    useEffect(() => {
        if (!activeIdRef.current) {
            setLocalItems(items);
            localItemsRef.current = items;
        }
    }, [items]);

    const evaluatePosition = useCallback((clientY: number) => {
        const container = containerRef.current;
        const activeId = activeIdRef.current;
        if (!container || !activeId) return;

        const rows = Array.from(container.querySelectorAll<HTMLElement>('[data-sortable-id]'));
        const currentDomIndex = rows.findIndex((row) => row.dataset.sortableId === activeId);
        if (currentDomIndex === -1) return;

        const currentRect = rows[currentDomIndex].getBoundingClientRect();
        const currentCenter = currentRect.top + currentRect.height / 2;

        let targetDomIndex = currentDomIndex;

        if (clientY > currentCenter) {
            for (let i = currentDomIndex + 1; i < rows.length; i++) {
                const rect = rows[i].getBoundingClientRect();
                if (clientY > rect.top + rect.height / 2) {
                    targetDomIndex = i;
                } else {
                    break;
                }
            }
        } else if (clientY < currentCenter) {
            for (let i = currentDomIndex - 1; i >= 0; i--) {
                const rect = rows[i].getBoundingClientRect();
                if (clientY < rect.top + rect.height / 2) {
                    targetDomIndex = i;
                } else {
                    break;
                }
            }
        }

        if (targetDomIndex === currentDomIndex) return;

        const targetRowId = rows[targetDomIndex]?.dataset.sortableId;
        if (!targetRowId) return;

        setLocalItems((prev) => {
            const fromIndex = prev.findIndex((item) => String(item.id) === activeId);
            const toIndex = prev.findIndex((item) => String(item.id) === targetRowId);
            if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
                return prev;
            }
            const next = arrayMove(prev, fromIndex, toIndex);
            localItemsRef.current = next;
            return next;
        });
    }, []);

    useEffect(() => {
        if (!draggingId) return;

        let rafId = 0;
        const EDGE_ZONE = 96;
        const MAX_SCROLL_STEP = 16;

        const handlePointerMove = (event: PointerEvent) => {
            pointerYRef.current = event.clientY;
            evaluatePosition(event.clientY);
        };

        const finishDrag = () => {
            if (!activeIdRef.current) return;
            activeIdRef.current = null;
            setDraggingId(null);
            document.body.style.userSelect = '';
            document.body.style.cursor = '';

            const finalIds = localItemsRef.current
                .map((item) => Number(item.id))
                .filter((id) => !Number.isNaN(id) && id > 0);

            const before = startIdsRef.current;
            const changed =
                finalIds.length === before.length && finalIds.some((id, index) => id !== before[index]);

            if (changed) {
                onReorderRef.current(finalIds);
            }
        };

        const autoScrollLoop = () => {
            if (!activeIdRef.current) return;
            const y = pointerYRef.current;
            const viewportHeight = window.innerHeight;

            if (y < EDGE_ZONE) {
                const intensity = Math.min(1, (EDGE_ZONE - y) / EDGE_ZONE);
                const step = -Math.max(2, Math.round(intensity * MAX_SCROLL_STEP));
                window.scrollBy(0, step);
                evaluatePosition(y);
            } else if (y > viewportHeight - EDGE_ZONE) {
                const intensity = Math.min(1, (y - (viewportHeight - EDGE_ZONE)) / EDGE_ZONE);
                const step = Math.max(2, Math.round(intensity * MAX_SCROLL_STEP));
                window.scrollBy(0, step);
                evaluatePosition(y);
            }

            rafId = window.requestAnimationFrame(autoScrollLoop);
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        window.addEventListener('pointerup', finishDrag);
        window.addEventListener('pointercancel', finishDrag);
        rafId = window.requestAnimationFrame(autoScrollLoop);

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', finishDrag);
            window.removeEventListener('pointercancel', finishDrag);
            window.cancelAnimationFrame(rafId);
            document.body.style.userSelect = '';
            document.body.style.cursor = '';
        };
    }, [draggingId, evaluatePosition]);

    const startDrag = useCallback(
        (itemId: number | string | undefined, event: ReactPointerEvent<HTMLButtonElement>) => {
            if (disabled || itemId === undefined) return;
            if (event.pointerType === 'mouse' && event.button !== 0) return;

            event.preventDefault();
            event.stopPropagation();

            const idStr = String(itemId);
            activeIdRef.current = idStr;
            pointerYRef.current = event.clientY;
            startIdsRef.current = localItemsRef.current
                .map((item) => Number(item.id))
                .filter((id) => !Number.isNaN(id) && id > 0);

            document.body.style.userSelect = 'none';
            document.body.style.cursor = 'grabbing';
            setDraggingId(idStr);
        },
        [disabled],
    );

    const startRowDrag = useCallback(
        (itemId: number | string | undefined, event: ReactPointerEvent<HTMLElement>) => {
            if (disabled || itemId === undefined) return;
            if (event.pointerType !== 'mouse' || event.button !== 0) return;

            const target = event.target as HTMLElement | null;
            if (
                !target ||
                target.closest(
                    'button, a, input, select, textarea, label, [role="button"], [role="combobox"], [data-radix-collection-item], [data-no-drag]',
                )
            ) {
                return;
            }

            const idStr = String(itemId);
            const startX = event.clientX;
            const startY = event.clientY;

            const cleanupPending = () => {
                window.removeEventListener('pointermove', onPendingMove);
                window.removeEventListener('pointerup', cleanupPending);
                window.removeEventListener('pointercancel', cleanupPending);
            };

            const onPendingMove = (moveEvent: PointerEvent) => {
                const dy = Math.abs(moveEvent.clientY - startY);
                const dx = Math.abs(moveEvent.clientX - startX);
                if (dx > 8 && dx > dy) {
                    cleanupPending();
                    return;
                }
                if (dy >= 5) {
                    cleanupPending();
                    window.getSelection()?.removeAllRanges();
                    activeIdRef.current = idStr;
                    pointerYRef.current = moveEvent.clientY;
                    startIdsRef.current = localItemsRef.current
                        .map((item) => Number(item.id))
                        .filter((id) => !Number.isNaN(id) && id > 0);
                    document.body.style.userSelect = 'none';
                    document.body.style.cursor = 'grabbing';
                    setDraggingId(idStr);
                }
            };

            window.addEventListener('pointermove', onPendingMove, { passive: true });
            window.addEventListener('pointerup', cleanupPending);
            window.addEventListener('pointercancel', cleanupPending);
        },
        [disabled],
    );

    const moveItemVisible = useCallback(
        (visibleItems: T[], visibleIndex: number, targetVisibleIndex: number) => {
            if (
                disabled ||
                visibleIndex === targetVisibleIndex ||
                visibleIndex < 0 ||
                targetVisibleIndex < 0 ||
                visibleIndex >= visibleItems.length ||
                targetVisibleIndex >= visibleItems.length
            ) {
                return;
            }

            const sourceId = visibleItems[visibleIndex]?.id;
            const targetId = visibleItems[targetVisibleIndex]?.id;
            if (sourceId === undefined || targetId === undefined) return;

            const prev = localItemsRef.current;
            const fromIndex = prev.findIndex((item) => String(item.id) === String(sourceId));
            const toIndex = prev.findIndex((item) => String(item.id) === String(targetId));
            if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

            const next = arrayMove(prev, fromIndex, toIndex);
            localItemsRef.current = next;
            setLocalItems(next);

            const nextIds = next
                .map((item) => Number(item.id))
                .filter((id) => !Number.isNaN(id) && id > 0);
            onReorderRef.current(nextIds);
        },
        [disabled],
    );

    return {
        items: localItems,
        setItems: setLocalItems,
        draggingId,
        containerRef,
        startDrag,
        startRowDrag,
        moveItemVisible,
    };
}

interface SortableDragHandleProps {
    label: string;
    disabled?: boolean;
    disabledTitle?: string;
    isDragging?: boolean;
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
    onKeyMove?: (direction: 'up' | 'down' | 'top' | 'bottom') => void;
    className?: string;
}

export function SortableDragHandle({
    label,
    disabled = false,
    disabledTitle = 'Clear search filter to drag and reorder',
    isDragging = false,
    onPointerDown,
    onKeyMove,
    className,
}: SortableDragHandleProps) {
    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (disabled || !onKeyMove) return;
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            onKeyMove('up');
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            onKeyMove('down');
        } else if (event.key === 'Home') {
            event.preventDefault();
            onKeyMove('top');
        } else if (event.key === 'End') {
            event.preventDefault();
            onKeyMove('bottom');
        }
    };

    return (
        <button
            type="button"
            disabled={disabled}
            aria-label={`Drag to reorder ${label}`}
            title={disabled ? disabledTitle : 'Drag up or down to reorder (or use Arrow/Home/End keys)'}
            onPointerDown={onPointerDown}
            onKeyDown={handleKeyDown}
            className={cn(
                'text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring flex h-11 w-8 shrink-0 touch-none items-center justify-center self-center rounded-xl transition-colors outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-35',
                isDragging ? 'bg-primary/10 text-primary cursor-grabbing' : 'cursor-grab active:cursor-grabbing',
                className,
            )}
        >
            <GripVertical className="h-4.5 w-4.5" />
        </button>
    );
}
