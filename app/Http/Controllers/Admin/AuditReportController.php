<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\SystemSetting;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class AuditReportController extends Controller
{
    public function index(Request $request): Response
    {
        $retentionDays = AuditLog::retentionDays();
        $cutoff = now()->subDays($retentionDays);

        $query = AuditLog::query()->latest('id');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('actor_name', 'like', "%{$search}%")
                    ->orWhere('actor_email', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('ip_address', 'like', "%{$search}%");
            });
        }

        if ($module = $request->query('module')) {
            if ($module !== 'all') {
                $query->where('module', $module);
            }
        }

        if ($event = $request->query('event')) {
            if ($event !== 'all') {
                $query->where('event', $event);
            }
        }

        if ($dateFrom = $request->query('date_from')) {
            $query->whereDate('created_at', '>=', $dateFrom);
        }

        if ($dateTo = $request->query('date_to')) {
            $query->whereDate('created_at', '<=', $dateTo);
        }

        $paginated = $query->paginate(20)->withQueryString();
        $paginated->through(fn (AuditLog $log) => $log->toFrontendArray());

        $oldest = AuditLog::query()->oldest('created_at')->value('created_at');

        return Inertia::render('admin/audit-reports', [
            'logs' => $paginated,
            'retentionDays' => $retentionDays,
            'filters' => [
                'search' => $request->query('search', ''),
                'module' => $request->query('module', 'all'),
                'event' => $request->query('event', 'all'),
                'date_from' => $request->query('date_from', ''),
                'date_to' => $request->query('date_to', ''),
            ],
            'stats' => [
                'totalLogs' => AuditLog::query()->count(),
                'todayLogs' => AuditLog::query()->whereDate('created_at', today())->count(),
                'expiredCount' => AuditLog::query()->where('created_at', '<', $cutoff)->count(),
                'oldestDate' => $oldest ? Carbon::parse($oldest)->format('Y-m-d') : null,
            ],
        ]);
    }

    public function updateRetention(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'retention_days' => ['required', 'integer', 'min:1', 'max:3650'],
            'prune_now' => ['nullable', 'boolean'],
        ]);

        $days = (int) $validated['retention_days'];
        $previous = AuditLog::retentionDays();
        SystemSetting::setValue('audit_retention_days', (string) $days);

        $pruned = 0;
        if ($validated['prune_now'] ?? true) {
            $pruned = AuditLog::pruneExpired($days);
        }

        AuditLogger::log(
            event: 'updated',
            module: 'audit',
            description: "Updated audit retention policy from {$previous} to {$days} day(s)".($pruned > 0 ? " & pruned {$pruned} expired log(s)" : ''),
            oldValues: ['retention_days' => $previous],
            newValues: ['retention_days' => $days, 'pruned' => $pruned],
        );

        return back()->with(
            'success',
            "Audit retention set to {$days} day(s).".($pruned > 0 ? " Pruned {$pruned} old log(s)." : ''),
        );
    }

    public function pruneNow(): RedirectResponse
    {
        $days = AuditLog::retentionDays();
        $pruned = AuditLog::pruneExpired($days);

        AuditLogger::log(
            event: 'pruned',
            module: 'audit',
            description: "Manually pruned {$pruned} audit log(s) older than {$days} day(s)",
            newValues: ['retention_days' => $days, 'pruned' => $pruned],
        );

        return back()->with('success', "Cleaned up {$pruned} expired audit log(s) older than {$days} day(s).");
    }
}
