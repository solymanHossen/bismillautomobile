/** Counts facets before applying the selected status, so sibling totals remain useful. */
export function countItemsBy<T>(items: readonly T[], key: (item: T) => string): Record<string, number> {
    const counts: Record<string, number> = Object.create(null);
    counts.all = items.length;
    for (const item of items) {
        const value = key(item);
        counts[value] = (counts[value] ?? 0) + 1;
    }
    return counts;
}
