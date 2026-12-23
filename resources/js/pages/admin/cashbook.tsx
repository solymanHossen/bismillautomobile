import { BRAND_LOGO_SRC } from '@/components/app-logo-icon';
import { DataListEmpty } from '@/components/dashboard/data-list';
import { DashboardPage, DashboardPageHeader, DashboardPageTitle } from '@/components/dashboard/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowUpRight,
    BookOpenText,
    Check,
    ChevronDown,
    ChevronUp,
    FolderKanban,
    MessageCircle,
    Minus,
    Pencil,
    Plus,
    Printer,
    Search,
    Tag,
    Trash2,
    User,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

type EntryType = 'plus' | 'minus';
type PaymentMethod = 'cash' | 'bkash' | 'nagad' | 'bank' | 'due';
type ViewTab = 'entries' | 'parties' | 'categories';
type DateRangeFilter = 'all' | 'today' | 'month' | '30days';
type CategoryColor = 'emerald' | 'rose' | 'sky' | 'amber' | 'violet' | 'orange' | 'teal' | 'slate';

interface LedgerCategoryRecord {
    id: number;
    name: string;
    slug: string;
    color: CategoryColor;
    sortOrder: number;
    entriesCount: number;
}

interface LedgerEntryRecord {
    id: number;
    categoryId: number | null;
    categoryName: string;
    categoryColor: CategoryColor;
    type: EntryType;
    amount: number;
    title: string;
    partyName: string;
    partyPhone: string;
    paymentMethod: PaymentMethod;
    entryDate: string;
    entryDateFormatted: string;
    notes: string;
    actorName: string;
    createdAt: string;
    runningBalance: number;
}

interface PartySummaryRecord {
    partyName: string;
    partyPhone: string;
    totalIn: number;
    totalOut: number;
    netBalance: number;
    entriesCount: number;
    lastDate: string;
}

interface CashbookProps {
    entries: LedgerEntryRecord[];
    categories: LedgerCategoryRecord[];
    partySummaries: PartySummaryRecord[];
    summary: {
        totalIn: number;
        inCount: number;
        totalOut: number;
        outCount: number;
        netBalance: number;
        todayIn: number;
        todayOut: number;
        todayNet: number;
        monthIn: number;
        monthOut: number;
        monthNet: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Cashbook', href: '/admin/cashbook' },
];

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
    { value: 'cash', label: 'Cash' },
    { value: 'bkash', label: 'bKash' },
    { value: 'nagad', label: 'Nagad' },
    { value: 'bank', label: 'Bank' },
    { value: 'due', label: 'Due' },
];

