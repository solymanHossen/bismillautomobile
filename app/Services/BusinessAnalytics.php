<?php

namespace App\Services;

use App\Models\Expense;
use App\Models\JobCard;
use App\Models\JobCardItem;
use App\Models\PosInvoice;
use App\Models\PosInvoiceItem;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\ProductOrderItem;
use App\Models\RentCarBooking;
use App\Models\StockPurchase;
use Carbon\Carbon;

class BusinessAnalytics
{
    public function build(?Carbon $start, ?Carbon $end): array
    {
        // Exclude POS invoices linked to orders, rentals, or job cards because their revenue/cost
        // is already reconciled and counted under their respective channels.
        $posQuery = PosInvoice::query()->where(function ($query) {
            $query->whereNull('source_type')
                ->orWhereNotIn('source_type', ['product_order', 'rent_booking', 'job_card']);
        });
        $orderQuery = ProductOrder::query()->where('order_status', '!=', 'cancelled');
        $jobCardQuery = JobCard::query()->where('stage', '!=', 'cancelled');
        $rentQuery = RentCarBooking::query()->where('trip_status', '!=', 'cancelled');
        $expenseQuery = Expense::query();

        if ($start && $end) {
            $posQuery->whereBetween('created_at', [$start, $end]);
            $orderQuery->whereBetween('created_at', [$start, $end]);
            $jobCardQuery->whereBetween('created_at', [$start, $end]);
            $rentQuery->whereBetween('created_at', [$start, $end]);
            $expenseQuery
                ->whereDate('expense_date', '>=', $start->toDateString())
                ->whereDate('expense_date', '<=', $end->toDateString());
        }

        $posInvoices = $posQuery->with('items')->get();
        $productOrders = $orderQuery->with('items')->get();
        $jobCards = $jobCardQuery->with('items')->get();
        $rentBookings = $rentQuery->get();
        $expenses = $expenseQuery->latest('expense_date')->get();

        $posRevenue = (int) $posInvoices->sum('total_amount');
        $posCollected = (int) $posInvoices->sum('paid_amount');
        $posDue = (int) $posInvoices->sum(fn (PosInvoice $i): int => max(0, $i->total_amount - $i->paid_amount));
        $posCost = (int) $posInvoices->sum(
            fn (PosInvoice $inv): int => (int) $inv->items->sum(fn (PosInvoiceItem $item): int => $item->unit_cost * $item->quantity)
        );

        $ordersRevenue = (int) $productOrders->sum('total_amount');
        $ordersPaid = (int) $productOrders->sum(fn (ProductOrder $o): int => ($o->payment_status === 'paid' ? $o->total_amount : max(0, (int) $o->paid_amount)));
        $ordersDue = (int) $productOrders->sum(fn (ProductOrder $o): int => ($o->payment_status === 'paid' ? 0 : max(0, $o->total_amount - (int) $o->paid_amount)));
        $ordersCost = (int) $productOrders->sum(
            fn (ProductOrder $o): int => $o->items->isNotEmpty()
                ? (int) $o->items->sum(fn (ProductOrderItem $item): int => (int) $item->cost_price * (int) $item->quantity)
                : (int) $o->cost_price * (int) $o->quantity
        );

        $jobCardsRevenue = (int) $jobCards->sum('total_amount');
        $jobCardsPaid = (int) $jobCards->sum('paid_amount');
        $jobCardsDue = (int) $jobCards->sum(fn (JobCard $jc): int => max(0, $jc->total_amount - $jc->paid_amount));
        $jobCardsCost = (int) $jobCards->sum(
            fn (JobCard $jc): int => (int) $jc->items->sum(fn (JobCardItem $item): int => $item->unit_cost * $item->quantity)
        );

        $rentPaid = (int) $rentBookings->where('payment_status', 'paid')->sum('fare_amount');
        $rentDue = (int) $rentBookings->where('payment_status', '!=', 'paid')->sum('fare_amount');
        $rentTripExpenses = (int) $rentBookings->sum(
            fn (RentCarBooking $b): int => (int) $b->fuel_cost + (int) $b->toll_cost + (int) $b->driver_allowance
        );

        $totalRevenue = $posRevenue + $ordersRevenue + $jobCardsRevenue + (int) $rentBookings->sum('fare_amount');
        $totalProductCost = $posCost + $ordersCost + $jobCardsCost;
        $grossProfit = $totalRevenue - $totalProductCost;
        $totalExpenses = (int) $expenses->sum('amount') + $rentTripExpenses;
        $netProfit = $grossProfit - $totalExpenses;
        $totalMarketDue = $posDue + $ordersDue + $jobCardsDue + $rentDue;

        $products = Product::query()->get();
        $stockCostValue = (int) $products->sum(fn (Product $p): int => (int) $p->cost_price * max(0, (int) $p->stock_qty));
        $stockSellValue = (int) $products->sum(fn (Product $p): int => (int) $p->price * max(0, (int) $p->stock_qty));

        $report = [
            'totalRevenue' => $totalRevenue,
            'totalProductCost' => $totalProductCost,
            'grossProfit' => $grossProfit,
            'totalExpenses' => $totalExpenses,
            'netProfit' => $netProfit,
            'totalMarketDue' => $totalMarketDue,
            'posRevenue' => $posRevenue,
            'posCollected' => $posCollected,
            'posDue' => $posDue,
            'posCost' => $posCost,
            'posCount' => $posInvoices->count(),
            'ordersRevenue' => $ordersRevenue,
            'ordersPaid' => $ordersPaid,
            'ordersDue' => $ordersDue,
            'ordersCost' => $ordersCost,
            'ordersCount' => $productOrders->count(),
            'jobCardsRevenue' => $jobCardsRevenue,
            'jobCardsPaid' => $jobCardsPaid,
            'jobCardsDue' => $jobCardsDue,
            'jobCardsCost' => $jobCardsCost,
            'jobCardsCount' => $jobCards->count(),
            'rentPaid' => $rentPaid,
            'rentDue' => $rentDue,
            'rentTripExpenses' => $rentTripExpenses,
            'rentCount' => $rentBookings->count(),
            'stockCostValue' => $stockCostValue,
            'stockSellValue' => $stockSellValue,
        ];

        // Build one ledger so every chart reconciles with the report totals.
        $ledger = collect();
        foreach ([[$posInvoices, 'Counter POS'], [$productOrders, 'Product orders'], [$jobCards, 'Workshop'], [$rentBookings, 'Car rentals']] as [$records, $channel]) {
            foreach ($records as $record) {
                $revenue = (int) ($record instanceof RentCarBooking ? $record->fare_amount : $record->total_amount);
                $collected = $record instanceof RentCarBooking
                    ? ($record->payment_status === 'paid' ? $revenue : 0)
                    : ($record instanceof ProductOrder && $record->payment_status === 'paid' ? $revenue : (int) $record->paid_amount);
                $cost = $record instanceof ProductOrder
                    ? ($record->items->isNotEmpty()
                        ? (int) $record->items->sum(fn (ProductOrderItem $item): int => (int) $item->cost_price * (int) $item->quantity)
                        : (int) $record->cost_price * (int) $record->quantity)
                    : ($record instanceof RentCarBooking ? 0 : (int) $record->items->sum(fn ($item) => $item->unit_cost * $item->quantity));
                $tripCost = $record instanceof RentCarBooking ? (int) $record->fuel_cost + (int) $record->toll_cost + (int) $record->driver_allowance : 0;
                $ledger->push(['date' => $record->created_at->format('Y-m-d'), 'channel' => $channel, 'revenue' => $revenue,
                    'collected' => $collected, 'due' => max(0, $revenue - $collected), 'cost' => $cost, 'expense' => $tripCost]);
            }
        }
        $channels = collect(['Counter POS', 'Product orders', 'Workshop', 'Car rentals'])->map(function ($name) use ($ledger) {
            $rows = $ledger->where('channel', $name);

            return ['name' => $name, 'revenue' => $rows->sum('revenue'), 'collected' => $rows->sum('collected'),
                'due' => $rows->sum('due'), 'cost' => $rows->sum('cost') + $rows->sum('expense'), 'count' => $rows->count()];
        })->values();
        $firstDate = collect([$ledger->min('date'), $expenses->min('expense_date')?->format('Y-m-d')])->filter()->min();
        $chartStart = $start?->copy() ?? ($firstDate ? Carbon::parse($firstDate) : now()->startOfMonth());
        $lastDate = collect([$ledger->max('date'), $expenses->max('expense_date')?->format('Y-m-d'), now()->toDateString()])->filter()->max();
        $chartEnd = $end?->copy() ?? Carbon::parse($lastDate)->endOfDay();
        $monthly = $chartStart->diffInDays($chartEnd) > 92;
        $buckets = [];
        $cursor = $monthly ? $chartStart->copy()->startOfMonth() : $chartStart->copy()->startOfDay();
        while ($cursor->lte($chartEnd)) {
            $key = $cursor->format($monthly ? 'Y-m' : 'Y-m-d');
            $buckets[$key] = ['date' => $key, 'label' => $cursor->format($monthly ? 'M Y' : 'd M'), 'revenue' => 0, 'cost' => 0, 'expenses' => 0, 'profit' => 0];
            $monthly ? $cursor->addMonth() : $cursor->addDay();
        }
        foreach ($ledger as $row) {
            $key = $monthly ? substr($row['date'], 0, 7) : $row['date'];
            if (isset($buckets[$key])) {
                $buckets[$key]['revenue'] += $row['revenue'];
                $buckets[$key]['cost'] += $row['cost'];
                $buckets[$key]['expenses'] += $row['expense'];
            }
        }
        foreach ($expenses as $expense) {
            $key = $expense->expense_date->format($monthly ? 'Y-m' : 'Y-m-d');
            if (isset($buckets[$key])) {
                $buckets[$key]['expenses'] += $expense->amount;
            }
        }
        foreach ($buckets as &$bucket) {
            $bucket['profit'] = $bucket['revenue'] - $bucket['cost'] - $bucket['expenses'];
        }
        unset($bucket);

        $expenseCategories = $expenses->groupBy('category')->map(fn ($rows, $category) => ['name' => ucfirst(str_replace('_', ' ', $category)), 'value' => (int) $rows->sum('amount')])->values();
        if ($rentTripExpenses > 0) {
            $expenseCategories->push(['name' => 'Trip running costs', 'value' => $rentTripExpenses]);
        }
        $report['totalCollected'] = $channels->sum('collected');
        $report['rentRevenue'] = (int) $rentBookings->sum('fare_amount');
        $report['operatingExpenses'] = (int) $expenses->sum('amount');
        $report['supplierDue'] = (int) StockPurchase::query()->selectRaw('COALESCE(SUM(CASE WHEN total_amount > paid_amount THEN total_amount - paid_amount ELSE 0 END), 0) as due')->value('due');
        $report['netMargin'] = $totalRevenue > 0 ? round($netProfit / $totalRevenue * 100, 1) : 0;

        return ['report' => $report, 'channels' => $channels, 'trend' => array_values($buckets),
            'expenseCategories' => $expenseCategories, 'recentExpenses' => $expenses->take(8)->map->toFrontendArray()->values()];
    }
}
