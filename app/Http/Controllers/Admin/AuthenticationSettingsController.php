<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AuditLogger;
use App\Services\AuthenticationSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticationSettingsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/authentication-settings', [
            'emailVerificationEnabled' => AuthenticationSettings::isEmailVerificationEnabled(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        $enabled = (bool) $validated['enabled'];
        $previous = AuthenticationSettings::isEmailVerificationEnabled();

        DB::transaction(function () use ($enabled, $previous): void {
            AuthenticationSettings::setEmailVerificationEnabled($enabled);

            AuditLogger::log(
                event: 'updated',
                module: 'authentication_settings',
                description: 'Updated email verification requirement: '.($enabled ? 'enabled' : 'disabled'),
                oldValues: ['email_verification_enabled' => $previous],
                newValues: ['email_verification_enabled' => $enabled],
            );
        });

        return to_route('admin.authentication-settings.index')
            ->with('success', 'Authentication settings updated successfully.');
    }
}
