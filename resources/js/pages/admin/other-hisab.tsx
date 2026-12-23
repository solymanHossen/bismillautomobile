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
    Wallet,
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
    totalPlus: number;
    totalMinus: number;
    netBalance: number;
    entriesCount: number;
    lastDate: string;
}

interface OtherHisabProps {
    entries: LedgerEntryRecord[];
    categories: LedgerCategoryRecord[];
    partySummaries: PartySummaryRecord[];
    summary: {
        totalPlus: number;
        plusCount: number;
        totalMinus: number;
        minusCount: number;
        netBalance: number;
        todayPlus: number;
        todayMinus: number;
        todayNet: number;
        monthPlus: number;
        monthMinus: number;
        monthNet: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Other Hisab', href: '/admin/other-hisab' },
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

export default function AdminOtherHisab({ entries, categories, partySummaries, summary }: OtherHisabProps) {
    const amountInputRef = useRef<HTMLInputElement | null>(null);

    // View & clean single-row filter state
    const [activeView, setActiveView] = useState<ViewTab>('entries');
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | EntryType>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [partyFilter, setPartyFilter] = useState<string>('');
    const [dateRange, setDateRange] = useState<DateRangeFilter>('all');

    // Unified Add / Edit Entry Modal state (focused, uncluttered)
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

    // Focus amount input automatically when opening the entry modal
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
        setEntryTitle(presetParty ? `${presetParty.partyName} — ${nextType === 'plus' ? 'Joma' : 'Baki / Out'}` : '');
        const smartCat = categories.find((c) =>
            nextType === 'plus' ? c.name.toLowerCase().includes('joma') : c.name.toLowerCase().includes('baki'),
        );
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
            router.put(`/admin/other-hisab/${editingEntry.id}`, payload, options);
        } else {
            router.post('/admin/other-hisab', payload, options);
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
        let plus = 0;
        let minus = 0;
        for (const row of filteredEntries) {
            if (row.type === 'plus') plus += row.amount;
            else minus += row.amount;
        }
        return { plus, minus, net: plus - minus };
    }, [filteredEntries]);

