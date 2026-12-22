<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use App\Services\AuditLogger;
use App\Services\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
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
            'defaults' => [
                'brandLogo' => SiteSettings::DEFAULTS['brand_logo'],
                'brandLogoAlt' => SiteSettings::DEFAULTS['brand_logo_alt'],
                'hero' => [
                    'eyebrow' => SiteSettings::DEFAULTS['hero_eyebrow'],
                    'titleLine1' => SiteSettings::DEFAULTS['hero_title_line1'],
                    'titleHighlight' => SiteSettings::DEFAULTS['hero_title_highlight'],
                    'description' => SiteSettings::DEFAULTS['hero_description'],
                    'primaryCtaLabel' => SiteSettings::DEFAULTS['hero_primary_cta_label'],
                    'secondaryCtaLabel' => SiteSettings::DEFAULTS['hero_secondary_cta_label'],
                    'locationLabel' => SiteSettings::DEFAULTS['hero_location_label'],
                    'image' => SiteSettings::DEFAULTS['hero_image'],
                    'imageAlt' => SiteSettings::DEFAULTS['hero_image_alt'],
                    'badge1Title' => SiteSettings::DEFAULTS['hero_badge_1_title'],
                    'badge1Subtitle' => SiteSettings::DEFAULTS['hero_badge_1_subtitle'],
                    'badge2Title' => SiteSettings::DEFAULTS['hero_badge_2_title'],
                    'badge2Subtitle' => SiteSettings::DEFAULTS['hero_badge_2_subtitle'],
                    'servicesHeading' => SiteSettings::DEFAULTS['hero_services_heading'],
                ],
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        if ($request->boolean('social_links_present') && ! $request->has('social_links')) {
            $request->merge(['social_links' => []]);
        }
        if ($request->boolean('youtube_videos_present') && ! $request->has('youtube_videos')) {
            $request->merge(['youtube_videos' => []]);
        }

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
            'brand_logo' => ['sometimes', 'nullable', 'string', 'max:500'],
            'brand_logo_alt' => ['sometimes', 'nullable', 'string', 'max:160'],
            'brand_logo_file' => ['nullable', 'image', 'max:4096'],
            'brand_logo_email_file' => ['nullable', 'image', 'max:2048'],
            'hero_eyebrow' => ['sometimes', 'nullable', 'string', 'max:80'],
            'hero_title_line1' => ['sometimes', 'nullable', 'string', 'max:80'],
            'hero_title_highlight' => ['sometimes', 'nullable', 'string', 'max:80'],
            'hero_description' => ['sometimes', 'nullable', 'string', 'max:350'],
            'hero_primary_cta_label' => ['sometimes', 'nullable', 'string', 'max:45'],
            'hero_secondary_cta_label' => ['sometimes', 'nullable', 'string', 'max:45'],
            'hero_location_label' => ['sometimes', 'nullable', 'string', 'max:120'],
            'hero_image' => ['sometimes', 'nullable', 'string', 'max:500'],
            'hero_image_alt' => ['sometimes', 'nullable', 'string', 'max:255'],
            'hero_image_file' => ['nullable', 'image', 'max:6144'],
            'hero_badge_1_title' => ['sometimes', 'nullable', 'string', 'max:60'],
            'hero_badge_1_subtitle' => ['sometimes', 'nullable', 'string', 'max:80'],
            'hero_badge_2_title' => ['sometimes', 'nullable', 'string', 'max:60'],
            'hero_badge_2_subtitle' => ['sometimes', 'nullable', 'string', 'max:80'],
            'hero_services_heading' => ['sometimes', 'nullable', 'string', 'max:80'],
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

        $previousLogo = (string) SystemSetting::getValue('brand_logo', SiteSettings::DEFAULTS['brand_logo']);
        $previousEmailLogo = (string) SystemSetting::getValue('brand_logo_email', '');

        if ($request->hasFile('brand_logo_file')) {
            $this->deleteLocalStorageFile($previousLogo);
            $this->deleteLocalStorageFile($previousEmailLogo);
            $validated['brand_logo'] = $this->storeBrandingFile($request->file('brand_logo_file'), 'branding/logo');
            $validated['brand_logo_email'] = $request->hasFile('brand_logo_email_file')
                ? $this->storeBrandingFile($request->file('brand_logo_email_file'), 'branding/logo')
                : '';
        } elseif (array_key_exists('brand_logo', $validated)) {
            $nextLogo = trim((string) ($validated['brand_logo'] ?? ''));
            $resolvedLogo = $nextLogo !== '' ? $nextLogo : SiteSettings::DEFAULTS['brand_logo'];
            if ($resolvedLogo !== $previousLogo) {
                $this->deleteLocalStorageFile($previousLogo);
                $this->deleteLocalStorageFile($previousEmailLogo);
                $validated['brand_logo_email'] = '';
            }
            $validated['brand_logo'] = $resolvedLogo;
        }

        $previousHeroImage = (string) SystemSetting::getValue('hero_image', SiteSettings::DEFAULTS['hero_image']);
        if ($request->hasFile('hero_image_file')) {
            $this->deleteLocalStorageFile($previousHeroImage);
            $validated['hero_image'] = $this->storeBrandingFile($request->file('hero_image_file'), 'branding/hero');
        } elseif (array_key_exists('hero_image', $validated)) {
            $nextHero = trim((string) ($validated['hero_image'] ?? ''));
            $resolvedHero = $nextHero !== '' ? $nextHero : SiteSettings::DEFAULTS['hero_image'];
            if ($resolvedHero !== $previousHeroImage) {
                $this->deleteLocalStorageFile($previousHeroImage);
            }
            $validated['hero_image'] = $resolvedHero;
        }

        SiteSettings::saveFromValidated($validated);

        AuditLogger::log(
            event: 'updated',
            module: 'site_settings',
            description: 'Updated website settings',
            newValues: [
                'location' => $validated['location'],
                'brand_logo' => $validated['brand_logo'] ?? $previousLogo,
                'hero_image' => $validated['hero_image'] ?? $previousHeroImage,
                'faqs_count' => count($validated['faqs'] ?? []),
                'reviews_count' => count($validated['reviews'] ?? []),
                'videos_count' => count($validated['youtube_videos'] ?? []),
            ],
        );

        return back()->with('success', 'Website settings updated successfully.');
    }

    private function storeBrandingFile(UploadedFile $file, string $folder): string
    {
        $ext = strtolower($file->getClientOriginalExtension() ?: 'webp');
        $filename = Str::uuid()->toString().'.'.$ext;
        $path = $file->storeAs($folder, $filename, 'public');

        return '/storage/'.$path;
    }

    private function deleteLocalStorageFile(?string $url): void
    {
        if ($url && str_starts_with($url, '/storage/')) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $url));
        }
    }
}
