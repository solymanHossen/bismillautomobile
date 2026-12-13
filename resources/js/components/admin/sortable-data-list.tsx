import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { arrayMove, SortableItemHandle } from '@/components/ui/sortable';
import { cn } from '@/lib/utils';
import { type UniqueIdentifier } from '@dnd-kit/core';
import { ArrowDown, ArrowRight, ArrowUp, Check, CheckCircle2, ChevronsDown, ChevronsUp, GripVertical, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

function buildCsrfHeaders(): Headers {
    const headers = new Headers({
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    });

    const xsrfCookie = document.cookie.split('; ').find((entry) => entry.startsWith('XSRF-TOKEN='));
    if (xsrfCookie) {
        headers.set('X-XSRF-TOKEN', decodeURIComponent(xsrfCookie.substring('XSRF-TOKEN='.length)));
    } else {
        const metaToken = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;
        if (metaToken) {
            headers.set('X-CSRF-TOKEN', metaToken);
        }
    }

    return headers;
}

export type ReorderSyncStatus = 'idle' | 'saving' | 'saved';

interface UseOptimisticReorderOptions<T extends { id?: number | string }> {
    items: T[];
    endpoint: string;
}

export function useOptimisticReorder<T extends { id?: number | string }>({
    items,
    endpoint,
}: UseOptimisticReorderOptions<T>) {
    const [orderedItems, setOrderedItems] = useState<T[]>(items);
    const [activeDragId, setActiveDragId] = useState<UniqueIdentifier | null>(null);
    const [overDragId, setOverDragId] = useState<UniqueIdentifier | null>(null);
    const [recentlyDroppedId, setRecentlyDroppedId] = useState<string | null>(null);
    const [syncStatus, setSyncStatus] = useState<ReorderSyncStatus>('idle');

    const orderedRef = useRef<T[]>(items);
    const lastConfirmedRef = useRef<T[]>(items);
    const prevPropsRef = useRef<T[]>(items);
    const mutationSeqRef = useRef<number>(0);
    const inFlightCountRef = useRef<number>(0);
    const abortControllerRef = useRef<AbortController | null>(null);
    const dropTimerRef = useRef<number | null>(null);
    const savedBadgeTimerRef = useRef<number | null>(null);

    orderedRef.current = orderedItems;

    // Reconcile ONLY when the server actually delivers a new `items` prop reference
    // (e.g. item created, deleted, hidden/shown, or category renamed). Never runs on drag end!
    useEffect(() => {
        if (prevPropsRef.current === items) return;
        prevPropsRef.current = items;

        if (inFlightCountRef.current > 0) {
            const freshById = new Map<string, T>();
            for (const item of items) {
                freshById.set(String(item.id), item);
            }

            const seen = new Set<string>();
            const merged: T[] = [];

            for (const current of orderedRef.current) {
                const key = String(current.id);
                const fresh = freshById.get(key);
                if (fresh) {
                    merged.push(fresh);
                    seen.add(key);
                }
            }

            for (const item of items) {
                const key = String(item.id);
                if (!seen.has(key)) {
                    merged.push(item);
                }
            }

            orderedRef.current = merged;
            setOrderedItems(merged);
        } else {
            orderedRef.current = items;
            lastConfirmedRef.current = items;
            setOrderedItems(items);
        }
    }, [items]);

    useEffect(() => {
        return () => {
            abortControllerRef.current?.abort();
            if (dropTimerRef.current !== null) window.clearTimeout(dropTimerRef.current);
            if (savedBadgeTimerRef.current !== null) window.clearTimeout(savedBadgeTimerRef.current);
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
        }, 900);
    }, []);

    const persistOptimisticOrder = useCallback(
        async (nextOrdered: T[]) => {
            const ids = nextOrdered
                .map((item) => Number(item.id))
                .filter((id) => !Number.isNaN(id) && id > 0);

            if (ids.length === 0) return;

            // Cancel any superseded in-flight reorder request (latest-wins)
            abortControllerRef.current?.abort();
            const controller = new AbortController();
            abortControllerRef.current = controller;

            const seq = ++mutationSeqRef.current;
            inFlightCountRef.current += 1;

            if (savedBadgeTimerRef.current !== null) {
                window.clearTimeout(savedBadgeTimerRef.current);
                savedBadgeTimerRef.current = null;
            }
            setSyncStatus('saving');

            try {
                const response = await fetch(endpoint, {
                    method: 'PATCH',
                    headers: buildCsrfHeaders(),
                    credentials: 'same-origin',
                    cache: 'no-store',
                    body: JSON.stringify({ ids }),
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                if (seq === mutationSeqRef.current) {
                    lastConfirmedRef.current = nextOrdered;
                    setSyncStatus('saved');
                    savedBadgeTimerRef.current = window.setTimeout(() => {
                        setSyncStatus('idle');
                    }, 1500);
                }
            } catch (error) {
                if (error instanceof DOMException && error.name === 'AbortError') {
                    return;
                }

                // Roll back to last server-confirmed snapshot if this was the latest mutation
                if (seq === mutationSeqRef.current) {
                    const fallback = lastConfirmedRef.current;
                    orderedRef.current = fallback;
                    setOrderedItems(fallback);
                    setSyncStatus('idle');
                    toast.error('Could not save the new order. Reverted changes.');
                }
            } finally {
                inFlightCountRef.current = Math.max(0, inFlightCountRef.current - 1);
            }
        },
        [endpoint],
    );

    /**
     * Immediately (0ms) apply the new order optimistically in UI state,
     * then silently persist to the database in the background.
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
            void persistOptimisticOrder(merged);
        },
        [triggerDropFlash, persistOptimisticOrder],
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
        activeDragId,
        setActiveDragId,
        overDragId,
        setOverDragId,
        recentlyDroppedId,
        syncStatus,
        commitVisibleReorder,
        moveVisibleByIndex,
    };
}

interface SortableToolbarStatusProps {
    isDragging: boolean;
    syncStatus?: ReorderSyncStatus;
    disabled?: boolean;
    fromRank?: number;
    toRank?: number;
}

export function SortableToolbarStatus({
    isDragging,
    syncStatus = 'idle',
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

    if (syncStatus === 'saving') {
        return (
            <span className="bg-muted text-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                <Loader2 className="text-primary h-3.5 w-3.5 animate-spin" />
                <span>Syncing order...</span>
            </span>
        );
    }

    if (syncStatus === 'saved') {
        return (
            <span className="animate-in fade-in inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-bold text-emerald-700 duration-150 dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" />
                <span>Order saved</span>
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
