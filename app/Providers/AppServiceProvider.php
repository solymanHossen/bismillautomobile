<?php

namespace App\Providers;

use App\Models\VaultEntry;
use App\Policies\VaultEntryPolicy;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::policy(VaultEntry::class, VaultEntryPolicy::class);
        // Block destructive database commands (migrate:fresh, migrate:refresh, migrate:reset, db:wipe) in production.
        DB::prohibitDestructiveCommands($this->app->isProduction());
    }
}