    // Group visible entries cleanly by date for calm, effortless scannability
    const groupedEntries = useMemo(() => {
        const today = todayIso();
        const yesterday = yesterdayIso();
        const groups: {
            dateKey: string;
            label: string;
            dayPlus: number;
            dayMinus: number;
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
                    dayPlus: 0,
                    dayMinus: 0,
                    items: [],
                };
                map.set(key, group);
                groups.push(group);
            }
            if (row.type === 'plus') group.dayPlus += row.amount;
            else group.dayMinus += row.amount;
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
        let totalJoma = 0;
        let totalBaki = 0;
        for (const p of partySummaries) {
            if (p.netBalance > 0) totalJoma += p.netBalance;
            else if (p.netBalance < 0) totalBaki += Math.abs(p.netBalance);
        }
        return { totalJoma, totalBaki };
    }, [partySummaries]);

    const categoryBreakdowns = useMemo(() => {
        const map = new Map<string, { key: string; id: number | null; name: string; color: CategoryColor; plus: number; minus: number; count: number }>();

        for (const cat of categories) {
            map.set(String(cat.id), {
                key: String(cat.id),
                id: cat.id,
                name: cat.name,
                color: cat.color,
                plus: 0,
                minus: 0,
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
                    plus: 0,
                    minus: 0,
                    count: 0,
                });
            }
            const bucket = map.get(key)!;
            if (entry.type === 'plus') bucket.plus += entry.amount;
            else bucket.minus += entry.amount;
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
            '/admin/other-hisab/categories',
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
            `/admin/other-hisab/categories/${cat.id}`,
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
        router.delete(`/admin/other-hisab/categories/${deleteCatTarget.id}`, {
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
    <title>Other Hisab Statement — Bismillah Automobile</title>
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
            <div style="margin-top:4px;font-size:11px;color:#4b5563;">Bismillah Automobile • Shop Cashbook / Other Hisab</div>
        </div>
        <div style="text-align:right;">
            <div style="font-size:15px;font-weight:800;">Other Hisab Statement</div>
            <div style="font-size:11px;color:#6b7280;">Printed: ${escapeHtml(new Date().toLocaleString())} • ${filteredEntries.length} entries</div>
            ${partyFilter ? `<div style="font-size:11px;font-weight:700;color:#dc2626;">Party: ${escapeHtml(partyFilter)}</div>` : ''}
        </div>
    </div>
    <div class="cards">
        <div class="card"><div class="card-label">Total Plus (+ Joma)</div><div class="card-val" style="color:#059669;">+৳${filteredTotals.plus.toLocaleString()}</div></div>
        <div class="card"><div class="card-label">Total Minus (− Out)</div><div class="card-val" style="color:#dc2626;">−৳${filteredTotals.minus.toLocaleString()}</div></div>
        <div class="card"><div class="card-label">Net Balance</div><div class="card-val" style="color:${filteredTotals.net >= 0 ? '#059669' : '#dc2626'};">${escapeHtml(formatSignedTaka(filteredTotals.net))}</div></div>
    </div>
    <table>
        <thead>
            <tr>
                <th style="width:28px;">#</th>
                <th>Date</th>
                <th>Description / Category / Party</th>
                <th style="text-align:right;">Plus (+)</th>
                <th style="text-align:right;">Minus (−)</th>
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
            <Head title="Other Hisab" />

            <DashboardPage className="gap-5">
                {/* Serene Minimal Header with Instant + Plus / − Minus Actions */}
                <DashboardPageHeader className="items-start gap-3 sm:items-center">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-2xl">
                            <BookOpenText className="h-5 w-5" />
                        </span>
                        <div>
                            <DashboardPageTitle>Other Hisab</DashboardPageTitle>
                            <p className="text-muted-foreground text-xs font-medium">Simple shop cashbook · Baki, Joma &amp; daily accounts</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            size="comfortable"
                            onClick={() => openCreateModal('plus')}
                            className="h-10 gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white shadow-xs hover:bg-emerald-700"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Plus (Joma)</span>
                        </Button>
                        <Button
                            type="button"
                            size="comfortable"
                            onClick={() => openCreateModal('minus')}
                            className="h-10 gap-1.5 rounded-xl px-4 text-sm font-bold shadow-xs"
                        >
                            <Minus className="h-4 w-4" />
                            <span>Minus (Out)</span>
                        </Button>
                        <Button
                            type="button"
                            size="comfortable"
                            variant="outline"
                            onClick={() => setCatModalOpen(true)}
                            className="h-10 gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                        >
                            <FolderKanban className="text-primary h-4 w-4" />
                            <span className="hidden sm:inline">Categories</span>
                        </Button>
                        <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={handlePrintStatement}
                            title="Print Hisab Statement"
                            aria-label="Print Hisab Statement"
                            className="h-10 w-10 rounded-xl"
                        >
                            <Printer className="h-4 w-4" />
                        </Button>
                    </div>
                </DashboardPageHeader>

                {/* 3 Breathable, High-Clarity Summary Cards */}
                <div className="grid gap-3.5 sm:grid-cols-3">
                    <Card variant="panel" className="border-border/90 overflow-hidden">
                        <CardContent className="flex items-center justify-between gap-3 p-5">
                            <div className="min-w-0 space-y-1">
                                <p className="text-muted-foreground text-xs font-semibold">Total Plus (Joma / In)</p>
                                <p className="font-mono text-2xl font-black tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">
                                    +৳{summary.totalPlus.toLocaleString()}
                                </p>
                                <p className="text-muted-foreground text-[11px] font-medium">
                                    {summary.plusCount} {summary.plusCount === 1 ? 'entry' : 'entries'} · Today +৳{summary.todayPlus.toLocaleString()}
                                </p>
                            </div>
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                                <ArrowDownLeft className="h-5 w-5" />
                            </span>
                        </CardContent>
                    </Card>

                    <Card variant="panel" className="border-border/90 overflow-hidden">
                        <CardContent className="flex items-center justify-between gap-3 p-5">
                            <div className="min-w-0 space-y-1">
                                <p className="text-muted-foreground text-xs font-semibold">Total Minus (Out / Baki)</p>
                                <p className="text-destructive font-mono text-2xl font-black tracking-tight tabular-nums">
                                    −৳{summary.totalMinus.toLocaleString()}
                                </p>
                                <p className="text-muted-foreground text-[11px] font-medium">
                                    {summary.minusCount} {summary.minusCount === 1 ? 'entry' : 'entries'} · Today −৳{summary.todayMinus.toLocaleString()}
                                </p>
                            </div>
                            <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-2xl">
                                <ArrowUpRight className="h-5 w-5" />
                            </span>
                        </CardContent>
                    </Card>

                    <Card
                        variant="panel"
                        className="border-primary/20 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 overflow-hidden bg-gradient-to-br"
                    >
                        <CardContent className="flex items-center justify-between gap-3 p-5">
                            <div className="min-w-0 space-y-1">
                                <p className="text-muted-foreground text-xs font-semibold">Current Net Balance</p>
                                <p
                                    className={`font-mono text-2xl font-black tracking-tight tabular-nums ${
                                        summary.netBalance >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                                    }`}
                                >
                                    {formatSignedTaka(summary.netBalance)}
                                </p>
                                <p className="text-muted-foreground text-[11px] font-medium">
                                    Today: <span className="text-foreground font-mono font-bold">{formatSignedTaka(summary.todayNet)}</span> · Month:{' '}
                                    <span className="text-foreground font-mono font-bold">{formatSignedTaka(summary.monthNet)}</span>
                                </p>
                            </div>
                            <span className="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-2xl shadow-xs">
                                <Wallet className="h-5 w-5" />
                            </span>
                        </CardContent>
                    </Card>
                </div>

                {/* Single Full-Width Breathable Khata Surface */}
                <Card variant="panel" className="border-border overflow-hidden">
                    {/* Single Calm Unified Toolbar */}
                    <div className="border-primary/15 from-primary/[0.07] via-primary/[0.03] to-secondary/70 dark:from-primary/[0.14] dark:via-primary/[0.06] dark:to-secondary/45 flex flex-col gap-3 border-b bg-gradient-to-r px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                        {/* Clean 3-Tab Switcher */}
                        <div className="bg-card/90 border-border/80 inline-flex w-fit items-center gap-1 rounded-xl border p-1 shadow-2xs">
                            {[
                                { id: 'entries' as const, label: 'Cashbook', count: entries.length, icon: BookOpenText },
                                { id: 'parties' as const, label: 'Party Hisab', count: partySummaries.length, icon: Users },
                                { id: 'categories' as const, label: 'Categories', count: categories.length, icon: Tag },
                            ].map((tab) => {
                                const Icon = tab.icon;
                                const active = activeView === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveView(tab.id)}
                                        className={`inline-flex h-8.5 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-all ${
                                            active
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'text-foreground/75 hover:bg-primary/[0.07] hover:text-primary'
                                        }`}
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                        <span>{tab.label}</span>
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-extrabold ${
                                                active ? 'bg-white/25 text-white' : 'bg-secondary text-muted-foreground'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Compact Single-Line Filters (Zero Wrapping Chip Soup) */}
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-none">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder={activeView === 'parties' ? 'Search party...' : 'Search hisab...'}
                                    className="bg-card border-border/90 h-9.5 rounded-xl pl-9 pr-8 text-sm shadow-2xs"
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
                                    <div className="bg-card/90 border-border/80 inline-flex h-9.5 items-center rounded-xl border p-0.5 text-xs shadow-2xs">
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
                                                className={`h-8 rounded-lg px-2.5 font-extrabold transition-all ${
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
                                        <SelectTrigger className="bg-card border-border/90 h-9.5 w-[155px] rounded-xl text-xs font-semibold shadow-2xs">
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
                                        <SelectTrigger className="bg-card border-border/90 h-9.5 w-[125px] rounded-xl text-xs font-semibold shadow-2xs">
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

                    {/* Active Filter Banner (Only shown when filtering) */}
                    {activeView === 'entries' && hasActiveFilters && (
                        <div className="border-border bg-secondary/40 flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-muted-foreground font-semibold">
                                    Showing {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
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
                                    Clear all
                                </button>
                            </div>
                            <div className="flex items-center gap-3 font-mono font-bold">
                                <span className="text-emerald-600 dark:text-emerald-400">+৳{filteredTotals.plus.toLocaleString()}</span>
                                <span className="text-destructive">−৳{filteredTotals.minus.toLocaleString()}</span>
                                <span className={filteredTotals.net >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'}>
                                    Net {formatSignedTaka(filteredTotals.net)}
                                </span>
                            </div>
                        </div>
                    )}

                    <CardContent className="p-0">
                        {/* VIEW 1: CLEAN DATE-GROUPED CASHBOOK */}
                        {activeView === 'entries' &&
                            (groupedEntries.length === 0 ? (
                                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                                    <span className="bg-primary/10 text-primary mb-3 flex size-12 items-center justify-center rounded-2xl">
                                        <BookOpenText className="h-6 w-6" />
                                    </span>
                                    <p className="text-foreground text-base font-bold">
                                        {hasActiveFilters ? 'No entries match your filter' : 'Your Other Hisab khata is ready'}
                                    </p>
                                    <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                                        {hasActiveFilters
                                            ? 'Try clearing your search or category filter to see all entries.'
                                            : 'Record any Plus (+) Joma or Minus (−) Khoroch / Baki in seconds.'}
                                    </p>
                                    {!hasActiveFilters ? (
                                        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                                            <Button
                                                type="button"
                                                onClick={() => openCreateModal('plus')}
                                                className="gap-1.5 rounded-xl bg-emerald-600 font-bold text-white hover:bg-emerald-700"
                                            >
                                                <Plus className="h-4 w-4" />
                                                Add First Plus (Joma)
                                            </Button>
                                            <Button type="button" variant="outline" onClick={() => openCreateModal('minus')} className="gap-1.5 rounded-xl font-bold">
                                                <Minus className="h-4 w-4" />
                                                Add First Minus (Out)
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
                                        const dayNet = group.dayPlus - group.dayMinus;
                                        return (
                                            <div key={group.dateKey}>
                                                {/* Calm Date Section Header */}
                                                <div className="border-border/70 bg-secondary/45 flex flex-wrap items-center justify-between gap-2 border-y px-5 py-2 text-xs first:border-t-0">
                                                    <span className="text-foreground/85 font-bold tracking-tight">{group.label}</span>
                                                    <div className="flex items-center gap-3 font-mono text-[11px] font-bold">
                                                        {group.dayPlus > 0 && (
                                                            <span className="text-emerald-600 dark:text-emerald-400">
                                                                +৳{group.dayPlus.toLocaleString()}
                                                            </span>
                                                        )}
                                                        {group.dayMinus > 0 && (
                                                            <span className="text-destructive">−৳{group.dayMinus.toLocaleString()}</span>
                                                        )}
                                                        <span className="text-muted-foreground">Day: {formatSignedTaka(dayNet)}</span>
                                                    </div>
                                                </div>

                                                {/* Crisp Whisper-Clean Entry Rows */}
                                                <div className="divide-border/60 divide-y">
                                                    {group.items.map((row) => {
                                                        const catColor = colorMeta(row.categoryColor);
                                                        return (
                                                            <div
                                                                key={row.id}
                                                                className="group hover:bg-secondary/35 flex flex-col gap-3 px-5 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                                            >
                                                                <div className="flex min-w-0 items-center gap-3.5">
                                                                    <span
                                                                        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                                                                            row.type === 'plus'
                                                                                ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                                                                                : 'bg-primary/10 text-primary'
                                                                        }`}
                                                                    >
                                                                        {row.type === 'plus' ? (
                                                                            <ArrowDownLeft className="h-4.5 w-4.5" />
                                                                        ) : (
                                                                            <ArrowUpRight className="h-4.5 w-4.5" />
                                                                        )}
                                                                    </span>

                                                                    <div className="min-w-0 space-y-1">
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

                                                                <div className="flex shrink-0 items-center justify-between gap-4 pl-13 sm:justify-end sm:pl-0">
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

                                                                    <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-70 sm:group-hover:opacity-100">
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

                        {/* VIEW 2: PARTY BAKI / JOMA ACCOUNTS */}
                        {activeView === 'parties' &&
                            (filteredParties.length === 0 ? (
                                <DataListEmpty>
                                    No party accounts yet. Add a <strong>Person / Party</strong> name on any entry to track Baki &amp; Joma per
                                    person.
                                </DataListEmpty>
                            ) : (
                                <div>
                                    <div className="border-border bg-secondary/35 flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5 text-xs">
                                        <span className="text-muted-foreground font-semibold">{filteredParties.length} Party Account(s)</span>
                                        <div className="flex items-center gap-4 font-mono font-bold">
                                            <span className="text-emerald-600 dark:text-emerald-400">
                                                Total Joma: +৳{partyNetTotals.totalJoma.toLocaleString()}
                                            </span>
                                            <span className="text-destructive">Total Baki: −৳{partyNetTotals.totalBaki.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div className="divide-border/60 divide-y">
                                        {filteredParties.map((party) => {
                                            const isJoma = party.netBalance > 0;
                                            const isBaki = party.netBalance < 0;
                                            return (
                                                <div
                                                    key={party.partyName}
                                                    className="hover:bg-secondary/35 flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3.5">
                                                        <span
                                                            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                                                isJoma
                                                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                                                                    : isBaki
                                                                      ? 'bg-primary/12 text-primary'
                                                                      : 'bg-secondary text-muted-foreground'
                                                            }`}
                                                        >
                                                            {getInitials(party.partyName)}
                                                        </span>
                                                        <div className="min-w-0 space-y-0.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="text-foreground text-sm font-extrabold">{party.partyName}</span>
                                                                {party.partyPhone && (
                                                                    <span className="text-muted-foreground font-mono text-xs">{party.partyPhone}</span>
                                                                )}
                                                                <Badge
                                                                    variant={isJoma ? 'soft' : isBaki ? 'destructive' : 'secondary'}
                                                                    className="rounded-full px-2 py-0 text-[10px] font-bold uppercase"
                                                                >
                                                                    {isJoma ? 'Joma (+)' : isBaki ? 'Baki (−)' : 'Settled'}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-muted-foreground text-xs">
                                                                In <span className="font-mono text-emerald-600 dark:text-emerald-400">+৳{party.totalPlus.toLocaleString()}</span> · Out{' '}
                                                                <span className="text-destructive font-mono">−৳{party.totalMinus.toLocaleString()}</span> ·{' '}
                                                                {party.entriesCount} {party.entriesCount === 1 ? 'entry' : 'entries'} · {party.lastDate}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 flex-wrap items-center gap-2 pl-13 sm:pl-0">
                                                        <span
                                                            className={`mr-1 font-mono text-base font-black tabular-nums ${
                                                                isJoma
                                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                                    : isBaki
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
                                                            Joma
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => openCreateModal('minus', party)}
                                                            className="border-primary/35 text-primary hover:bg-primary/10 h-8 gap-1 rounded-lg px-2.5 text-xs font-bold"
                                                        >
                                                            <Minus className="h-3 w-3" />
                                                            Minus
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
                                                                title="Send WhatsApp update"
                                                            >
                                                                <a
                                                                    href={toWhatsappUrl(
                                                                        party.partyPhone,
                                                                        `Assalamu Alaikum ${party.partyName}, Bismillah Automobile Hisab Update — Plus: ৳${party.totalPlus.toLocaleString()}, Minus: ৳${party.totalMinus.toLocaleString()}, Net Balance: ${formatSignedTaka(party.netBalance)}.`,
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
                                    const net = cat.plus - cat.minus;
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
                                                <span className="flex items-center gap-2 text-sm font-extrabold">
                                                    <span className={`h-2.5 w-2.5 rounded-full ${cm.dot}`} />
                                                    {cat.name}
                                                </span>
                                                <span className="text-muted-foreground font-mono text-xs font-semibold">{cat.count}</span>
                                            </div>
                                            <div className="flex items-baseline justify-between gap-2">
                                                <div className="space-x-2.5 font-mono text-xs font-semibold">
                                                    <span className="text-emerald-600 dark:text-emerald-400">+৳{cat.plus.toLocaleString()}</span>
                                                    <span className="text-destructive">−৳{cat.minus.toLocaleString()}</span>
                                                </div>
                                                <span
                                                    className={`font-mono text-sm font-black ${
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
                                    <span>Add / Manage Categories</span>
                                </button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </DashboardPage>

            {/* Focused, Ultra-Fast Add / Edit Entry Modal */}
            <Dialog open={entryModalOpen} onOpenChange={(open) => !savingEntry && setEntryModalOpen(open)}>
                <DialogContent
                    closeDisabled={savingEntry}
                    className="border-border bg-card max-h-[92dvh] w-[calc(100vw-1.5rem)] gap-0 overflow-hidden rounded-2xl p-0 shadow-xl sm:max-w-md sm:rounded-2xl"
                >
                    {/* Compact Theme Header */}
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
                                    {editingEntry ? 'Edit Hisab Entry' : entryType === 'plus' ? 'Add Plus (Joma / In)' : 'Add Minus (Out / Baki)'}
                                </DialogTitle>
                                <DialogDescription className="sr-only">
                                    Record a plus or minus entry in your Other Hisab cashbook.
                                </DialogDescription>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={submitEntry}>
                        <div className="max-h-[70dvh] space-y-3.5 overflow-y-auto px-4 py-4">
                            {/* Clean 2-Way Plus / Minus Switch */}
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
                                    Plus (+) Joma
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
                                    Minus (−) Out
                                </button>
                            </div>

                            {/* Hero Amount Field */}
                            <div className="space-y-1">
                                <Label htmlFor="modal-hisab-amount" className="text-xs font-semibold">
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
                                        id="modal-hisab-amount"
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

                            {/* Description */}
                            <div className="space-y-1">
                                <Label htmlFor="modal-hisab-title" className="text-xs font-semibold">
                                    Description
                                </Label>
                                <Input
                                    id="modal-hisab-title"
                                    required
                                    value={entryTitle}
                                    onChange={(e) => setEntryTitle(e.target.value)}
                                    placeholder={
                                        entryType === 'plus'
                                            ? 'e.g. Rahim baki joma, Cash deposit...'
                                            : 'e.g. Shop tea, Baki given, Owner draw...'
                                    }
                                    className="h-10 text-sm"
                                />
                            </div>

                            {/* Category + Date side by side */}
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

                            {/* 1-Tap Method Pills */}
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Method</Label>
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

                            {/* Clean Collapsible Party & Note Section */}
                            <div className="border-border/80 bg-secondary/30 rounded-xl border">
                                <button
                                    type="button"
                                    onClick={() => setShowExtraFields((prev) => !prev)}
                                    className="text-foreground/85 flex w-full items-center justify-between px-3 py-2 text-xs font-bold"
                                >
                                    <span className="inline-flex items-center gap-1.5">
                                        <User className="text-primary h-3.5 w-3.5" />
                                        Party (Baki / Joma) &amp; Note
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
                                                <Label htmlFor="modal-hisab-party" className="text-[11px] font-semibold">
                                                    Person / Party Name
                                                </Label>
                                                <Input
                                                    id="modal-hisab-party"
                                                    list="hisab-party-list"
                                                    value={entryPartyName}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setEntryPartyName(val);
                                                        const knownPhone = partyPhoneMap.get(val.trim().toLowerCase());
                                                        if (knownPhone && !entryPartyPhone) setEntryPartyPhone(knownPhone);
                                                    }}
                                                    placeholder="e.g. Rahim Bhai"
                                                    className="bg-card h-9 text-xs"
                                                />
                                                <datalist id="hisab-party-list">
                                                    {partySummaries.map((p) => (
                                                        <option key={p.partyName} value={p.partyName} />
                                                    ))}
                                                </datalist>
                                            </div>
                                            <div className="space-y-1">
                                                <Label htmlFor="modal-hisab-phone" className="text-[11px] font-semibold">
                                                    Phone (Optional)
                                                </Label>
                                                <Input
                                                    id="modal-hisab-phone"
                                                    value={entryPartyPhone}
                                                    onChange={(e) => setEntryPartyPhone(e.target.value)}
                                                    placeholder="01XXXXXXXXX"
                                                    className="bg-card h-9 font-mono text-xs"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="modal-hisab-note" className="text-[11px] font-semibold">
                                                Note (Optional)
                                            </Label>
                                            <Input
                                                id="modal-hisab-note"
                                                value={entryNotes}
                                                onChange={(e) => setEntryNotes(e.target.value)}
                                                placeholder="Slip no, reference, or extra detail..."
                                                className="bg-card h-9 text-xs"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Compact Modal Footer */}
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
                                            ? `Save Plus${modalPreviewAmount > 0 ? ` · +৳${modalPreviewAmount.toLocaleString()}` : ''}`
                                            : `Save Minus${modalPreviewAmount > 0 ? ` · −৳${modalPreviewAmount.toLocaleString()}` : ''}`}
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
                        <DialogTitle className="text-lg font-extrabold tracking-tight">Manage Hisab Categories</DialogTitle>
                        <DialogDescription className="text-xs">
                            Create, rename, or color-tag categories for your Baki, Joma, Personal, or Shop cashbook.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitNewCategory} className="border-border bg-secondary/35 space-y-2.5 rounded-xl border p-3">
                        <div className="flex gap-2">
                            <Input
                                value={newCatName}
                                onChange={(e) => setNewCatName(e.target.value)}
                                placeholder="New category name (e.g. Party Baki, Bank)..."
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
                                : 'Remove this category from your Other Hisab list?'}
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
                        <DialogTitle className="text-lg font-extrabold tracking-tight">Delete Hisab Entry</DialogTitle>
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
                                router.delete(`/admin/other-hisab/${deleteTarget.id}`, {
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
