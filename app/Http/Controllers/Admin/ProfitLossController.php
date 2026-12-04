<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\BusinessAnalytics;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfitLossController extends Controller
{
    public function index(Request $request): Response
    {
        $request->validate(['range' => ['nullable', 'in:today,week,month,all,custom'], 'from' => ['required_if:range,custom', 'nullable', 'date_format:Y-m-d'], 'to' => ['required_if:range,custom', 'nullable', 'date_format:Y-m-d', 'after_or_equal:from']]);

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

        $analytics = app(BusinessAnalytics::class)->build($start, $end);

        return Inertia::render('admin/profit-loss', [
            'filters' => [
                'range' => in_array($range, ['today', 'week', 'month', 'all', 'custom'], true) ? $range : 'month',
                'from' => $start?->format('Y-m-d') ?? '',
                'to' => $end?->format('Y-m-d') ?? '',
            ],
            ...$analytics,
        ]);
    }
}
