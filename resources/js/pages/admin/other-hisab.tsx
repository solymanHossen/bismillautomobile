import { BRAND_LOGO_SRC } from '@/components/app-logo-icon';
import { DataList, DataListEmpty, DataListRow } from '@/components/dashboard/data-list';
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
    FileText,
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
import { useMemo, useRef, useState } from 'react';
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

const COLOR_OPTIONS: { value: CategoryColor; label: string; dot: string; badge: string }[] = [
    {
        value: 'emerald',
        label: 'Green',
        dot: 'bg-emerald-500',
        badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    },
    {
        value: 'rose',
        label: 'Red',
        dot: 'bg-rose-500',
        badge: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    },
    {
        value: 'amber',
        label: 'Amber',
        dot: 'bg-amber-500',
        badge: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    },
    {
        value: 'sky',
        label: 'Blue',
        dot: 'bg-sky-500',
        badge: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
    },
    {
        value: 'violet',
        label: 'Purple',
        dot: 'bg-violet-500',
        badge: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
    },
    {
        value: 'orange',
        label: 'Orange',
        dot: 'bg-orange-500',
        badge: 'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300',
    },
    {
        value: 'teal',
        label: 'Teal',
        dot: 'bg-teal-500',
        badge: 'border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300',
    },
    {
        value: 'slate',
        label: 'Neutral',
        dot: 'bg-slate-500',
        badge: 'border-border bg-secondary text-muted-foreground',
    },
];

