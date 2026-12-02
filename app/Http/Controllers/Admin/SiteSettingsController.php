<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AuditLogger;
use App\Services\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SiteSettingsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/site-settings', [
            'footerSettings' => SiteSettings::getFooterConfig(),
            'landingContent' => SiteSettings::getLandingContent(),
            'emailVerificationEnabled' => SiteSettings::isEmailVerificationEnabled(),
        ]);
    }

    public function toggleEmailVerification(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        $enabled = (bool) $validated['enabled'];
        SiteSettings::setEmailVerificationEnabled($enabled);

        AuditLogger::log(
            event: 'updated',
            module: 'site_settings',
            description: 'Toggled Email Verification requirement: '.($enabled ? 'ON' : 'OFF'),
            newValues: ['email_verification_enabled' => $enabled],
        );

        return back()->with('success', 'Email verification is now '.($enabled ? 'ENABLED' : 'DISABLED').'.');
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
            'youtube_channel_url' => ['nullable', 'url', 'max:255'],
            'faqs' => ['sometimes', 'array', 'min:1'],
            'faqs.*.question' => ['required_with:faqs', 'string', 'max:250'],
            'faqs.*.answer' => ['required_with:faqs', 'string', 'max:800'],
            'reviews' => ['sometimes', 'array', 'min:1'],
            'reviews.*.name' => ['required_with:reviews', 'string', 'max:100'],
            'reviews.*.role' => ['required_with:reviews', 'string', 'max:120'],
            'reviews.*.rating' => ['required_with:reviews', 'integer', 'min:1', 'max:5'],
            'reviews.*.comment' => ['required_with:reviews', 'string', 'max:500'],
            'youtube_videos' => ['sometimes', 'array'],
            'youtube_videos.*.title' => ['required_with:youtube_videos', 'string', 'max:160'],
            'youtube_videos.*.url' => ['required_with:youtube_videos', 'url', 'max:255'],
            'youtube_videos.*.category' => ['required_with:youtube_videos', 'string', 'max:60'],
            'social_links' => ['sometimes', 'array'],
            'social_links.*.platform' => ['required_with:social_links', Rule::in(['facebook', 'youtube', 'instagram', 'tiktok', 'linkedin', 'x', 'whatsapp', 'website'])],
            'social_links.*.label' => ['required_with:social_links', 'string', 'max:50'],
            'social_links.*.url' => ['required_with:social_links', 'url', 'max:255'],
        ]);

        SiteSettings::saveFromValidated($validated);

        AuditLogger::log(
            event: 'updated',
            module: 'site_settings',
            description: 'Updated Footer, FAQ, Reviews & YouTube Settings',
            newValues: [
                'location' => $validated['location'],
                'faqs_count' => count($validated['faqs'] ?? []),
                'reviews_count' => count($validated['reviews'] ?? []),
                'videos_count' => count($validated['youtube_videos'] ?? []),
            ],
        );

        return back()->with('success', 'Footer, Social & YouTube settings updated successfully.');
    }
}
