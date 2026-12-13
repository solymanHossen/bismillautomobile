import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { arrayMove, SortableItemHandle } from '@/components/ui/sortable';
import { cn } from '@/lib/utils';
import { type UniqueIdentifier } from '@dnd-kit/core';
import { ArrowDown, ArrowRight, ArrowUp, CheckCircle2, ChevronsDown, ChevronsUp, GripVertical, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface UseOptimisticReorderOptions<T extends { id?: number | string }> {
    items: T[];
    onSaveOrder: (orderedIds: number[]) => void;
}

export function useOptimisticReorder<T extends { id?: number | string }>({
    items,
    onSaveOrder,
}: UseOptimisticReorderOptions<T>) {
    const [orderedItems, setOrderedItems] = useState<T[]>(items);
    const [activeDragId, setActiveDragId] = useState<UniqueIdentifier | null>(null);
    const [overDragId, setOverDragId] = useState<UniqueIdentifier | null>(null);
    const [recentlyDroppedId, setRecentlyDroppedId] = useState<string | null>(null);

    const orderedRef = useRef<T[]>(items);
    const onSaveRef = useRef(onSaveOrder);
    const dropTimerRef = useRef<number | null>(null);

    orderedRef.current = orderedItems;
    onSaveRef.current = onSaveOrder;

    useEffect(() => {
        if (activeDragId === null) {
            setOrderedItems(items);
            orderedRef.current = items;
        }
    }, [items, activeDragId]);

    useEffect(() => {
        return () => {
            if (dropTimerRef.current !== null) {
                window.clearTimeout(dropTimerRef.current);
            }
        };
    }, []);

    const triggerDropFlash = useCallback((id: number | string | undefined) => {
        if (id === undefined) return;
        setRecentlyDroppedId(String(id));
        if (dropTimerRef.current !== null) {
            window.clearTimeout(dropTimerRef.current);
        }
        dropTimerRef.current = window.setTimeout(() => {
            setRecentlyDroppedId(null);
        }, 850);
    }, []);

    /**
     * Commit a new order of the currently visible subset while preserving
     * non-visible items (e.g. when a type tab filter is active) in their positions.
     */
    const commitVisibleReorder = useCallback(
        (reorderedVisible: T[], movedItemId?: number | string) => {
            const visibleIdSet = new Set(reorderedVisible.map((item) => String(item.id)));
            let subIdx = 0;

            const merged = orderedRef.current.map((existing) => {
                if (visibleIdSet.has(String(existing.id))) {
                    return reorderedVisible[subIdx++] ?? existing;
                }
                return existing;
            });

            orderedRef.current = merged;
            setOrderedItems(merged);
            triggerDropFlash(movedItemId);

            const nextIds = merged
                .map((item) => Number(item.id))
                .filter((id) => !Number.isNaN(id) && id > 0);

            onSaveRef.current(nextIds);
        },
        [triggerDropFlash],
    );

    const moveVisibleByIndex = useCallback(
        (visibleList: T[], fromIndex: number, toIndex: number) => {
            if (
                fromIndex === toIndex ||
                fromIndex < 0 ||
                toIndex < 0 ||
                fromIndex >= visibleList.length ||
                toIndex >= visibleList.length
            ) {
                return;
            }
            const movedItem = visibleList[fromIndex];
            const reorderedVisible = arrayMove(visibleList, fromIndex, toIndex);
            commitVisibleReorder(reorderedVisible, movedItem?.id);
        },
        [commitVisibleReorder],
    );

    return {
        orderedItems,
        setOrderedItems,
        activeDragId,
        setActiveDragId,
        overDragId,
        setOverDragId,
        recentlyDroppedId,
        commitVisibleReorder,
        moveVisibleByIndex,
    };
}

interface SortableToolbarStatusProps {
    isDragging: boolean;
    isSaving?: boolean;
    disabled?: boolean;
    fromRank?: number;
    toRank?: number;
}

export function SortableToolbarStatus({
    isDragging,
    isSaving = false,
    disabled = false,
    fromRank,
    toRank,
}: SortableToolbarStatusProps) {
    if (disabled) {
        return (
            <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium">
                <GripVertical className="h-3.5 w-3.5 opacity-50" />
                <span>Clear search to reorder</span>
            </span>
        );
    }

    if (isDragging && fromRank !== undefined && toRank !== undefined && fromRank > 0 && toRank > 0) {
        return (
            <span className="bg-primary/10 text-primary border-primary/25 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold">
                <GripVertical className="h-3.5 w-3.5" />
                <span>
                    Moving #{fromRank} → Position #{toRank}
                </span>
            </span>
        );
    }

    if (isSaving) {
        return (
            <span className="bg-muted text-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                <Loader2 className="text-primary h-3.5 w-3.5 animate-spin" />
                <span>Saving order...</span>
            </span>
        );
    }

    return (
        <span className="text-muted-foreground bg-muted/55 border-border/70 hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex">
            <GripVertical className="text-primary h-3.5 w-3.5" />
            <span>Drag handle or row to reorder</span>
        </span>
    );
}

interface SortableRankHandleProps {
    label: string;
    rank: number;
    total: number;
    currentIndex: number;
    disabled?: boolean;
    disabledTitle?: string;
    onMoveAction?: (targetIndex: number) => void;
    useSortableHandle?: boolean;
}

export function SortableRankHandle({
    label,
    rank,
    total,
    currentIndex,
    disabled = false,
    disabledTitle = 'Clear search filter to drag and reorder',
    onMoveAction,
    useSortableHandle = true,
}: SortableRankHandleProps) {
    const formattedRank = String(rank).padStart(2, '0');

    return (
        <div className="flex shrink-0 items-center self-center" data-no-dnd>
            <div
                className={cn(
                    'border-border/80 bg-muted/45 group-hover/row:border-primary/30 group-hover/row:bg-primary/[0.05] flex h-11 items-center overflow-hidden rounded-xl border transition-all duration-150',
                    disabled && 'opacity-45',
                )}
            >
                {useSortableHandle ? (
                    <SortableItemHandle
                        disabled={disabled}
                        aria-label={`Drag to reorder ${label}`}
                        title={disabled ? disabledTitle : 'Hold and drag up or down to reorder'}
                        className="text-muted-foreground hover:text-primary focus-visible:ring-ring flex h-full w-8 items-center justify-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset"
                    >
                        <GripVertical className="h-4 w-4" />
                    </SortableItemHandle>
                ) : (
                    <span className="text-primary-foreground flex h-full w-8 items-center justify-center">
                        <GripVertical className="h-4 w-4" />
                    </span>
                )}

                {onMoveAction && !disabled && total > 1 ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                title="Click for quick position jump"
                                aria-label={`Position ${rank} of ${total}. Click for quick move options`}
                                className="border-border/70 text-foreground/80 hover:bg-primary/10 hover:text-primary focus-visible:ring-ring flex h-full min-w-[2.15rem] cursor-pointer items-center justify-center border-l px-2 font-mono text-xs font-extrabold tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset"
                            >
                                {formattedRank}
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="border-border w-48 rounded-xl p-1.5 shadow-lg">
                            <DropdownMenuItem
                                disabled={currentIndex === 0}
                                onClick={() => onMoveAction(0)}
                                className="cursor-pointer gap-2 rounded-lg text-xs font-semibold"
                            >
                                <ChevronsUp className="text-primary h-3.5 w-3.5" />
                                <span>Move to Top (#01)</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                disabled={currentIndex === 0}
                                onClick={() => onMoveAction(currentIndex - 1)}
                                className="cursor-pointer gap-2 rounded-lg text-xs font-semibold"
                            >
                                <ArrowUp className="h-3.5 w-3.5" />
                                <span>Move Up 1 Step</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                disabled={currentIndex === total - 1}
                                onClick={() => onMoveAction(currentIndex + 1)}
                                className="cursor-pointer gap-2 rounded-lg text-xs font-semibold"
                            >
                                <ArrowDown className="h-3.5 w-3.5" />
                                <span>Move Down 1 Step</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                disabled={currentIndex === total - 1}
                                onClick={() => onMoveAction(total - 1)}
                                className="cursor-pointer gap-2 rounded-lg text-xs font-semibold"
                            >
                                <ChevronsDown className="text-primary h-3.5 w-3.5" />
                                <span>Move to Bottom (#{String(total).padStart(2, '0')})</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    <span className="border-border/70 text-muted-foreground flex h-full min-w-[2.15rem] items-center justify-center border-l px-2 font-mono text-xs font-extrabold tabular-nums">
                        {formattedRank}
                    </span>
                )}
            </div>
        </div>
    );
}

interface SortableFloatingOverlayCardProps {
    image: string;
    title: string;
    subtitle: string;
    fromIndex: number;
    toIndex: number;
}

export function SortableFloatingOverlayCard({
    image,
    title,
    subtitle,
    fromIndex,
    toIndex,
}: SortableFloatingOverlayCardProps) {
    const fromRank = fromIndex + 1;
    const toRank = (toIndex >= 0 ? toIndex : fromIndex) + 1;

    return (
        <div className="border-primary/50 bg-card/98 ring-primary/15 flex cursor-grabbing items-center justify-between gap-4 rounded-2xl border p-4 shadow-[0_26px_56px_-12px_rgba(15,23,42,0.32)] ring-4 backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-3">
                <div className="bg-primary text-primary-foreground flex h-11 shrink-0 items-center gap-1.5 rounded-xl px-2.5 font-mono text-xs font-extrabold shadow-sm">
                    <GripVertical className="h-4 w-4" />
                    <span>{String(toRank).padStart(2, '0')}</span>
                </div>
                <div className="border-border bg-muted h-13 w-16 shrink-0 overflow-hidden rounded-xl border">
                    <img src={image} alt={title} draggable={false} className="h-full w-full object-cover select-none" />
                </div>
                <div className="min-w-0 space-y-0.5">
                    <p className="text-foreground truncate text-base font-extrabold">{title}</p>
                    <p className="text-muted-foreground truncate text-xs font-medium">{subtitle}</p>
                </div>
            </div>

            <div className="bg-primary/10 text-primary border-primary/25 hidden shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-extrabold sm:inline-flex">
                {fromRank !== toRank ? (
                    <>
                        <span>#{fromRank}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                        <span>#{toRank}</span>
                    </>
                ) : (
                    <span>Position #{toRank}</span>
                )}
            </div>
        </div>
    );
}

export function SortableDroppedBadge({ visible }: { visible: boolean }) {
    if (!visible) return null;
    return (
        <span className="bg-primary/10 text-primary animate-in fade-in zoom-in-95 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold duration-150">
            <CheckCircle2 className="h-3 w-3" />
            <span>Position updated</span>
        </span>
    );
}
