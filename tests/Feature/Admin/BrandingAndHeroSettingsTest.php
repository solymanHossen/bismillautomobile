<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\User;
use App\Services\SiteSettings;
use Database\Seeders\RentCarSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\WorkshopServiceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BrandingAndHeroSettingsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(WorkshopServiceSeeder::class);
        $this->seed(RentCarSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_super_admin_can_update_brand_logo_and_hero_text_and_image_dynamically(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $logoUpload = UploadedFile::fake()->image('custom-logo.webp', 400, 120);
        $heroUpload = UploadedFile::fake()->image('custom-hero.webp', 1200, 900);

        $this->actingAs($admin)
            ->from('/admin/site-settings')
            ->post('/admin/site-settings', [
                '_method' => 'PATCH',
                'description' => 'Updated workshop & rental center.',
                'location' => 'Porabari Bazar, Gazipur',
                'proprietors' => 'Md. Arif Billah & Md. Foysal Ahmed',
                'workshop_phone' => '01723-955460',
                'rental_phone' => '01946-949100',
                'whatsapp_number' => '8801723955460',
                'specialties_text' => "Dent & Chassis\nOven Bake Paint",
                'copyright' => 'Bismillah Automobile. All rights reserved.',
                'brand_logo_file' => $logoUpload,
                'brand_logo_alt' => 'Custom Bismillah Logo',
                'hero_eyebrow' => 'Trusted Care, Gazipur',
                'hero_title_line1' => 'Precision repair.',
                'hero_title_highlight' => 'Zero compromise.',
                'hero_description' => 'Complete vehicle servicing and chauffeur-driven car rentals.',
                'hero_primary_cta_label' => 'Schedule Visit',
                'hero_secondary_cta_label' => 'Browse Fleet',
                'hero_location_label' => 'Dhaka-Mymensingh Hwy, Gazipur',
                'hero_image_file' => $heroUpload,
                'hero_image_alt' => 'Custom Workshop Hero Banner',
                'hero_badge_1_title' => 'Master Workshop',
                'hero_badge_1_subtitle' => 'Oven paint & diagnostics',
                'hero_badge_2_title' => 'Executive Rentals',
                'hero_badge_2_subtitle' => '24/7 highway fleet',
                'hero_services_heading' => 'Explore our workshop bays',
                'social_links_present' => '1',
                'youtube_videos_present' => '1',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/admin/site-settings');

        $footerConfig = SiteSettings::getFooterConfig();
        $heroConfig = SiteSettings::getHeroConfig();

        $this->assertStringStartsWith('/storage/branding/logo/', $footerConfig['brandLogo']);
        $this->assertSame('Custom Bismillah Logo', $footerConfig['brandLogoAlt']);
        $this->assertStringStartsWith('/storage/branding/hero/', $heroConfig['image']);
        $this->assertSame('Precision repair.', $heroConfig['titleLine1']);
        $this->assertSame('Zero compromise.', $heroConfig['titleHighlight']);

        $storedLogoPath = str_replace('/storage/', '', $footerConfig['brandLogo']);
        $storedHeroPath = str_replace('/storage/', '', $heroConfig['image']);
        Storage::disk('public')->assertExists($storedLogoPath);
        Storage::disk('public')->assertExists($storedHeroPath);

        // Public homepage receives the dynamic logo & hero content
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome', false)
                ->where('siteSettings.brandLogo', $footerConfig['brandLogo'])
                ->where('siteSettings.brandLogoAlt', 'Custom Bismillah Logo')
                ->where('landingContent.hero.titleLine1', 'Precision repair.')
                ->where('landingContent.hero.titleHighlight', 'Zero compromise.')
                ->where('landingContent.hero.image', $heroConfig['image'])
            );

        // Resetting back to defaults cleans up old uploaded storage files
        $this->actingAs($admin)
            ->from('/admin/site-settings')
            ->patch('/admin/site-settings', [
                'description' => 'Updated workshop & rental center.',
                'location' => 'Porabari Bazar, Gazipur',
                'proprietors' => 'Md. Arif Billah & Md. Foysal Ahmed',
                'workshop_phone' => '01723-955460',
                'rental_phone' => '01946-949100',
                'whatsapp_number' => '8801723955460',
                'specialties_text' => "Dent & Chassis\nOven Bake Paint",
                'copyright' => 'Bismillah Automobile. All rights reserved.',
                'brand_logo' => SiteSettings::DEFAULTS['brand_logo'],
                'hero_image' => SiteSettings::DEFAULTS['hero_image'],
            ])
            ->assertSessionHasNoErrors();

        Storage::disk('public')->assertMissing($storedLogoPath);
        Storage::disk('public')->assertMissing($storedHeroPath);
        $this->assertSame(SiteSettings::DEFAULTS['brand_logo'], SiteSettings::getFooterConfig()['brandLogo']);
        $this->assertSame(SiteSettings::DEFAULTS['hero_image'], SiteSettings::getHeroConfig()['image']);
    }
}
