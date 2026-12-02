<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AuditLogger;
use App\Services\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteSettingsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/site-settings', [
            'footerSettings' => SiteSettings::getFooterConfig(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'description' => ['required', 'string', 'max:400'],
            'location' => ['required', 'string', 'max:160'],
            'proprietors' => ['nullable', 'string', 'max:160'],
            'workshop_phone' => ['required', 'string', 'max:30'],
            'rental_phone' => ['required', 'string', 'max:30'],
            'whatsapp_number' => ['required', 'string', 'max:30'],
            'specialties_text' => ['required', 'string', 'max:500'],
            'copyright' => ['required', 'string', 'max:200'],
        ]);

        SiteSettings::saveFromValidated($validated);

        AuditLogger::log(
            event: 'updated',
            module: 'site_settings',
            description: 'Updated Footer & Site Settings',
            newValues: [
                'location' => $validated['location'],
                'workshop_phone' => $validated['workshop_phone'],
                'rental_phone' => $validated['rental_phone'],
            ],
        );

        return back()->with('success', 'Footer & site settings updated successfully.');
    }
}
