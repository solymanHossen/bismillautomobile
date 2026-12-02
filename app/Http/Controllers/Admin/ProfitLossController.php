<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\PosInvoice;
use App\Models\PosInvoiceItem;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\RentCarBooking;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfitLossController extends Controller
{
    public function index(Request $request): Response
    {
        $range = (string) $request->query('range', 'month');
        $fromInput = $request->query('from');
        $toInput = $request->query('to');

        [$start, $end] = match ($range) {
            'today' => [now()->startOfDay(), now()->endOfDay()],
            'week' => [now()->startOfWeek(), now()->endOfWeek()],
            'all' => [null, null],
            'custom' => [
                $fromInput ? Carbon::parse((string) $fromInput)->startOfDay() : now()->startOfMonth(),
                $toInput ? Carbon::parse((string) $toInput)->endOfDay() : now()->endOfDay(),
            ],
            default => [now()->startOfMonth(), now()->endOfMonth()],
        };

        $posQuery = PosInvoice::query();
        $orderQuery = ProductOrder::query()->where('order_status', '!=', 'cancelled');
        $rentQuery = RentCarBooking::query()->where('trip_status', '!=', 'cancelled');
        $expenseQuery = Expense::query();

        if ($start && $end) {
            $posQuery->whereBetween('created_at', [$start, $end]);
            $orderQuery->whereBetween('created_at', [$start, $end]);
            $rentQuery->whereBetween('created_at', [$start, $end]);
            $expenseQuery->whereBetween('expense_date', [$start->toDateString(), $end->toDateString()]);
        }

        $posInvoices = $posQuery->with('items')->get();
        $productOrders = $orderQuery->get();
        $rentBookings = $rentQuery->get();
        $expenses = $expenseQuery->latest('expense_date')->get();

        $posRevenue = (int) $posInvoices->sum('total_amount');
        $posCollected = (int) $posInvoices->sum('paid_amount');
        $posDue = (int) $posInvoices->sum(fn (PosInvoice $i): int => max(0, $i->total_amount - $i->paid_amount));
        $posCost = (int) $posInvoices->sum(
            fn (PosInvoice $inv): int => (int) $inv->items->sum(fn (PosInvoiceItem $item): int => $item->unit_cost * $item->quantity)
        );

        $ordersRevenue = (int) $productOrders->sum('total_amount');
        $ordersPaid = (int) $productOrders->where('payment_status', 'paid')->sum('total_amount');
        $ordersDue = (int) $productOrders->where('payment_status', '!=', 'paid')->sum('total_amount');
        $ordersCost = (int) $productOrders->sum(fn (ProductOrder $o): int => (int) $o->cost_price * (int) $o->quantity);

        $rentPaid = (int) $rentBookings->where('payment_status', 'paid')->sum('fare_amount');
        $rentDue = (int) $rentBookings->where('payment_status', '!=', 'paid')->sum('fare_amount');

        $totalRevenue = $posRevenue + $ordersRevenue + $rentPaid;
        $totalProductCost = $posCost + $ordersCost;
        $grossProfit = $totalRevenue - $totalProductCost;
        $totalExpenses = (int) $expenses->sum('amount');
        $netProfit = $grossProfit - $totalExpenses;
        $totalMarketDue = $posDue + $ordersDue + $rentDue;

        $products = Product::query()->get();
        $stockCostValue = (int) $products->sum(fn (Product $p): int => (int) $p->cost_price * max(0, (int) $p->stock_qty));
        $stockSellValue = (int) $products->sum(fn (Product $p): int => (int) $p->price * max(0, (int) $p->stock_qty));

        return Inertia::render('admin/profit-loss', [
            'filters' => [
                'range' => in_array($range, ['today', 'week', 'month', 'all', 'custom'], true) ? $range : 'month',
                'from' => $start?->format('Y-m-d') ?? '',
                'to' => $end?->format('Y-m-d') ?? '',
            ],
            'report' => [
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
                'rentPaid' => $rentPaid,
                'rentDue' => $rentDue,
                'rentCount' => $rentBookings->count(),
                'stockCostValue' => $stockCostValue,
                'stockSellValue' => $stockSellValue,
            ],
            'recentExpenses' => $expenses->take(8)->map->toFrontendArray()->values(),
        ]);
    }
}