const COLOR_OPTIONS: { value: CategoryColor; label: string; dot: string; soft: string }[] = [
    { value: 'emerald', label: 'Green', dot: 'bg-emerald-500', soft: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
    { value: 'rose', label: 'Red', dot: 'bg-rose-500', soft: 'bg-rose-500/10 text-rose-700 dark:text-rose-300' },
    { value: 'amber', label: 'Amber', dot: 'bg-amber-500', soft: 'bg-amber-500/10 text-amber-700 dark:text-amber-300' },
    { value: 'sky', label: 'Blue', dot: 'bg-sky-500', soft: 'bg-sky-500/10 text-sky-700 dark:text-sky-300' },
    { value: 'violet', label: 'Purple', dot: 'bg-violet-500', soft: 'bg-violet-500/10 text-violet-700 dark:text-violet-300' },
    { value: 'orange', label: 'Orange', dot: 'bg-orange-500', soft: 'bg-orange-500/10 text-orange-700 dark:text-orange-300' },
    { value: 'teal', label: 'Teal', dot: 'bg-teal-500', soft: 'bg-teal-500/10 text-teal-700 dark:text-teal-300' },
    { value: 'slate', label: 'Neutral', dot: 'bg-slate-400', soft: 'bg-secondary text-muted-foreground' },
];

function colorMeta(color?: string) {
    return COLOR_OPTIONS.find((c) => c.value === color) ?? COLOR_OPTIONS[COLOR_OPTIONS.length - 1];
}

function formatSignedTaka(amount: number): string {
    if (amount > 0) return `+৳${amount.toLocaleString()}`;
    if (amount < 0) return `−৳${Math.abs(amount).toLocaleString()}`;
    return '৳0';
}

function escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function toWhatsappUrl(phone: string, text: string): string {
    const digits = phone.replace(/[^0-9]/g, '');
    const normalized = digits.startsWith('880') ? digits : digits.startsWith('0') ? `88${digits}` : digits;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

function todayIso(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function yesterdayIso(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getInitials(name: string): string {
    return (
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase() ?? '')
            .join('') || 'P'
    );
}

export default function AdminCashbook({ entries, categories, partySummaries, summary }: CashbookProps) {
    const amountInputRef = useRef<HTMLInputElement | null>(null);

    // View & single-line filter state
    const [activeView, setActiveView] = useState<ViewTab>('entries');
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | EntryType>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [partyFilter, setPartyFilter] = useState<string>('');
    const [dateRange, setDateRange] = useState<DateRangeFilter>('all');

    // Focused Add / Edit Entry Modal state
    const [entryModalOpen, setEntryModalOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<LedgerEntryRecord | null>(null);
    const [entryType, setEntryType] = useState<EntryType>('plus');
    const [entryAmount, setEntryAmount] = useState('');
    const [entryTitle, setEntryTitle] = useState('');
    const [entryCategoryId, setEntryCategoryId] = useState<string>(categories[0] ? String(categories[0].id) : 'none');
    const [entryPartyName, setEntryPartyName] = useState('');
    const [entryPartyPhone, setEntryPartyPhone] = useState('');
    const [entryMethod, setEntryMethod] = useState<PaymentMethod>('cash');
    const [entryDate, setEntryDate] = useState<string>(todayIso);
    const [entryNotes, setEntryNotes] = useState('');
    const [showExtraFields, setShowExtraFields] = useState(false);
    const [savingEntry, setSavingEntry] = useState(false);

    // Delete entry confirmation
    const [deleteTarget, setDeleteTarget] = useState<LedgerEntryRecord | null>(null);

    // Category manager modal
    const [catModalOpen, setCatModalOpen] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [newCatColor, setNewCatColor] = useState<CategoryColor>('emerald');
    const [savingCat, setSavingCat] = useState(false);
    const [editingCatId, setEditingCatId] = useState<number | null>(null);
    const [editingCatName, setEditingCatName] = useState('');
    const [editingCatColor, setEditingCatColor] = useState<CategoryColor>('slate');
    const [deleteCatTarget, setDeleteCatTarget] = useState<LedgerCategoryRecord | null>(null);
    const [moveCatTargetId, setMoveCatTargetId] = useState<string>('none');

    useEffect(() => {
        if (entryModalOpen) {
            const timer = window.setTimeout(() => amountInputRef.current?.focus(), 60);
            return () => window.clearTimeout(timer);
        }
    }, [entryModalOpen]);

    const partyPhoneMap = useMemo(() => {
        const map = new Map<string, string>();
        for (const p of partySummaries) {
            if (p.partyPhone) map.set(p.partyName.toLowerCase(), p.partyPhone);
        }
        return map;
    }, [partySummaries]);

    const openCreateModal = (nextType: EntryType, presetParty?: PartySummaryRecord) => {
        setEditingEntry(null);
        setEntryType(nextType);
        setEntryAmount('');
        setEntryTitle(presetParty ? `${presetParty.partyName} — ${nextType === 'plus' ? 'Deposit' : 'Due / Out'}` : '');
        const smartCat = categories.find((c) => {
            const lower = c.name.toLowerCase();
            return nextType === 'plus'
                ? lower.includes('deposit') || lower.includes('joma')
                : lower.includes('due') || lower.includes('baki');
        });
        setEntryCategoryId(smartCat ? String(smartCat.id) : categories[0] ? String(categories[0].id) : 'none');
        setEntryPartyName(presetParty?.partyName ?? '');
        setEntryPartyPhone(presetParty?.partyPhone ?? '');
        setEntryMethod('cash');
        setEntryDate(todayIso());
        setEntryNotes('');
        setShowExtraFields(Boolean(presetParty));
        setEntryModalOpen(true);
    };

    const openEditModal = (entry: LedgerEntryRecord) => {
        setEditingEntry(entry);
        setEntryType(entry.type);
        setEntryAmount(String(entry.amount));
        setEntryTitle(entry.title);
        setEntryCategoryId(entry.categoryId ? String(entry.categoryId) : 'none');
        setEntryPartyName(entry.partyName);
        setEntryPartyPhone(entry.partyPhone);
        setEntryMethod(entry.paymentMethod);
        setEntryDate(entry.entryDate || todayIso());
        setEntryNotes(entry.notes);
        setShowExtraFields(Boolean(entry.partyName || entry.partyPhone || entry.notes));
        setEntryModalOpen(true);
    };

    const submitEntry = (e: React.FormEvent) => {
        e.preventDefault();
        const numericAmount = Math.floor(Number(entryAmount) || 0);
        if (numericAmount < 1) {
            toast.error('Please enter an amount greater than ৳0.');
            return;
        }
        if (!entryTitle.trim()) {
            toast.error('Please enter a short description.');
            return;
        }

        setSavingEntry(true);
        const payload = {
            type: entryType,
            amount: numericAmount,
            title: entryTitle.trim(),
            category_id: entryCategoryId !== 'none' ? Number(entryCategoryId) : null,
            party_name: entryPartyName.trim() || null,
            party_phone: entryPartyPhone.trim() || null,
            payment_method: entryMethod,
            entry_date: entryDate || todayIso(),
            notes: entryNotes.trim() || null,
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => setEntryModalOpen(false),
            onError: (errors: Record<string, string>) => {
                const first = Object.values(errors)[0];
                if (first) toast.error(String(first));
            },
            onFinish: () => setSavingEntry(false),
        };

        if (editingEntry) {
            router.put(`/admin/cashbook/${editingEntry.id}`, payload, options);
        } else {
            router.post('/admin/cashbook', payload, options);
        }
    };

    const filteredEntries = useMemo(() => {
        const q = search.trim().toLowerCase();
        const today = todayIso();
        const monthPrefix = today.slice(0, 7);
        const thirtyDaysAgo = (() => {
            const d = new Date();
            d.setDate(d.getDate() - 30);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })();

        return entries.filter((item) => {
            if (typeFilter !== 'all' && item.type !== typeFilter) return false;
            if (categoryFilter === 'uncategorized' && item.categoryId !== null) return false;
            if (categoryFilter !== 'all' && categoryFilter !== 'uncategorized' && String(item.categoryId ?? '') !== categoryFilter) {
                return false;
            }
            if (partyFilter && item.partyName.toLowerCase() !== partyFilter.toLowerCase()) return false;
            if (dateRange === 'today' && item.entryDate !== today) return false;
            if (dateRange === 'month' && !item.entryDate.startsWith(monthPrefix)) return false;
            if (dateRange === '30days' && item.entryDate < thirtyDaysAgo) return false;

            if (!q) return true;
            return (
                item.title.toLowerCase().includes(q) ||
                item.partyName.toLowerCase().includes(q) ||
                item.partyPhone.toLowerCase().includes(q) ||
                item.categoryName.toLowerCase().includes(q) ||
                item.notes.toLowerCase().includes(q) ||
                item.paymentMethod.toLowerCase().includes(q)
            );
        });
    }, [entries, search, typeFilter, categoryFilter, partyFilter, dateRange]);

    const filteredTotals = useMemo(() => {
        let totalIn = 0;
        let totalOut = 0;
        for (const row of filteredEntries) {
            if (row.type === 'plus') totalIn += row.amount;
            else totalOut += row.amount;
        }
        return { totalIn, totalOut, net: totalIn - totalOut };
    }, [filteredEntries]);

    const groupedEntries = useMemo(() => {
        const today = todayIso();
        const yesterday = yesterdayIso();
        const groups: {
            dateKey: string;
            label: string;
            dayIn: number;
            dayOut: number;
            items: LedgerEntryRecord[];
        }[] = [];
        const map = new Map<string, (typeof groups)[number]>();

        for (const row of filteredEntries) {
            const key = row.entryDate || 'unknown';
            let group = map.get(key);
            if (!group) {
                const prefix = key === today ? 'Today · ' : key === yesterday ? 'Yesterday · ' : '';
                group = {
                    dateKey: key,
                    label: `${prefix}${row.entryDateFormatted || key}`,
                    dayIn: 0,
                    dayOut: 0,
                    items: [],
                };
                map.set(key, group);
                groups.push(group);
            }
            if (row.type === 'plus') group.dayIn += row.amount;
            else group.dayOut += row.amount;
            group.items.push(row);
        }

        return groups;
    }, [filteredEntries]);

    const filteredParties = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return partySummaries;
        return partySummaries.filter((p) => p.partyName.toLowerCase().includes(q) || p.partyPhone.toLowerCase().includes(q));
    }, [partySummaries, search]);

    const partyNetTotals = useMemo(() => {
        let totalCredit = 0;
        let totalDue = 0;
        for (const p of partySummaries) {
            if (p.netBalance > 0) totalCredit += p.netBalance;
            else if (p.netBalance < 0) totalDue += Math.abs(p.netBalance);
        }
        return { totalCredit, totalDue };
    }, [partySummaries]);

    const categoryBreakdowns = useMemo(() => {
        const map = new Map<string, { key: string; id: number | null; name: string; color: CategoryColor; totalIn: number; totalOut: number; count: number }>();

        for (const cat of categories) {
            map.set(String(cat.id), {
                key: String(cat.id),
                id: cat.id,
                name: cat.name,
                color: cat.color,
                totalIn: 0,
                totalOut: 0,
                count: 0,
            });
        }

        for (const entry of entries) {
            const key = entry.categoryId ? String(entry.categoryId) : 'uncategorized';
            if (!map.has(key)) {
                map.set(key, {
                    key,
                    id: entry.categoryId,
                    name: entry.categoryName,
                    color: entry.categoryColor,
                    totalIn: 0,
                    totalOut: 0,
                    count: 0,
                });
            }
            const bucket = map.get(key)!;
            if (entry.type === 'plus') bucket.totalIn += entry.amount;
            else bucket.totalOut += entry.amount;
            bucket.count += 1;
        }

        return Array.from(map.values());
    }, [categories, entries]);

    const hasActiveFilters = Boolean(search.trim() || typeFilter !== 'all' || categoryFilter !== 'all' || partyFilter || dateRange !== 'all');

    const clearFilters = () => {
        setSearch('');
        setTypeFilter('all');
        setCategoryFilter('all');
        setPartyFilter('');
        setDateRange('all');
    };

    const submitNewCategory = (e: React.FormEvent) => {
        e.preventDefault();
        if (newCatName.trim().length < 2) {
            toast.error('Category name must be at least 2 characters.');
            return;
        }
        setSavingCat(true);
        router.post(
            '/admin/cashbook/categories',
            { name: newCatName.trim(), color: newCatColor },
            {
                preserveScroll: true,
                onSuccess: () => setNewCatName(''),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSavingCat(false),
            },
        );
    };

    const saveCategoryRename = (cat: LedgerCategoryRecord) => {
        if (editingCatName.trim().length < 2) {
            toast.error('Category name must be at least 2 characters.');
            return;
        }
        router.put(
            `/admin/cashbook/categories/${cat.id}`,
            { name: editingCatName.trim(), color: editingCatColor },
            {
                preserveScroll: true,
                onSuccess: () => setEditingCatId(null),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
            },
        );
    };

    const confirmDeleteCategory = () => {
        if (!deleteCatTarget) return;
        router.delete(`/admin/cashbook/categories/${deleteCatTarget.id}`, {
            data: { move_to_category_id: moveCatTargetId !== 'none' ? Number(moveCatTargetId) : null },
            preserveScroll: true,
            onSuccess: () => {
                if (categoryFilter === String(deleteCatTarget.id)) {
                    setCategoryFilter('all');
                }
                setDeleteCatTarget(null);
                setMoveCatTargetId('none');
            },
            onError: (errors) => {
                const first = Object.values(errors)[0];
                if (first) toast.error(String(first));
            },
        });
    };

    const handlePrintStatement = () => {
        if (typeof window === 'undefined') return;
        const origin = window.location.origin;
        const rowsHtml = filteredEntries
            .map(
                (row, idx) => `
                <tr>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;color:#6b7280;font-family:monospace;">${idx + 1}</td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;white-space:nowrap;">${escapeHtml(row.entryDateFormatted)}</td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;">
                        <div style="font-weight:700;color:#111827;">${escapeHtml(row.title)}</div>
                        <div style="font-size:10px;color:#6b7280;">
                            ${escapeHtml(row.categoryName)}${row.partyName ? ` • ${escapeHtml(row.partyName)}` : ''} • ${escapeHtml(row.paymentMethod.toUpperCase())}${row.notes ? ` • ${escapeHtml(row.notes)}` : ''}
                        </div>
                    </td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;font-weight:700;color:#059669;">
                        ${row.type === 'plus' ? `+৳${row.amount.toLocaleString()}` : '—'}
                    </td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;font-weight:700;color:#dc2626;">
                        ${row.type === 'minus' ? `−৳${row.amount.toLocaleString()}` : '—'}
                    </td>
                    <td style="padding:8px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;font-weight:700;">
                        ${escapeHtml(formatSignedTaka(row.runningBalance))}
                    </td>
                </tr>`,
            )
            .join('');

        const win = window.open('', '_blank', 'width=900,height=920');
        if (!win) {
            window.print();
            return;
        }

        win.document.write(`<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <title>Cashbook Statement — Bismillah Automobile</title>
    <style>
        @page { margin: 14mm; size: A4; }
        * { box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; margin: 0; padding: 20px; font-size: 12px; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #dc2626; padding-bottom: 12px; margin-bottom: 14px; }
        .header img { height: 64px; width: auto; object-fit: contain; }
        .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
        .card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 10px 12px; }
        .card-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; font-weight: 700; }
        .card-val { font-size: 16px; font-weight: 800; font-family: monospace; margin-top: 3px; }
        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7280; border-bottom: 2px solid #e5e7eb; padding: 8px 6px; }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <img src="${origin}${BRAND_LOGO_SRC}" alt="Bismillah Automobile" />
            <div style="margin-top:4px;font-size:11px;color:#4b5563;">Bismillah Automobile • Shop Cashbook</div>
        </div>
        <div style="text-align:right;">
            <div style="font-size:15px;font-weight:800;">Cashbook Statement</div>
            <div style="font-size:11px;color:#6b7280;">Printed: ${escapeHtml(new Date().toLocaleString())} • ${filteredEntries.length} entries</div>
            ${partyFilter ? `<div style="font-size:11px;font-weight:700;color:#dc2626;">Party: ${escapeHtml(partyFilter)}</div>` : ''}
        </div>
    </div>
    <div class="cards">
        <div class="card"><div class="card-label">Cash In (+)</div><div class="card-val" style="color:#059669;">+৳${filteredTotals.totalIn.toLocaleString()}</div></div>
        <div class="card"><div class="card-label">Cash Out (−)</div><div class="card-val" style="color:#dc2626;">−৳${filteredTotals.totalOut.toLocaleString()}</div></div>
        <div class="card"><div class="card-label">Net Balance</div><div class="card-val" style="color:${filteredTotals.net >= 0 ? '#059669' : '#dc2626'};">${escapeHtml(formatSignedTaka(filteredTotals.net))}</div></div>
    </div>
    <table>
        <thead>
            <tr>
                <th style="width:28px;">#</th>
                <th>Date</th>
                <th>Description / Category / Party</th>
                <th style="text-align:right;">Cash In (+)</th>
                <th style="text-align:right;">Cash Out (−)</th>
                <th style="text-align:right;">Balance</th>
            </tr>
        </thead>
        <tbody>${rowsHtml || '<tr><td colspan="6" style="padding:18px;text-align:center;color:#6b7280;">No entries in current view.</td></tr>'}</tbody>
    </table>
    <script>window.onload = function () { setTimeout(function () { window.print(); }, 250); };</script>
</body>
</html>`);
        win.document.close();
    };

    const modalPreviewAmount = Math.floor(Number(entryAmount) || 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Cashbook" />

            <DashboardPage className="gap-4">
                {/* Ultra-Clean Minimal Header — Zero Bulky Cards Above the Fold */}
                <DashboardPageHeader className="items-start gap-3 lg:items-center">
                    <div className="flex flex-wrap items-center gap-3">
                        <DashboardPageTitle>Cashbook</DashboardPageTitle>

                        {/* Compact Single-Strip Balance Summary (Matches POS Clean Style) */}
                        <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/70 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex flex-wrap items-center gap-x-3.5 gap-y-1 rounded-2xl border bg-gradient-to-r px-3.5 py-2 text-xs shadow-2xs">
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-muted-foreground font-semibold">In</span>
                                <span className="font-mono text-sm font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                                    +৳{summary.totalIn.toLocaleString()}
                                </span>
                            </div>
                            <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-muted-foreground font-semibold">Out</span>
                                <span className="text-destructive font-mono text-sm font-extrabold tabular-nums">
                                    −৳{summary.totalOut.toLocaleString()}
                                </span>
                            </div>
                            <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-muted-foreground font-semibold">Balance</span>
                                <span
                                    className={`font-mono text-sm font-black tabular-nums ${
                                        summary.netBalance >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                                    }`}
                                >
                                    {formatSignedTaka(summary.netBalance)}
                                </span>
                            </div>
                            <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-muted-foreground font-semibold">Today</span>
                                <span className="text-foreground font-mono text-sm font-bold tabular-nums">
                                    {formatSignedTaka(summary.todayNet)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Instant Primary Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            size="comfortable"
                            onClick={() => openCreateModal('plus')}
                            className="h-9.5 gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Cash In</span>
                        </Button>
                        <Button
                            type="button"
                            size="comfortable"
                            onClick={() => openCreateModal('minus')}
                            className="h-9.5 gap-1.5 rounded-xl px-3.5 text-xs font-extrabold shadow-xs"
                        >
                            <Minus className="h-4 w-4" />
                            <span>Cash Out</span>
                        </Button>
                        <Button
                            type="button"
                            size="comfortable"
                            variant="outline"
                            onClick={() => setCatModalOpen(true)}
                            className="h-9.5 gap-1.5 rounded-xl px-3 text-xs font-bold"
                        >
                            <FolderKanban className="text-primary h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Categories</span>
                        </Button>
                        <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={handlePrintStatement}
                            title="Print Cashbook Statement"
                            aria-label="Print Cashbook Statement"
                            className="h-9.5 w-9.5 rounded-xl"
                        >
                            <Printer className="h-4 w-4" />
                        </Button>
                    </div>
                </DashboardPageHeader>

                {/* Single Calm, Full-Width Cashbook Surface */}
                <Card variant="panel" className="border-border overflow-hidden">
                    {/* Minimal Single-Line Toolbar */}
                    <div className="border-border bg-card flex flex-col gap-3 border-b px-4 py-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                        {/* Segmented View Tabs */}
                        <div className="bg-secondary/75 border-border/70 inline-flex w-fit items-center gap-1 rounded-xl border p-1">
                            {[
                                { id: 'entries' as const, label: 'Entries', count: entries.length, icon: BookOpenText },
                                { id: 'parties' as const, label: 'Parties', count: partySummaries.length, icon: Users },
                                { id: 'categories' as const, label: 'Categories', count: categories.length, icon: Tag },
                            ].map((tab) => {
                                const Icon = tab.icon;
                                const active = activeView === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveView(tab.id)}
                                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-all ${
                                            active
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'text-foreground/75 hover:bg-card hover:text-foreground'
                                        }`}
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                        <span>{tab.label}</span>
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-extrabold ${
                                                active ? 'bg-white/25 text-white' : 'bg-card text-muted-foreground'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Clean Single-Line Controls */}
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative min-w-[190px] flex-1 sm:w-56 sm:flex-none">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder={activeView === 'parties' ? 'Search party...' : 'Search entries...'}
                                    className="bg-background border-border/90 h-9 rounded-xl pl-9 pr-8 text-sm"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        aria-label="Clear search"
                                        onClick={() => setSearch('')}
                                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>

                            {activeView === 'entries' && (
                                <>
                                    <div className="bg-secondary/75 border-border/70 inline-flex h-9 items-center rounded-xl border p-0.5 text-xs">
                                        {(
                                            [
                                                { id: 'all', label: 'All' },
                                                { id: 'plus', label: '+' },
                                                { id: 'minus', label: '−' },
                                            ] as const
                                        ).map((pill) => (
                                            <button
                                                key={pill.id}
                                                type="button"
                                                onClick={() => setTypeFilter(pill.id)}
                                                className={`h-7.5 rounded-lg px-2.5 font-extrabold transition-all ${
                                                    typeFilter === pill.id
                                                        ? pill.id === 'plus'
                                                            ? 'bg-emerald-600 text-white'
                                                            : 'bg-primary text-primary-foreground'
                                                        : 'text-foreground/75 hover:text-foreground'
                                                }`}
                                            >
                                                {pill.label}
                                            </button>
                                        ))}
                                    </div>

                                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                        <SelectTrigger className="bg-background border-border/90 h-9 w-[150px] rounded-xl text-xs font-semibold">
                                            <SelectValue placeholder="All Categories" />
                                        </SelectTrigger>
                                        <SelectContent className="border-border rounded-2xl shadow-lg">
                                            <SelectItem value="all">All Categories</SelectItem>
                                            {categories.map((cat) => (
                                                <SelectItem key={cat.id} value={String(cat.id)}>
                                                    {cat.name}
                                                </SelectItem>
                                            ))}
                                            <SelectItem value="uncategorized">Uncategorized</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRangeFilter)}>
                                        <SelectTrigger className="bg-background border-border/90 h-9 w-[122px] rounded-xl text-xs font-semibold">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="border-border rounded-2xl shadow-lg">
                                            <SelectItem value="all">All Time</SelectItem>
                                            <SelectItem value="today">Today</SelectItem>
                                            <SelectItem value="month">This Month</SelectItem>
                                            <SelectItem value="30days">Last 30 Days</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Active Filter Summary Strip */}
                    {activeView === 'entries' && hasActiveFilters && (
                        <div className="border-border bg-secondary/35 flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-muted-foreground font-semibold">
                                    {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
                                </span>
                                {partyFilter && (
                                    <span className="bg-primary/12 text-primary inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                                        <User className="h-3 w-3" />
                                        {partyFilter}
                                        <button type="button" onClick={() => setPartyFilter('')} aria-label="Clear party filter">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="text-muted-foreground hover:text-destructive font-semibold underline-offset-2 hover:underline"
                                >
                                    Reset
                                </button>
                            </div>
                            <div className="flex items-center gap-3 font-mono font-bold">
                                <span className="text-emerald-600 dark:text-emerald-400">+৳{filteredTotals.totalIn.toLocaleString()}</span>
                                <span className="text-destructive">−৳{filteredTotals.totalOut.toLocaleString()}</span>
                                <span className={filteredTotals.net >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'}>
                                    Net {formatSignedTaka(filteredTotals.net)}
                                </span>
                            </div>
                        </div>
                    )}

                    <CardContent className="p-0">
                        {/* VIEW 1: DATE-GROUPED ENTRIES */}
                        {activeView === 'entries' &&
                            (groupedEntries.length === 0 ? (
                                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                    <span className="bg-primary/10 text-primary mb-3 flex size-12 items-center justify-center rounded-2xl">
                                        <BookOpenText className="h-6 w-6" />
                                    </span>
                                    <p className="text-foreground text-base font-bold">
                                        {hasActiveFilters ? 'No entries match your filter' : 'No cashbook entries yet'}
                                    </p>
                                    <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                                        {hasActiveFilters
                                            ? 'Reset filters to view all recorded cashbook entries.'
                                            : 'Record your first Cash In (+) or Cash Out (−) entry in seconds.'}
                                    </p>
                                    {!hasActiveFilters ? (
                                        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                                            <Button
                                                type="button"
                                                onClick={() => openCreateModal('plus')}
                                                className="gap-1.5 rounded-xl bg-emerald-600 font-bold text-white hover:bg-emerald-700"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Record Cash In
                                            </Button>
                                            <Button type="button" variant="outline" onClick={() => openCreateModal('minus')} className="gap-1.5 rounded-xl font-bold">
                                                <Minus className="h-4 w-4" />
                                                Record Cash Out
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button type="button" variant="outline" onClick={clearFilters} className="mt-4 rounded-xl">
                                            Reset Filters
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    {groupedEntries.map((group) => {
                                        const dayNet = group.dayIn - group.dayOut;
                                        return (
                                            <div key={group.dateKey}>
                                                {/* Subtle Date Divider */}
                                                <div className="border-border/60 bg-secondary/35 flex flex-wrap items-center justify-between gap-2 border-y px-5 py-2 text-xs first:border-t-0">
                                                    <span className="text-foreground/85 font-bold tracking-tight">{group.label}</span>
                                                    <div className="flex items-center gap-3 font-mono text-[11px] font-bold">
                                                        {group.dayIn > 0 && (
                                                            <span className="text-emerald-600 dark:text-emerald-400">
                                                                +৳{group.dayIn.toLocaleString()}
                                                            </span>
                                                        )}
                                                        {group.dayOut > 0 && (
                                                            <span className="text-destructive">−৳{group.dayOut.toLocaleString()}</span>
                                                        )}
                                                        <span className="text-muted-foreground">Net {formatSignedTaka(dayNet)}</span>
                                                    </div>
                                                </div>

                                                {/* Whisper-Clean Entry Rows */}
                                                <div className="divide-border/50 divide-y">
                                                    {group.items.map((row) => {
                                                        const catColor = colorMeta(row.categoryColor);
                                                        return (
                                                            <div
                                                                key={row.id}
                                                                className="group hover:bg-secondary/30 flex flex-col gap-2.5 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                                            >
                                                                <div className="flex min-w-0 items-center gap-3.5">
                                                                    <span
                                                                        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                                                                            row.type === 'plus'
                                                                                ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                                                                                : 'bg-primary/10 text-primary'
                                                                        }`}
                                                                    >
                                                                        {row.type === 'plus' ? (
                                                                            <ArrowDownLeft className="h-4 w-4" />
                                                                        ) : (
                                                                            <ArrowUpRight className="h-4 w-4" />
                                                                        )}
                                                                    </span>

                                                                    <div className="min-w-0 space-y-0.5">
                                                                        <div className="flex flex-wrap items-center gap-2">
                                                                            <span className="text-foreground text-sm font-bold">{row.title}</span>
                                                                            <span
                                                                                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${catColor.soft}`}
                                                                            >
                                                                                <span className={`h-1.5 w-1.5 rounded-full ${catColor.dot}`} />
                                                                                {row.categoryName}
                                                                            </span>
                                                                        </div>
                                                                        <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                                                            <span className="font-semibold uppercase">{row.paymentMethod}</span>
                                                                            {row.partyName && (
                                                                                <>
                                                                                    <span>·</span>
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => setPartyFilter(row.partyName)}
                                                                                        className="text-foreground hover:text-primary inline-flex items-center gap-1 font-semibold transition-colors"
                                                                                    >
                                                                                        <User className="h-3 w-3" />
                                                                                        {row.partyName}
                                                                                    </button>
                                                                                </>
                                                                            )}
                                                                            {row.notes && (
                                                                                <>
                                                                                    <span>·</span>
                                                                                    <span className="truncate">{row.notes}</span>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <div className="flex shrink-0 items-center justify-between gap-4 pl-12.5 sm:justify-end sm:pl-0">
                                                                    <div className="text-left sm:text-right">
                                                                        <p
                                                                            className={`font-mono text-base font-extrabold tabular-nums ${
                                                                                row.type === 'plus'
                                                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                                                    : 'text-destructive'
                                                                            }`}
                                                                        >
                                                                            {row.type === 'plus'
                                                                                ? `+৳${row.amount.toLocaleString()}`
                                                                                : `−৳${row.amount.toLocaleString()}`}
                                                                        </p>
                                                                        <p className="text-muted-foreground font-mono text-[11px] font-medium tabular-nums">
                                                                            Bal {formatSignedTaka(row.runningBalance)}
                                                                        </p>
                                                                    </div>

                                                                    <div className="flex items-center gap-0.5 opacity-100 transition-opacity sm:opacity-65 sm:group-hover:opacity-100">
                                                                        <Button
                                                                            type="button"
                                                                            size="icon"
                                                                            variant="ghost"
                                                                            className="h-8 w-8 rounded-lg"
                                                                            aria-label={`Edit ${row.title}`}
                                                                            onClick={() => openEditModal(row)}
                                                                        >
                                                                            <Pencil className="h-3.5 w-3.5" />
                                                                        </Button>
                                                                        <Button
                                                                            type="button"
                                                                            size="icon"
                                                                            variant="ghost"
                                                                            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive h-8 w-8 rounded-lg"
                                                                            aria-label={`Delete ${row.title}`}
                                                                            onClick={() => setDeleteTarget(row)}
                                                                        >
                                                                            <Trash2 className="h-3.5 w-3.5" />
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}

                        {/* VIEW 2: PARTY ACCOUNTS (DUE / CREDIT) */}
                        {activeView === 'parties' &&
                            (filteredParties.length === 0 ? (
                                <DataListEmpty>
                                    No party accounts yet. Add a <strong>Party Name</strong> when recording an entry to track each person&apos;s due
                                    or deposit automatically.
                                </DataListEmpty>
                            ) : (
                                <div>
                                    <div className="border-border bg-secondary/35 flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2 text-xs">
                                        <span className="text-muted-foreground font-semibold">{filteredParties.length} Party Account(s)</span>
                                        <div className="flex items-center gap-4 font-mono font-bold">
                                            <span className="text-emerald-600 dark:text-emerald-400">
                                                Deposits: +৳{partyNetTotals.totalCredit.toLocaleString()}
                                            </span>
                                            <span className="text-destructive">Due Out: −৳{partyNetTotals.totalDue.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div className="divide-border/50 divide-y">
                                        {filteredParties.map((party) => {
                                            const isCredit = party.netBalance > 0;
                                            const isDue = party.netBalance < 0;
                                            return (
                                                <div
                                                    key={party.partyName}
                                                    className="hover:bg-secondary/30 flex flex-col gap-3 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3.5">
                                                        <span
                                                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                                                isCredit
                                                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                                                                    : isDue
                                                                      ? 'bg-primary/12 text-primary'
                                                                      : 'bg-secondary text-muted-foreground'
                                                            }`}
                                                        >
                                                            {getInitials(party.partyName)}
                                                        </span>
                                                        <div className="min-w-0 space-y-0.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="text-foreground text-sm font-bold">{party.partyName}</span>
                                                                {party.partyPhone && (
                                                                    <span className="text-muted-foreground font-mono text-xs">{party.partyPhone}</span>
                                                                )}
                                                                <Badge
                                                                    variant={isCredit ? 'soft' : isDue ? 'destructive' : 'secondary'}
                                                                    className="rounded-full px-2 py-0 text-[10px] font-bold uppercase"
                                                                >
                                                                    {isCredit ? 'Deposit (+)' : isDue ? 'Due (−)' : 'Settled'}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-muted-foreground text-xs">
                                                                In{' '}
                                                                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                                                    +৳{party.totalIn.toLocaleString()}
                                                                </span>{' '}
                                                                · Out <span className="text-destructive font-mono">−৳{party.totalOut.toLocaleString()}</span> ·{' '}
                                                                {party.entriesCount} {party.entriesCount === 1 ? 'entry' : 'entries'} · {party.lastDate}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 flex-wrap items-center gap-2 pl-12.5 sm:pl-0">
                                                        <span
                                                            className={`mr-1 font-mono text-base font-extrabold tabular-nums ${
                                                                isCredit
                                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                                    : isDue
                                                                      ? 'text-destructive'
                                                                      : 'text-muted-foreground'
                                                            }`}
                                                        >
                                                            {formatSignedTaka(party.netBalance)}
                                                        </span>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => openCreateModal('plus', party)}
                                                            className="h-8 gap-1 rounded-lg border-emerald-500/35 px-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                                                        >
                                                            <Plus className="h-3 w-3" />
                                                            Cash In
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => openCreateModal('minus', party)}
                                                            className="border-primary/35 text-primary hover:bg-primary/10 h-8 gap-1 rounded-lg px-2.5 text-xs font-bold"
                                                        >
                                                            <Minus className="h-3 w-3" />
                                                            Cash Out
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="secondary"
                                                            onClick={() => {
                                                                setPartyFilter(party.partyName);
                                                                setActiveView('entries');
                                                            }}
                                                            className="h-8 rounded-lg px-2.5 text-xs font-bold"
                                                        >
                                                            History
                                                        </Button>
                                                        {party.partyPhone && (
                                                            <Button
                                                                type="button"
                                                                size="icon"
                                                                variant="outline"
                                                                asChild
                                                                className="h-8 w-8 rounded-lg text-emerald-700 dark:text-emerald-400"
                                                                title="Send WhatsApp statement"
                                                            >
                                                                <a
                                                                    href={toWhatsappUrl(
                                                                        party.partyPhone,
                                                                        `Assalamu Alaikum ${party.partyName}, Bismillah Automobile Account Summary — Cash In: ৳${party.totalIn.toLocaleString()}, Cash Out: ৳${party.totalOut.toLocaleString()}, Net Balance: ${formatSignedTaka(party.netBalance)}.`,
                                                                    )}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                >
                                                                    <MessageCircle className="h-3.5 w-3.5" />
                                                                </a>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                        {/* VIEW 3: CLEAN CATEGORY GRID */}
                        {activeView === 'categories' && (
                            <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
                                {categoryBreakdowns.map((cat) => {
                                    const net = cat.totalIn - cat.totalOut;
                                    const cm = colorMeta(cat.color);
                                    return (
                                        <button
                                            key={cat.key}
                                            type="button"
                                            onClick={() => {
                                                setCategoryFilter(cat.key);
                                                setActiveView('entries');
                                            }}
                                            className="border-border bg-card hover:border-primary/45 hover:bg-secondary/30 flex flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-all"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="flex items-center gap-2 text-sm font-bold">
                                                    <span className={`h-2.5 w-2.5 rounded-full ${cm.dot}`} />
                                                    {cat.name}
                                                </span>
                                                <span className="text-muted-foreground font-mono text-xs font-semibold">{cat.count}</span>
                                            </div>
                                            <div className="flex items-baseline justify-between gap-2">
                                                <div className="space-x-2.5 font-mono text-xs font-semibold">
                                                    <span className="text-emerald-600 dark:text-emerald-400">+৳{cat.totalIn.toLocaleString()}</span>
                                                    <span className="text-destructive">−৳{cat.totalOut.toLocaleString()}</span>
                                                </div>
                                                <span
                                                    className={`font-mono text-sm font-extrabold ${
                                                        net >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                                                    }`}
                                                >
                                                    {formatSignedTaka(net)}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}

                                <button
                                    type="button"
                                    onClick={() => setCatModalOpen(true)}
                                    className="border-border/90 text-muted-foreground hover:border-primary/50 hover:text-primary flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed p-4 text-xs font-bold transition-colors"
                                >
                                    <Plus className="h-5 w-5" />
                                    <span>Manage Categories</span>
                                </button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* Focused Add / Edit Cashbook Entry Modal */}
            <Dialog open={entryModalOpen} onOpenChange={(open) => !savingEntry && setEntryModalOpen(open)}>
                <DialogContent
                    closeDisabled={savingEntry}
                    className="border-border bg-card max-h-[92dvh] w-[calc(100vw-1.5rem)] gap-0 overflow-hidden rounded-2xl p-0 shadow-xl sm:max-w-md sm:rounded-2xl"
                >
                    <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex items-center justify-between gap-2 border-b bg-gradient-to-r px-4 py-3 pr-11">
                        <div className="flex items-center gap-2">
                            <span
                                className={`flex size-7 items-center justify-center rounded-lg text-white ${
                                    entryType === 'plus' ? 'bg-emerald-600' : 'bg-primary'
                                }`}
                            >
                                {entryType === 'plus' ? <Plus className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                            </span>
                            <div>
                                <DialogTitle className="text-foreground text-sm font-extrabold tracking-tight">
                                    {editingEntry ? 'Edit Entry' : entryType === 'plus' ? 'Record Cash In' : 'Record Cash Out'}
                                </DialogTitle>
                                <DialogDescription className="sr-only">
                                    Record a Cash In or Cash Out transaction in your Cashbook.
                                </DialogDescription>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={submitEntry}>
                        <div className="max-h-[70dvh] space-y-3.5 overflow-y-auto px-4 py-4">
                            <div className="bg-secondary/85 border-border/70 grid grid-cols-2 gap-1 rounded-xl border p-1">
                                <button
                                    type="button"
                                    onClick={() => setEntryType('plus')}
                                    className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-all ${
                                        entryType === 'plus'
                                            ? 'bg-emerald-600 text-white shadow-xs'
                                            : 'text-foreground/75 hover:bg-card hover:text-emerald-700'
                                    }`}
                                >
                                    <ArrowDownLeft className="h-3.5 w-3.5" />
                                    Cash In (+)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEntryType('minus')}
                                    className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-all ${
                                        entryType === 'minus'
                                            ? 'bg-primary text-primary-foreground shadow-xs'
                                            : 'text-foreground/75 hover:bg-card hover:text-primary'
                                    }`}
                                >
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                    Cash Out (−)
                                </button>
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="modal-cashbook-amount" className="text-xs font-semibold">
                                    Amount (৳)
                                </Label>
                                <div className="relative">
                                    <span
                                        className={`pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-lg font-black ${
                                            entryType === 'plus' ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'
                                        }`}
                                    >
                                        {entryType === 'plus' ? '+৳' : '−৳'}
                                    </span>
                                    <Input
                                        ref={amountInputRef}
                                        id="modal-cashbook-amount"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        required
                                        value={entryAmount}
                                        placeholder="0"
                                        onChange={(e) => setEntryAmount(e.target.value.replace(/^0+(?=\d)/, ''))}
                                        className="h-12 pl-12 font-mono text-xl font-black tabular-nums"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="modal-cashbook-title" className="text-xs font-semibold">
                                    Description
                                </Label>
                                <Input
                                    id="modal-cashbook-title"
                                    required
                                    value={entryTitle}
                                    onChange={(e) => setEntryTitle(e.target.value)}
                                    placeholder={
                                        entryType === 'plus'
                                            ? 'e.g. Rahim due payment, Cash deposit...'
                                            : 'e.g. Tea & snacks, Customer due, Owner draw...'
                                    }
                                    className="h-10 text-sm"
                                />
                            </div>

                            <div className="grid gap-2.5 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-xs font-semibold">Category</Label>
                                        <button
                                            type="button"
                                            onClick={() => setCatModalOpen(true)}
                                            className="text-primary text-[11px] font-bold hover:underline"
                                        >
                                            + New
                                        </button>
                                    </div>
                                    <Select value={entryCategoryId} onValueChange={setEntryCategoryId}>
                                        <SelectTrigger className="h-10 rounded-xl text-sm">
                                            <SelectValue placeholder="Choose" />
                                        </SelectTrigger>
                                        <SelectContent className="border-border rounded-2xl shadow-lg">
                                            <SelectItem value="none">Uncategorized</SelectItem>
                                            {categories.map((cat) => (
                                                <SelectItem key={cat.id} value={String(cat.id)}>
                                                    {cat.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs font-semibold">Date</Label>
                                    <DatePicker value={entryDate} onChange={setEntryDate} />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Payment Method</Label>
                                <div className="bg-secondary/85 border-border/70 grid grid-cols-5 gap-1 rounded-xl border p-1">
                                    {PAYMENT_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setEntryMethod(opt.value)}
                                            className={`h-8 rounded-lg text-xs font-bold transition-all ${
                                                entryMethod === opt.value
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-foreground/75 hover:bg-card hover:text-foreground'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="border-border/80 bg-secondary/30 rounded-xl border">
                                <button
                                    type="button"
                                    onClick={() => setShowExtraFields((prev) => !prev)}
                                    className="text-foreground/85 flex w-full items-center justify-between px-3 py-2 text-xs font-bold"
                                >
                                    <span className="inline-flex items-center gap-1.5">
                                        <User className="text-primary h-3.5 w-3.5" />
                                        Party &amp; Note (Optional)
                                        {(entryPartyName.trim() || entryNotes.trim()) && (
                                            <span className="bg-primary/12 text-primary rounded-full px-1.5 py-0 text-[10px]">Added</span>
                                        )}
                                    </span>
                                    {showExtraFields ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                                </button>
                                {showExtraFields && (
                                    <div className="border-border/60 space-y-2.5 border-t px-3 py-2.5">
                                        <div className="grid gap-2 sm:grid-cols-2">
                                            <div className="space-y-1">
                                                <Label htmlFor="modal-cashbook-party" className="text-[11px] font-semibold">
                                                    Party Name
                                                </Label>
                                                <Input
                                                    id="modal-cashbook-party"
                                                    list="cashbook-party-list"
                                                    value={entryPartyName}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setEntryPartyName(val);
                                                        const knownPhone = partyPhoneMap.get(val.trim().toLowerCase());
                                                        if (knownPhone && !entryPartyPhone) setEntryPartyPhone(knownPhone);
                                                    }}
                                                    placeholder="e.g. Rahim Traders"
                                                    className="bg-card h-9 text-xs"
                                                />
                                                <datalist id="cashbook-party-list">
                                                    {partySummaries.map((p) => (
                                                        <option key={p.partyName} value={p.partyName} />
                                                    ))}
                                                </datalist>
                                            </div>
                                            <div className="space-y-1">
                                                <Label htmlFor="modal-cashbook-phone" className="text-[11px] font-semibold">
                                                    Phone
                                                </Label>
                                                <Input
                                                    id="modal-cashbook-phone"
                                                    value={entryPartyPhone}
                                                    onChange={(e) => setEntryPartyPhone(e.target.value)}
                                                    placeholder="01XXXXXXXXX"
                                                    className="bg-card h-9 font-mono text-xs"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="modal-cashbook-note" className="text-[11px] font-semibold">
                                                Note
                                            </Label>
                                            <Input
                                                id="modal-cashbook-note"
                                                value={entryNotes}
                                                onChange={(e) => setEntryNotes(e.target.value)}
                                                placeholder="Slip number, reference, or extra detail..."
                                                className="bg-card h-9 text-xs"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="border-border bg-secondary/35 flex items-center justify-end gap-2 border-t px-4 py-2.5">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={savingEntry}
                                onClick={() => setEntryModalOpen(false)}
                                className="h-9 rounded-xl px-3.5 text-xs font-bold"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={savingEntry}
                                className={`h-9 gap-1.5 rounded-xl px-4 text-xs font-extrabold ${
                                    entryType === 'plus' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : ''
                                }`}
                            >
                                {savingEntry ? <Spinner className="motion-reduce:animate-none" /> : null}
                                <span>
                                    {savingEntry
                                        ? 'Saving...'
                                        : editingEntry
                                          ? 'Save Changes'
                                          : entryType === 'plus'
                                            ? `Save Cash In${modalPreviewAmount > 0 ? ` · +৳${modalPreviewAmount.toLocaleString()}` : ''}`
                                            : `Save Cash Out${modalPreviewAmount > 0 ? ` · −৳${modalPreviewAmount.toLocaleString()}` : ''}`}
                                </span>
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Manage Categories Modal */}
            <Dialog open={catModalOpen} onOpenChange={setCatModalOpen}>
                <DialogContent variant="panel" className="sm:max-w-lg">
                    <DialogHeader className="gap-1 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-lg font-extrabold tracking-tight">Manage Categories</DialogTitle>
                        <DialogDescription className="text-xs">
                            Create, rename, or color-tag categories for your Cashbook entries.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitNewCategory} className="border-border bg-secondary/35 space-y-2.5 rounded-xl border p-3">
                        <div className="flex gap-2">
                            <Input
                                value={newCatName}
                                onChange={(e) => setNewCatName(e.target.value)}
                                placeholder="New category name (e.g. Party Due, Bank Transfer)..."
                                className="bg-card h-9.5 flex-1 text-sm"
                            />
                            <Button type="submit" disabled={savingCat} className="h-9.5 gap-1 rounded-xl px-3.5 text-xs font-bold">
                                <Plus className="h-3.5 w-3.5" />
                                Add
                            </Button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-muted-foreground mr-1 text-[11px] font-semibold">Color:</span>
                            {COLOR_OPTIONS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => setNewCatColor(c.value)}
                                    title={c.label}
                                    className={`flex h-6 w-6 items-center justify-center rounded-full transition-transform ${c.dot} ${
                                        newCatColor === c.value ? 'ring-foreground scale-110 ring-2 ring-offset-2' : 'opacity-75 hover:opacity-100'
                                    }`}
                                >
                                    {newCatColor === c.value && <Check className="h-3 w-3 text-white" />}
                                </button>
                            ))}
                        </div>
                    </form>

                    <div className="divide-border max-h-72 divide-y overflow-y-auto rounded-xl border">
                        {categories.map((cat) => {
                            const isEditing = editingCatId === cat.id;
                            const cm = colorMeta(cat.color);
                            return (
                                <div key={cat.id} className="flex items-center justify-between gap-2 px-3 py-2.5">
                                    {isEditing ? (
                                        <div className="flex flex-1 flex-wrap items-center gap-2">
                                            <Input
                                                value={editingCatName}
                                                onChange={(e) => setEditingCatName(e.target.value)}
                                                className="h-8 min-w-[140px] flex-1 text-xs font-semibold"
                                            />
                                            <div className="flex items-center gap-1">
                                                {COLOR_OPTIONS.map((c) => (
                                                    <button
                                                        key={c.value}
                                                        type="button"
                                                        onClick={() => setEditingCatColor(c.value)}
                                                        className={`h-4.5 w-4.5 rounded-full ${c.dot} ${
                                                            editingCatColor === c.value ? 'ring-foreground ring-2 ring-offset-1' : 'opacity-65'
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                            <Button type="button" size="sm" className="h-8 px-2.5 text-xs" onClick={() => saveCategoryRename(cat)}>
                                                Save
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                className="h-8 px-2 text-xs"
                                                onClick={() => setEditingCatId(null)}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${cm.soft}`}>
                                                    <span className={`h-2 w-2 rounded-full ${cm.dot}`} />
                                                    {cat.name}
                                                </span>
                                                <span className="text-muted-foreground font-mono text-[11px]">{cat.entriesCount}</span>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-1">
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-7.5 w-7.5 rounded-lg"
                                                    onClick={() => {
                                                        setEditingCatId(cat.id);
                                                        setEditingCatName(cat.name);
                                                        setEditingCatColor(cat.color);
                                                    }}
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    className="text-destructive hover:bg-destructive/10 h-7.5 w-7.5 rounded-lg"
                                                    onClick={() => {
                                                        setDeleteCatTarget(cat);
                                                        setMoveCatTargetId('none');
                                                    }}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Category Confirmation */}
            <Dialog open={Boolean(deleteCatTarget)} onOpenChange={(open) => !open && setDeleteCatTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-md">
                    <DialogHeader className="gap-1.5 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-lg font-extrabold tracking-tight">
                            Delete &ldquo;{deleteCatTarget?.name}&rdquo;
                        </DialogTitle>
                        <DialogDescription className="text-sm">
                            {deleteCatTarget && deleteCatTarget.entriesCount > 0
                                ? `${deleteCatTarget.entriesCount} entry(ies) use this category. Choose where to move them (entries are never deleted).`
                                : 'Remove this category from Cashbook?'}
                        </DialogDescription>
                    </DialogHeader>
                    {deleteCatTarget && deleteCatTarget.entriesCount > 0 && (
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">Move existing entries to</Label>
                            <Select value={moveCatTargetId} onValueChange={setMoveCatTargetId}>
                                <SelectTrigger className="h-10 rounded-xl text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="border-border rounded-2xl shadow-lg">
                                    <SelectItem value="none">Leave Uncategorized</SelectItem>
                                    {categories
                                        .filter((c) => c.id !== deleteCatTarget.id)
                                        .map((c) => (
                                            <SelectItem key={c.id} value={String(c.id)}>
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    <DialogFooter className="gap-2 pt-1">
                        <Button type="button" variant="outline" onClick={() => setDeleteCatTarget(null)}>
                            Cancel
                        </Button>
                        <Button type="button" variant="destructive" onClick={confirmDeleteCategory}>
                            Delete Category
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Entry Confirmation */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-md">
                    <DialogHeader className="gap-1.5 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-lg font-extrabold tracking-tight">Delete Entry</DialogTitle>
                        <DialogDescription className="text-sm">
                            Delete <strong>{deleteTarget?.title}</strong> (
                            {deleteTarget ? (deleteTarget.type === 'plus' ? '+' : '−') : ''}৳
                            {deleteTarget?.amount.toLocaleString()})? Running balances will recalculate automatically.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 pt-1">
                        <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                if (!deleteTarget) return;
                                router.delete(`/admin/cashbook/${deleteTarget.id}`, {
                                    preserveScroll: true,
                                    onSuccess: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Delete Entry
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