function categoryBadgeClass(color?: string): string {
    return COLOR_OPTIONS.find((c) => c.value === color)?.badge ?? COLOR_OPTIONS[COLOR_OPTIONS.length - 1].badge;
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
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export default function AdminOtherHisab({ entries, categories, partySummaries, summary }: OtherHisabProps) {
    const amountInputRef = useRef<HTMLInputElement | null>(null);

    // Quick-entry form state
    const [type, setType] = useState<EntryType>('plus');
    const [amount, setAmount] = useState('');
    const [title, setTitle] = useState('');
    const [categoryId, setCategoryId] = useState<string>(categories[0] ? String(categories[0].id) : 'none');
    const [partyName, setPartyName] = useState('');
    const [partyPhone, setPartyPhone] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
    const [entryDate, setEntryDate] = useState<string>(todayIso);
    const [showNotes, setShowNotes] = useState(false);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // View & filter state
    const [activeView, setActiveView] = useState<ViewTab>('entries');
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | EntryType>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [partyFilter, setPartyFilter] = useState<string>('');
    const [dateRange, setDateRange] = useState<DateRangeFilter>('all');

    // Edit entry modal state
    const [editTarget, setEditTarget] = useState<LedgerEntryRecord | null>(null);
    const [editType, setEditType] = useState<EntryType>('plus');
    const [editAmount, setEditAmount] = useState('');
    const [editTitle, setEditTitle] = useState('');
    const [editCategoryId, setEditCategoryId] = useState<string>('none');
    const [editPartyName, setEditPartyName] = useState('');
    const [editPartyPhone, setEditPartyPhone] = useState('');
    const [editPaymentMethod, setEditPaymentMethod] = useState<PaymentMethod>('cash');
    const [editEntryDate, setEditEntryDate] = useState<string>(todayIso);
    const [editNotes, setEditNotes] = useState('');
    const [updating, setUpdating] = useState(false);

    // Delete entry confirmation
    const [deleteTarget, setDeleteTarget] = useState<LedgerEntryRecord | null>(null);

    // Category manager modal state
    const [catModalOpen, setCatModalOpen] = useState(false);
    const [newCatName, setNewCatName] = useState('');
    const [newCatColor, setNewCatColor] = useState<CategoryColor>('emerald');
    const [savingCat, setSavingCat] = useState(false);
    const [editingCatId, setEditingCatId] = useState<number | null>(null);
    const [editingCatName, setEditingCatName] = useState('');
    const [editingCatColor, setEditingCatColor] = useState<CategoryColor>('slate');
    const [deleteCatTarget, setDeleteCatTarget] = useState<LedgerCategoryRecord | null>(null);
    const [moveCatTargetId, setMoveCatTargetId] = useState<string>('none');

    // Map party names -> phone for instant autofill
    const partyPhoneMap = useMemo(() => {
        const map = new Map<string, string>();
        for (const p of partySummaries) {
            if (p.partyPhone) map.set(p.partyName.toLowerCase(), p.partyPhone);
        }
        return map;
    }, [partySummaries]);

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

    const filteredParties = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return partySummaries;
        return partySummaries.filter((p) => p.partyName.toLowerCase().includes(q) || p.partyPhone.toLowerCase().includes(q));
    }, [partySummaries, search]);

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

    const prefillForParty = (party: PartySummaryRecord, nextType: EntryType) => {
        setType(nextType);
        setPartyName(party.partyName);
        setPartyPhone(party.partyPhone);
        setTitle(nextType === 'plus' ? `${party.partyName} — Joma` : `${party.partyName} — Baki / Out`);
        const preferredCat = categories.find((c) =>
            nextType === 'plus' ? c.name.toLowerCase().includes('joma') : c.name.toLowerCase().includes('baki'),
        );
        if (preferredCat) {
            setCategoryId(String(preferredCat.id));
        }
        setAmount('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => amountInputRef.current?.focus(), 180);
    };

    const submitNewEntry = (e: React.FormEvent) => {
        e.preventDefault();
        const numericAmount = Math.floor(Number(amount) || 0);
        if (numericAmount < 1) {
            toast.error('Please enter a valid amount greater than ৳0.');
            return;
        }
        if (!title.trim()) {
            toast.error('Please enter a short description or title.');
            return;
        }

        setSubmitting(true);
        router.post(
            '/admin/other-hisab',
            {
                type,
                amount: numericAmount,
                title: title.trim(),
                category_id: categoryId !== 'none' ? Number(categoryId) : null,
                party_name: partyName.trim() || null,
                party_phone: partyPhone.trim() || null,
                payment_method: paymentMethod,
                entry_date: entryDate || todayIso(),
                notes: notes.trim() || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setAmount('');
                    setTitle('');
                    setPartyName('');
                    setPartyPhone('');
                    setNotes('');
                    setShowNotes(false);
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const openEditModal = (entry: LedgerEntryRecord) => {
        setEditTarget(entry);
        setEditType(entry.type);
        setEditAmount(String(entry.amount));
        setEditTitle(entry.title);
        setEditCategoryId(entry.categoryId ? String(entry.categoryId) : 'none');
        setEditPartyName(entry.partyName);
        setEditPartyPhone(entry.partyPhone);
        setEditPaymentMethod(entry.paymentMethod);
        setEditEntryDate(entry.entryDate || todayIso());
        setEditNotes(entry.notes);
    };

    const submitEditEntry = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editTarget) return;
        const numericAmount = Math.floor(Number(editAmount) || 0);
        if (numericAmount < 1) {
            toast.error('Please enter a valid amount greater than ৳0.');
            return;
        }
        setUpdating(true);
        router.put(
            `/admin/other-hisab/${editTarget.id}`,
            {
                type: editType,
                amount: numericAmount,
                title: editTitle.trim(),
                category_id: editCategoryId !== 'none' ? Number(editCategoryId) : null,
                party_name: editPartyName.trim() || null,
                party_phone: editPartyPhone.trim() || null,
                payment_method: editPaymentMethod,
                entry_date: editEntryDate || todayIso(),
                notes: editNotes.trim() || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => setEditTarget(null),
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    if (first) toast.error(String(first));
                },
                onFinish: () => setUpdating(false),
            },
        );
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
                    <td style="padding:7px 6px;border-bottom:1px solid #e5e7eb;color:#6b7280;font-family:monospace;">${idx + 1}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e5e7eb;white-space:nowrap;">${escapeHtml(row.entryDateFormatted)}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e5e7eb;">
                        <div style="font-weight:700;color:#111827;">${escapeHtml(row.title)}</div>
                        <div style="font-size:10px;color:#6b7280;">
                            ${escapeHtml(row.categoryName)}${row.partyName ? ` • ${escapeHtml(row.partyName)}` : ''} • ${escapeHtml(row.paymentMethod.toUpperCase())}${row.notes ? ` • ${escapeHtml(row.notes)}` : ''}
                        </div>
                    </td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;font-weight:700;color:#059669;">
                        ${row.type === 'plus' ? `+৳${row.amount.toLocaleString()}` : '—'}
                    </td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;font-weight:700;color:#dc2626;">
                        ${row.type === 'minus' ? `−৳${row.amount.toLocaleString()}` : '—'}
                    </td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace;font-weight:700;">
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

    const previewAmount = Math.floor(Number(amount) || 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Other Hisab" />

            <DashboardPage className="gap-4">
                {/* Clean Minimal Header + Compact Live Summary Strip */}
                <DashboardPageHeader className="items-start gap-3 sm:items-center">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span className="bg-primary/12 text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
                            <BookOpenText className="h-4.5 w-4.5" />
                        </span>
                        <DashboardPageTitle>Other Hisab</DashboardPageTitle>
                        <div className="flex items-center gap-1.5">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setCatModalOpen(true)}
                                className="h-8 gap-1.5 rounded-xl px-2.5 text-xs font-bold"
                            >
                                <FolderKanban className="text-primary h-3.5 w-3.5" />
                                Categories
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={handlePrintStatement}
                                className="h-8 gap-1.5 rounded-xl px-2.5 text-xs font-bold"
                            >
                                <Printer className="h-3.5 w-3.5" />
                                Print
                            </Button>
                        </div>
                    </div>

                    <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/70 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border bg-gradient-to-r px-4 py-2.5 text-xs shadow-2xs">
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-semibold">Plus (+)</span>
                            <span className="font-mono text-sm font-extrabold text-emerald-600 tabular-nums dark:text-emerald-400">
                                +৳{summary.totalPlus.toLocaleString()}
                            </span>
                        </div>
                        <span className="bg-border hidden h-3.5 w-px sm:inline-block" aria-hidden="true" />
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-muted-foreground font-semibold">Minus (−)</span>
                            <span className="text-destructive font-mono text-sm font-extrabold tabular-nums">
                                −৳{summary.totalMinus.toLocaleString()}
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
                </DashboardPageHeader>

                {/* Main 2-Column Workspace */}
                <section aria-label="Other Hisab cashbook workspace" className="@container/hisab min-w-0">
                    <div className="grid min-w-0 items-start gap-4 @5xl/hisab:grid-cols-12">
                        {/* Left: Fast Plus / Minus Entry Card */}
                        <Card variant="panel" className="border-border overflow-hidden @5xl/hisab:col-span-4">
                            <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 flex items-center justify-between gap-2 border-b bg-gradient-to-r px-4 py-3.5">
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`flex size-7.5 items-center justify-center rounded-lg text-white shadow-xs ${
                                            type === 'plus' ? 'bg-emerald-600' : 'bg-primary'
                                        }`}
                                    >
                                        {type === 'plus' ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                                    </span>
                                    <h2 className="text-foreground text-sm font-extrabold tracking-tight">Quick Hisab Entry</h2>
                                </div>
                                <Badge
                                    variant="outline"
                                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                        type === 'plus'
                                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                            : 'border-primary/30 bg-primary/10 text-primary'
                                    }`}
                                >
                                    {type === 'plus' ? 'Joma / In' : 'Out / Baki'}
                                </Badge>
                            </div>

                            <CardContent className="p-4">
                                <form onSubmit={submitNewEntry} className="space-y-3">
                                    {/* Tactile Plus (+) vs Minus (-) Toggle */}
                                    <div className="bg-secondary/85 border-border/70 grid grid-cols-2 gap-1.5 rounded-xl border p-1">
                                        <button
                                            type="button"
                                            onClick={() => setType('plus')}
                                            className={`flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-all ${
                                                type === 'plus'
                                                    ? 'bg-emerald-600 text-white shadow-xs'
                                                    : 'text-foreground/75 hover:bg-card hover:text-emerald-700'
                                            }`}
                                        >
                                            <ArrowDownLeft className="h-4 w-4" />
                                            <span>Plus (+) Joma</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setType('minus')}
                                            className={`flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-all ${
                                                type === 'minus'
                                                    ? 'bg-primary text-primary-foreground shadow-xs'
                                                    : 'text-foreground/75 hover:bg-card hover:text-primary'
                                            }`}
                                        >
                                            <ArrowUpRight className="h-4 w-4" />
                                            <span>Minus (−) Out</span>
                                        </button>
                                    </div>

                                    {/* Amount */}
                                    <div className="space-y-1">
                                        <Label htmlFor="hisab-amount" className="text-xs font-semibold">
                                            Amount (৳)
                                        </Label>
                                        <div className="relative">
                                            <span
                                                className={`pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-base font-extrabold ${
                                                    type === 'plus' ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'
                                                }`}
                                            >
                                                {type === 'plus' ? '+৳' : '−৳'}
                                            </span>
                                            <Input
                                                ref={amountInputRef}
                                                id="hisab-amount"
                                                type="number"
                                                inputMode="numeric"
                                                min={1}
                                                required
                                                value={amount}
                                                placeholder="0"
                                                onChange={(e) => setAmount(e.target.value.replace(/^0+(?=\d)/, ''))}
                                                className="h-11 pl-10 font-mono text-base font-extrabold tabular-nums"
                                            />
                                        </div>
                                    </div>

                                    {/* Title / Description */}
                                    <div className="space-y-1">
                                        <Label htmlFor="hisab-title" className="text-xs font-semibold">
                                            Description / Details
                                        </Label>
                                        <Input
                                            id="hisab-title"
                                            required
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            placeholder={
                                                type === 'plus'
                                                    ? 'e.g. Rahim baki joma, Cash deposit...'
                                                    : 'e.g. Tea & nasta, Baki given, Advance...'
                                            }
                                            className="h-10 text-sm"
                                        />
                                    </div>

                                    {/* Category + Quick Manage Button */}
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <Label className="text-xs font-semibold">Category</Label>
                                            <button
                                                type="button"
                                                onClick={() => setCatModalOpen(true)}
                                                className="text-primary text-[11px] font-bold hover:underline"
                                            >
                                                + Manage
                                            </button>
                                        </div>
                                        <Select value={categoryId} onValueChange={setCategoryId}>
                                            <SelectTrigger className="h-10 rounded-xl text-sm">
                                                <SelectValue placeholder="Choose category" />
                                            </SelectTrigger>
                                            <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                                <SelectItem value="none">Uncategorized</SelectItem>
                                                {categories.map((cat) => (
                                                    <SelectItem key={cat.id} value={String(cat.id)}>
                                                        {cat.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Optional Party / Person (Baki-Joma) */}
                                    <div className="grid gap-2.5 sm:grid-cols-2">
                                        <div className="space-y-1">
                                            <Label htmlFor="hisab-party" className="text-xs font-semibold">
                                                Person / Party (Optional)
                                            </Label>
                                            <Input
                                                id="hisab-party"
                                                list="hisab-party-suggestions"
                                                value={partyName}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setPartyName(val);
                                                    const knownPhone = partyPhoneMap.get(val.trim().toLowerCase());
                                                    if (knownPhone && !partyPhone) {
                                                        setPartyPhone(knownPhone);
                                                    }
                                                }}
                                                placeholder="e.g. Rahim Bhai"
                                                className="h-9.5 text-sm"
                                            />
                                            <datalist id="hisab-party-suggestions">
                                                {partySummaries.map((p) => (
                                                    <option key={p.partyName} value={p.partyName} />
                                                ))}
                                            </datalist>
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="hisab-phone" className="text-xs font-semibold">
                                                Phone (Optional)
                                            </Label>
                                            <Input
                                                id="hisab-phone"
                                                value={partyPhone}
                                                onChange={(e) => setPartyPhone(e.target.value)}
                                                placeholder="01XXXXXXXXX"
                                                className="h-9.5 font-mono text-sm"
                                            />
                                        </div>
                                    </div>

                                    {/* 1-Tap Payment Method */}
                                    <div className="space-y-1">
                                        <Label className="text-xs font-semibold">Method</Label>
                                        <div className="bg-secondary/85 border-border/70 grid grid-cols-5 gap-1 rounded-xl border p-1">
                                            {PAYMENT_OPTIONS.map((opt) => (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    onClick={() => setPaymentMethod(opt.value)}
                                                    className={`h-8 rounded-lg text-xs font-bold transition-all ${
                                                        paymentMethod === opt.value
                                                            ? 'bg-primary text-primary-foreground shadow-xs'
                                                            : 'text-foreground/75 hover:bg-card hover:text-foreground'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Date + Collapsible Note */}
                                    <div className="flex items-end gap-2">
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <Label className="text-xs font-semibold">Date</Label>
                                            <DatePicker value={entryDate} onChange={setEntryDate} />
                                        </div>
                                        {!showNotes && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => setShowNotes(true)}
                                                className="h-10 shrink-0 gap-1 rounded-xl px-3 text-xs font-semibold"
                                            >
                                                <FileText className="h-3.5 w-3.5" />
                                                Note
                                            </Button>
                                        )}
                                    </div>

                                    {showNotes && (
                                        <Input
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            placeholder="Optional remark, slip no, or reference..."
                                            className="h-9 text-xs"
                                        />
                                    )}

                                    <Button
                                        type="submit"
                                        disabled={submitting}
                                        className={`h-11 w-full gap-2 rounded-xl text-sm font-extrabold ${
                                            type === 'plus' ? 'bg-emerald-600 text-white hover:bg-emerald-700' : ''
                                        }`}
                                    >
                                        {submitting ? (
                                            <Spinner className="motion-reduce:animate-none" />
                                        ) : type === 'plus' ? (
                                            <Plus className="h-4 w-4" />
                                        ) : (
                                            <Minus className="h-4 w-4" />
                                        )}
                                        <span>
                                            {submitting
                                                ? 'Saving...'
                                                : type === 'plus'
                                                  ? `Save Plus (Joma)${previewAmount > 0 ? ` · +৳${previewAmount.toLocaleString()}` : ''}`
                                                  : `Save Minus (Out)${previewAmount > 0 ? ` · −৳${previewAmount.toLocaleString()}` : ''}`}
                                        </span>
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Right: Live Khata Ledger, Party Hisab & Category Summary */}
                        <Card variant="panel" className="border-border overflow-hidden @5xl/hisab:col-span-8">
                            {/* Theme-Tinted Header Band */}
                            <div className="border-primary/15 from-primary/[0.08] via-primary/[0.04] to-secondary/75 dark:from-primary/[0.15] dark:via-primary/[0.07] dark:to-secondary/50 space-y-3 border-b bg-gradient-to-r px-4 py-3.5 sm:px-5">
                                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                                    {/* 3 Clean View Tabs */}
                                    <div className="bg-card/85 border-border/80 inline-flex flex-wrap gap-1 rounded-xl border p-1 shadow-2xs">
                                        {[
                                            { id: 'entries' as const, label: 'All Entries', count: entries.length, icon: BookOpenText },
                                            { id: 'parties' as const, label: 'Party Hisab', count: partySummaries.length, icon: Users },
                                            { id: 'categories' as const, label: 'By Category', count: categories.length, icon: Tag },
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

                                    {/* Search Input */}
                                    <div className="relative w-full sm:w-64">
                                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
                                        <Input
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder={
                                                activeView === 'parties'
                                                    ? 'Search party name or phone...'
                                                    : 'Search title, party, category...'
                                            }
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
                                </div>

                                {/* Compact Filter Bar (Entries View) */}
                                {activeView === 'entries' && (
                                    <div className="space-y-2">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            {/* Type Pills */}
                                            <div className="bg-card/85 border-border/80 inline-flex rounded-xl border p-0.5 text-xs">
                                                {(
                                                    [
                                                        { id: 'all', label: 'All' },
                                                        { id: 'plus', label: '+ Plus' },
                                                        { id: 'minus', label: '− Minus' },
                                                    ] as const
                                                ).map((pill) => (
                                                    <button
                                                        key={pill.id}
                                                        type="button"
                                                        onClick={() => setTypeFilter(pill.id)}
                                                        className={`rounded-lg px-2.5 py-1 font-bold transition-all ${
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

                                            {/* Period Pills */}
                                            <div className="bg-card/85 border-border/80 inline-flex flex-wrap rounded-xl border p-0.5 text-xs">
                                                {(
                                                    [
                                                        { id: 'all', label: 'All Time' },
                                                        { id: 'today', label: 'Today' },
                                                        { id: 'month', label: 'This Month' },
                                                        { id: '30days', label: '30 Days' },
                                                    ] as const
                                                ).map((p) => (
                                                    <button
                                                        key={p.id}
                                                        type="button"
                                                        onClick={() => setDateRange(p.id)}
                                                        className={`rounded-lg px-2.5 py-1 font-bold transition-all ${
                                                            dateRange === p.id
                                                                ? 'bg-primary text-primary-foreground'
                                                                : 'text-foreground/75 hover:text-foreground'
                                                        }`}
                                                    >
                                                        {p.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Category Filter Chips + Active Party Chip */}
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => setCategoryFilter('all')}
                                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                                    categoryFilter === 'all'
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'border-border bg-card text-foreground/75 hover:border-primary/40'
                                                }`}
                                            >
                                                All Categories
                                            </button>
                                            {categories.map((cat) => (
                                                <button
                                                    key={cat.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setCategoryFilter((prev) => (prev === String(cat.id) ? 'all' : String(cat.id)))
                                                    }
                                                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                                        categoryFilter === String(cat.id)
                                                            ? 'border-primary bg-primary text-primary-foreground'
                                                            : 'border-border bg-card text-foreground/75 hover:border-primary/40'
                                                    }`}
                                                >
                                                    {cat.name}
                                                    {cat.entriesCount > 0 ? ` (${cat.entriesCount})` : ''}
                                                </button>
                                            ))}
                                            {partyFilter && (
                                                <span className="bg-primary/12 text-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold">
                                                    <User className="h-3 w-3" />
                                                    Party: {partyFilter}
                                                    <button
                                                        type="button"
                                                        onClick={() => setPartyFilter('')}
                                                        aria-label="Clear party filter"
                                                        className="hover:text-destructive ml-0.5"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </span>
                                            )}
                                            {hasActiveFilters && (
                                                <button
                                                    type="button"
                                                    onClick={clearFilters}
                                                    className="text-muted-foreground hover:text-destructive ml-auto text-[11px] font-bold underline-offset-2 hover:underline"
                                                >
                                                    Reset filters
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Filtered Subtotal Strip when filtering entries */}
                            {activeView === 'entries' && hasActiveFilters && (
                                <div className="border-border bg-secondary/45 flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2 text-xs">
                                    <span className="text-muted-foreground font-semibold">
                                        Filtered ({filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'})
                                    </span>
                                    <div className="flex flex-wrap items-center gap-3 font-mono font-bold">
                                        <span className="text-emerald-600 dark:text-emerald-400">+৳{filteredTotals.plus.toLocaleString()}</span>
                                        <span className="text-destructive">−৳{filteredTotals.minus.toLocaleString()}</span>
                                        <span
                                            className={
                                                filteredTotals.net >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                                            }
                                        >
                                            Net {formatSignedTaka(filteredTotals.net)}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <CardContent className="p-0">
                                {/* VIEW 1: ALL CHRONOLOGICAL ENTRIES */}
                                {activeView === 'entries' &&
                                    (filteredEntries.length === 0 ? (
                                        <DataListEmpty>
                                            {hasActiveFilters
                                                ? 'No entries match your active filters.'
                                                : 'Your Other Hisab khata is empty. Add your first Plus (+) or Minus (−) entry on the left.'}
                                        </DataListEmpty>
                                    ) : (
                                        <DataList className="max-h-[640px] overflow-y-auto">
                                            {filteredEntries.map((row) => (
                                                <DataListRow
                                                    key={row.id}
                                                    className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                                                >
                                                    <div className="flex min-w-0 items-start gap-3">
                                                        <span
                                                            className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${
                                                                row.type === 'plus'
                                                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                                                                    : 'bg-primary/12 text-primary'
                                                            }`}
                                                        >
                                                            {row.type === 'plus' ? (
                                                                <ArrowDownLeft className="h-4 w-4" />
                                                            ) : (
                                                                <ArrowUpRight className="h-4 w-4" />
                                                            )}
                                                        </span>
                                                        <div className="min-w-0 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <span className="text-foreground text-sm font-bold">{row.title}</span>
                                                                <Badge
                                                                    variant="outline"
                                                                    className={`rounded-md px-1.5 py-0 text-[11px] font-semibold ${categoryBadgeClass(row.categoryColor)}`}
                                                                >
                                                                    {row.categoryName}
                                                                </Badge>
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="rounded-md px-1.5 py-0 text-[10px] font-semibold uppercase"
                                                                >
                                                                    {row.paymentMethod}
                                                                </Badge>
                                                            </div>
                                                            <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                                                <span>{row.entryDateFormatted}</span>
                                                                {row.partyName && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setPartyFilter(row.partyName)}
                                                                            className="text-primary inline-flex items-center gap-1 font-semibold hover:underline"
                                                                            title={`Filter entries for ${row.partyName}`}
                                                                        >
                                                                            <User className="h-3 w-3" />
                                                                            {row.partyName}
                                                                        </button>
                                                                    </>
                                                                )}
                                                                {row.partyPhone && <span className="font-mono">{row.partyPhone}</span>}
                                                                {row.notes && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span className="truncate">{row.notes}</span>
                                                                    </>
                                                                )}
                                                                <span>•</span>
                                                                <span>By {row.actorName}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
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
                                                            <p className="text-muted-foreground font-mono text-[11px] font-semibold tabular-nums">
                                                                Bal: {formatSignedTaka(row.runningBalance)}
                                                            </p>
                                                        </div>

                                                        <div className="flex items-center gap-1">
                                                            <Button
                                                                type="button"
                                                                size="icon"
                                                                variant="outline"
                                                                className="h-8 w-8 rounded-lg"
                                                                aria-label={`Edit ${row.title}`}
                                                                onClick={() => openEditModal(row)}
                                                            >
                                                                <Pencil className="h-3.5 w-3.5" />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                size="icon"
                                                                variant="destructive"
                                                                className="h-8 w-8 rounded-lg"
                                                                aria-label={`Delete ${row.title}`}
                                                                onClick={() => setDeleteTarget(row)}
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </DataListRow>
                                            ))}
                                        </DataList>
                                    ))}

                                {/* VIEW 2: PARTY HISAB (BAKI / JOMA TRACKER) */}
                                {activeView === 'parties' &&
                                    (filteredParties.length === 0 ? (
                                        <DataListEmpty>
                                            No party accounts yet. Enter a <strong>Person / Party</strong> name when recording an entry to track
                                            individual Baki / Joma automatically.
                                        </DataListEmpty>
                                    ) : (
                                        <DataList className="max-h-[640px] overflow-y-auto">
                                            {filteredParties.map((party) => {
                                                const isJoma = party.netBalance > 0;
                                                const isBaki = party.netBalance < 0;
                                                return (
                                                    <DataListRow
                                                        key={party.partyName}
                                                        className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                                                    >
                                                        <div className="min-w-0 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="text-foreground text-sm font-extrabold">{party.partyName}</span>
                                                                {party.partyPhone && (
                                                                    <span className="text-muted-foreground font-mono text-xs">{party.partyPhone}</span>
                                                                )}
                                                                <Badge
                                                                    variant={isJoma ? 'soft' : isBaki ? 'destructive' : 'secondary'}
                                                                    className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
                                                                >
                                                                    {isJoma ? 'Joma (+)' : isBaki ? 'Baki (−)' : 'Settled'}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-muted-foreground text-xs">
                                                                Plus:{' '}
                                                                <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                                                                    +৳{party.totalPlus.toLocaleString()}
                                                                </strong>{' '}
                                                                · Minus:{' '}
                                                                <strong className="text-destructive font-mono">
                                                                    −৳{party.totalMinus.toLocaleString()}
                                                                </strong>{' '}
                                                                · {party.entriesCount} {party.entriesCount === 1 ? 'entry' : 'entries'} · Last:{' '}
                                                                {party.lastDate}
                                                            </p>
                                                        </div>

                                                        <div className="flex shrink-0 flex-wrap items-center gap-2">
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
                                                                onClick={() => prefillForParty(party, 'plus')}
                                                                className="h-8 gap-1 rounded-lg border-emerald-500/35 px-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                                                            >
                                                                <Plus className="h-3 w-3" />
                                                                Joma
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => prefillForParty(party, 'minus')}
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
                                                                    title="Send WhatsApp hisab update"
                                                                >
                                                                    <a
                                                                        href={toWhatsappUrl(
                                                                            party.partyPhone,
                                                                            `Assalamu Alaikum ${party.partyName}, Bismillah Automobile Hisab Update — Total Plus: ৳${party.totalPlus.toLocaleString()}, Total Minus: ৳${party.totalMinus.toLocaleString()}, Net Balance: ${formatSignedTaka(party.netBalance)}.`,
                                                                        )}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                    >
                                                                        <MessageCircle className="h-3.5 w-3.5" />
                                                                    </a>
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </DataListRow>
                                                );
                                            })}
                                        </DataList>
                                    ))}

                                {/* VIEW 3: BY CATEGORY BREAKDOWN */}
                                {activeView === 'categories' && (
                                    <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
                                        {categoryBreakdowns.map((cat) => {
                                            const net = cat.plus - cat.minus;
                                            return (
                                                <button
                                                    key={cat.key}
                                                    type="button"
                                                    onClick={() => {
                                                        setCategoryFilter(cat.key);
                                                        setActiveView('entries');
                                                    }}
                                                    className="border-border bg-background hover:border-primary/45 flex flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <Badge
                                                            variant="outline"
                                                            className={`rounded-lg px-2 py-0.5 text-xs font-bold ${categoryBadgeClass(cat.color)}`}
                                                        >
                                                            {cat.name}
                                                        </Badge>
                                                        <span className="text-muted-foreground font-mono text-xs font-semibold">
                                                            {cat.count} {cat.count === 1 ? 'entry' : 'entries'}
                                                        </span>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                                                        <div>
                                                            <p className="text-muted-foreground text-[10px] font-semibold uppercase">Plus (+)</p>
                                                            <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                                                +৳{cat.plus.toLocaleString()}
                                                            </p>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted-foreground text-[10px] font-semibold uppercase">Minus (−)</p>
                                                            <p className="text-destructive font-mono font-bold">
                                                                −৳{cat.minus.toLocaleString()}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-muted-foreground text-[10px] font-semibold uppercase">Net</p>
                                                            <p
                                                                className={`font-mono font-extrabold ${
                                                                    net >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                                                                }`}
                                                            >
                                                                {formatSignedTaka(net)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </DashboardPage>

            {/* Edit Entry Modal */}
            <Dialog open={Boolean(editTarget)} onOpenChange={(open) => !open && !updating && setEditTarget(null)}>
                <DialogContent variant="panel" className="sm:max-w-lg">
                    <DialogHeader className="gap-1 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-lg font-extrabold tracking-tight">Edit Hisab Entry</DialogTitle>
                        <DialogDescription className="text-xs">Update amount, Plus/Minus type, category, or party details.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitEditEntry} className="space-y-3">
                        <div className="bg-secondary/85 border-border/70 grid grid-cols-2 gap-1.5 rounded-xl border p-1">
                            <button
                                type="button"
                                onClick={() => setEditType('plus')}
                                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-all ${
                                    editType === 'plus' ? 'bg-emerald-600 text-white shadow-xs' : 'text-foreground/75'
                                }`}
                            >
                                <ArrowDownLeft className="h-3.5 w-3.5" />
                                Plus (+) Joma
                            </button>
                            <button
                                type="button"
                                onClick={() => setEditType('minus')}
                                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-all ${
                                    editType === 'minus' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-foreground/75'
                                }`}
                            >
                                <ArrowUpRight className="h-3.5 w-3.5" />
                                Minus (−) Out
                            </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Amount (৳)</Label>
                                <Input
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    required
                                    value={editAmount}
                                    onChange={(e) => setEditAmount(e.target.value.replace(/^0+(?=\d)/, ''))}
                                    className="h-10 font-mono text-sm font-bold"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Category</Label>
                                <Select value={editCategoryId} onValueChange={setEditCategoryId}>
                                    <SelectTrigger className="h-10 rounded-xl text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-border max-w-[calc(100vw-2rem)] rounded-2xl shadow-lg">
                                        <SelectItem value="none">Uncategorized</SelectItem>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat.id} value={String(cat.id)}>
                                                {cat.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Description / Title</Label>
                            <Input required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="h-10 text-sm" />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Person / Party</Label>
                                <Input value={editPartyName} onChange={(e) => setEditPartyName(e.target.value)} className="h-9.5 text-sm" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Phone</Label>
                                <Input value={editPartyPhone} onChange={(e) => setEditPartyPhone(e.target.value)} className="h-9.5 font-mono text-sm" />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Method</Label>
                                <Select value={editPaymentMethod} onValueChange={(v) => setEditPaymentMethod(v as PaymentMethod)}>
                                    <SelectTrigger className="h-10 rounded-xl text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-border rounded-2xl shadow-lg">
                                        {PAYMENT_OPTIONS.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs font-semibold">Date</Label>
                                <DatePicker value={editEntryDate} onChange={setEditEntryDate} />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-xs font-semibold">Notes</Label>
                            <Input value={editNotes} onChange={(e) => setEditNotes(e.target.value)} className="h-9.5 text-sm" />
                        </div>

                        <DialogFooter className="gap-2 pt-1">
                            <Button type="button" variant="outline" disabled={updating} onClick={() => setEditTarget(null)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={updating}>
                                {updating ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Manage Categories Modal */}
            <Dialog open={catModalOpen} onOpenChange={setCatModalOpen}>
                <DialogContent variant="panel" className="sm:max-w-lg">
                    <DialogHeader className="gap-1 space-y-0 pr-7 text-left">
                        <DialogTitle className="text-lg font-extrabold tracking-tight">Manage Hisab Categories</DialogTitle>
                        <DialogDescription className="text-xs">
                            Create custom categories for your Baki, Joma, Personal, or Shop cashbook entries.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Add New Category Form */}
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

                    {/* Existing Categories List */}
                    <div className="divide-border max-h-72 divide-y overflow-y-auto rounded-xl border">
                        {categories.map((cat) => {
                            const isEditing = editingCatId === cat.id;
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
                                                <Badge
                                                    variant="outline"
                                                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${categoryBadgeClass(cat.color)}`}
                                                >
                                                    {cat.name}
                                                </Badge>
                                                <span className="text-muted-foreground font-mono text-[11px]">
                                                    {cat.entriesCount} {cat.entriesCount === 1 ? 'entry' : 'entries'}
                                                </span>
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
                                ? `${deleteCatTarget.entriesCount} existing entry(ies) use this category. Choose where to move them (your entries are never deleted).`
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
