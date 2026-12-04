<?php

namespace App\Providers;

use App\Models\VaultEntry;
use App\Policies\VaultEntryPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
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
        foreach (['vault-unlock' => 5, 'vault-reveal' => 30, 'vault-lock' => 20] as $name => $attempts) {
            RateLimiter::for($name, fn (Request $request) => Limit::perMinute($attempts)->by((string) ($request->user()?->id ?? $request->ip())));
        }
        // Block destructive database commands (migrate:fresh, migrate:refresh, migrate:reset, db:wipe) in production.
        DB::prohibitDestructiveCommands($this->app->isProduction());
    }
}
