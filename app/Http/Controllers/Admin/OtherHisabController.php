<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LedgerCategory;
use App\Models\LedgerEntry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OtherHisabController extends Controller
{
    public function index(): Response
    {
        $categories = LedgerCategory::query()
            ->withCount('entries')
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values();

        // Compute exact chronological running balance from oldest -> newest, then present newest first.
        $chronological = LedgerEntry::query()
            ->with('category')
            ->orderBy('entry_date', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        $running = 0;
        $todayStr = today()->toDateString();
        $monthStartStr = now()->startOfMonth()->toDateString();
        $monthEndStr = now()->endOfMonth()->toDateString();

        $totalPlus = 0;
        $plusCount = 0;
        $totalMinus = 0;
        $minusCount = 0;
        $todayPlus = 0;
        $todayMinus = 0;
        $monthPlus = 0;
        $monthMinus = 0;

        /** @var array<string, array{partyName: string, partyPhone: string, totalPlus: int, totalMinus: int, netBalance: int, entriesCount: int, lastDate: string}> $partyMap */
        $partyMap = [];
        $entriesWithBalance = [];

        foreach ($chronological as $entry) {
            $amt = (int) $entry->amount;
            $isPlus = $entry->type === 'plus';
            $running += $isPlus ? $amt : -$amt;

            $dateStr = $entry->entry_date?->format('Y-m-d') ?? '';

            if ($isPlus) {
                $totalPlus += $amt;
                $plusCount++;
                if ($dateStr === $todayStr) {
                    $todayPlus += $amt;
                }
                if ($dateStr >= $monthStartStr && $dateStr <= $monthEndStr) {
                    $monthPlus += $amt;
                }
            } else {
                $totalMinus += $amt;
                $minusCount++;
                if ($dateStr === $todayStr) {
                    $todayMinus += $amt;
                }
                if ($dateStr >= $monthStartStr && $dateStr <= $monthEndStr) {
                    $monthMinus += $amt;
                }
            }

            $party = trim((string) ($entry->party_name ?? ''));
            if ($party !== '') {
                $key = mb_strtolower($party);
                if (! isset($partyMap[$key])) {
                    $partyMap[$key] = [
                        'partyName' => $party,
                        'partyPhone' => trim((string) ($entry->party_phone ?? '')),
                        'totalPlus' => 0,
                        'totalMinus' => 0,
                        'netBalance' => 0,
                        'entriesCount' => 0,
                        'lastDate' => $entry->entry_date?->format('d M Y') ?? '',
                    ];
                }
                if ($partyMap[$key]['partyPhone'] === '' && filled($entry->party_phone)) {
                    $partyMap[$key]['partyPhone'] = trim((string) $entry->party_phone);
                }
                if ($isPlus) {
                    $partyMap[$key]['totalPlus'] += $amt;
                    $partyMap[$key]['netBalance'] += $amt;
                } else {
                    $partyMap[$key]['totalMinus'] += $amt;
                    $partyMap[$key]['netBalance'] -= $amt;
                }
                $partyMap[$key]['entriesCount']++;
                $partyMap[$key]['lastDate'] = $entry->entry_date?->format('d M Y') ?? $partyMap[$key]['lastDate'];
            }

            $row = $entry->toFrontendArray();
            $row['runningBalance'] = $running;
            $entriesWithBalance[] = $row;
        }

        $entries = array_reverse($entriesWithBalance);

        $partySummaries = array_values($partyMap);
        usort($partySummaries, function (array $a, array $b): int {
            $openA = $a['netBalance'] !== 0 ? 1 : 0;
            $openB = $b['netBalance'] !== 0 ? 1 : 0;
            if ($openA !== $openB) {
                return $openB <=> $openA;
            }

            return abs($b['netBalance']) <=> abs($a['netBalance']);
        });

        return Inertia::render('admin/other-hisab', [
            'entries' => $entries,
            'categories' => $categories,
            'partySummaries' => $partySummaries,
            'summary' => [
                'totalPlus' => $totalPlus,
                'plusCount' => $plusCount,
                'totalMinus' => $totalMinus,
                'minusCount' => $minusCount,
                'netBalance' => $totalPlus - $totalMinus,
                'todayPlus' => $todayPlus,
                'todayMinus' => $todayMinus,
                'todayNet' => $todayPlus - $todayMinus,
                'monthPlus' => $monthPlus,
                'monthMinus' => $monthMinus,
                'monthNet' => $monthPlus - $monthMinus,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['plus', 'minus'])],
            'amount' => ['required', 'integer', 'min:1'],
            'title' => ['required', 'string', 'max:180'],
            'category_id' => ['nullable', 'exists:ledger_categories,id'],
            'party_name' => ['nullable', 'string', 'max:120'],
            'party_phone' => ['nullable', 'string', 'max:30'],
            'payment_method' => ['required', Rule::in(['cash', 'bkash', 'nagad', 'bank', 'due'])],
            'entry_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $entry = LedgerEntry::create([
            'type' => $validated['type'],
            'amount' => (int) $validated['amount'],
            'title' => trim($validated['title']),
            'category_id' => $validated['category_id'] ?? null,
            'party_name' => trim((string) ($validated['party_name'] ?? '')) ?: null,
            'party_phone' => trim((string) ($validated['party_phone'] ?? '')) ?: null,
            'payment_method' => $validated['payment_method'],
            'entry_date' => $validated['entry_date'],
            'notes' => trim((string) ($validated['notes'] ?? '')) ?: null,
            'actor_name' => $request->user()?->name ?? 'Admin',
        ]);

        $sign = $entry->type === 'plus' ? '+' : '−';
        $label = $entry->type === 'plus' ? 'Plus (Joma)' : 'Minus (Out)';

        return back()->with('success', "{$label} {$sign}৳".number_format($entry->amount)." recorded ({$entry->title}).");
    }

    public function update(Request $request, LedgerEntry $ledgerEntry): RedirectResponse
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['plus', 'minus'])],
            'amount' => ['required', 'integer', 'min:1'],
            'title' => ['required', 'string', 'max:180'],
            'category_id' => ['nullable', 'exists:ledger_categories,id'],
            'party_name' => ['nullable', 'string', 'max:120'],
            'party_phone' => ['nullable', 'string', 'max:30'],
            'payment_method' => ['required', Rule::in(['cash', 'bkash', 'nagad', 'bank', 'due'])],
            'entry_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $ledgerEntry->update([
            'type' => $validated['type'],
            'amount' => (int) $validated['amount'],
            'title' => trim($validated['title']),
            'category_id' => $validated['category_id'] ?? null,
            'party_name' => trim((string) ($validated['party_name'] ?? '')) ?: null,
            'party_phone' => trim((string) ($validated['party_phone'] ?? '')) ?: null,
            'payment_method' => $validated['payment_method'],
            'entry_date' => $validated['entry_date'],
            'notes' => trim((string) ($validated['notes'] ?? '')) ?: null,
        ]);

        return back()->with('success', "Entry \"{$ledgerEntry->title}\" updated.");
    }

    public function destroy(LedgerEntry $ledgerEntry): RedirectResponse
    {
        $title = $ledgerEntry->title;
        $ledgerEntry->delete();

        return back()->with('success', "Entry \"{$title}\" deleted.");
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:80', Rule::unique('ledger_categories', 'name')],
            'color' => ['nullable', Rule::in(LedgerCategory::ALLOWED_COLORS)],
        ]);

        $name = trim($validated['name']);
        $maxOrder = (int) LedgerCategory::query()->max('sort_order');

        LedgerCategory::create([
            'name' => $name,
            'slug' => LedgerCategory::makeUniqueSlug($name),
            'color' => $validated['color'] ?? 'slate',
            'sort_order' => $maxOrder + 1,
        ]);

        return back()->with('success', "Category \"{$name}\" added.");
    }

    public function updateCategory(Request $request, LedgerCategory $ledgerCategory): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:80', Rule::unique('ledger_categories', 'name')->ignore($ledgerCategory->id)],
            'color' => ['required', Rule::in(LedgerCategory::ALLOWED_COLORS)],
        ]);

        $name = trim($validated['name']);

        $ledgerCategory->update([
            'name' => $name,
            'slug' => LedgerCategory::makeUniqueSlug($name, $ledgerCategory->id),
            'color' => $validated['color'],
        ]);

        return back()->with('success', "Category \"{$name}\" updated.");
    }

    public function destroyCategory(Request $request, LedgerCategory $ledgerCategory): RedirectResponse
    {
        $validated = $request->validate([
            'move_to_category_id' => ['nullable', 'integer', 'exists:ledger_categories,id'],
        ]);

        $moveToId = isset($validated['move_to_category_id']) ? (int) $validated['move_to_category_id'] : null;
        if ($moveToId === $ledgerCategory->id) {
            $moveToId = null;
        }

        $name = $ledgerCategory->name;

        DB::transaction(function () use ($ledgerCategory, $moveToId): void {
            LedgerEntry::query()
                ->where('category_id', $ledgerCategory->id)
                ->update(['category_id' => $moveToId]);

            $ledgerCategory->delete();
        });

        return back()->with('success', "Category \"{$name}\" removed.");
    }
}
