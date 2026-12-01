<?php

namespace App\Console\Commands;

use App\Models\AuditLog;
use Illuminate\Console\Command;

class PruneAuditLogsCommand extends Command
{
    protected $signature = 'audit:prune {--days= : Override retention days}';

    protected $description = 'Prune expired audit logs based on configured retention days to optimize server storage';

    public function handle(): int
    {
        $days = $this->option('days') ? (int) $this->option('days') : AuditLog::retentionDays();
        $deleted = AuditLog::pruneExpired($days);

        $this->info("Pruned {$deleted} audit log(s) older than {$days} day(s).");

        return self::SUCCESS;
    }
}
