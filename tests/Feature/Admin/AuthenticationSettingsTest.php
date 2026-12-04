<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\AuditLog;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\AuthenticationSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthenticationSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_open_standalone_authentication_settings(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)->get('/admin/authentication-settings')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/authentication-settings')
                ->where('emailVerificationEnabled', true)
                ->missing('footerSettings')
                ->missing('landingContent')
            );
    }

    public function test_existing_verification_preference_is_preserved_and_removed_from_website_settings(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        SystemSetting::setValue('email_verification_enabled', '0');

        $this->actingAs($admin)->get('/admin/authentication-settings')
            ->assertInertia(fn (Assert $page) => $page->where('emailVerificationEnabled', false));

        $this->get('/admin/site-settings')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/site-settings')
                ->has('footerSettings')
                ->missing('emailVerificationEnabled')
            );

        $this->assertFalse(AuthenticationSettings::isEmailVerificationEnabled());
    }

    public function test_super_admin_can_save_verification_policy_and_its_audit_history(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)->patch('/admin/authentication-settings', ['enabled' => false])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.authentication-settings.index'));

        $this->assertDatabaseHas('system_settings', ['key' => 'email_verification_enabled', 'value' => '0']);
        $log = AuditLog::query()->where('module', 'authentication_settings')->sole();
        $this->assertSame($admin->id, $log->user_id);
        $this->assertSame(['email_verification_enabled' => true], $log->old_values);
        $this->assertSame(['email_verification_enabled' => false], $log->new_values);

        $this->patch('/admin/authentication-settings', ['enabled' => true])->assertSessionHasNoErrors();
        $this->assertTrue(AuthenticationSettings::isEmailVerificationEnabled());
    }

    public function test_staff_and_customers_cannot_read_or_change_authentication_settings(): void
    {
        foreach ([UserRole::Staff, UserRole::Customer] as $role) {
            $user = User::factory()->create(['role' => $role->value]);

            $this->actingAs($user)->get('/admin/authentication-settings')->assertForbidden();
            $this->patch('/admin/authentication-settings', ['enabled' => false])->assertForbidden();
            $this->patch('/admin/site-settings/email-verification', ['enabled' => false])->assertForbidden();
        }

        $this->assertTrue(AuthenticationSettings::isEmailVerificationEnabled());
        $this->assertSame(0, AuditLog::query()->where('module', 'authentication_settings')->count());
    }

    public function test_guests_must_sign_in_before_opening_or_saving_authentication_settings(): void
    {
        $this->get('/admin/authentication-settings')->assertRedirect(route('login'));
        $this->patch('/admin/authentication-settings', ['enabled' => false])->assertRedirect(route('login'));
        $this->assertTrue(AuthenticationSettings::isEmailVerificationEnabled());
    }

    public function test_invalid_or_missing_verification_values_are_not_saved(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $this->actingAs($admin);

        foreach ([[], ['enabled' => 'invalid'], ['enabled' => null], ['enabled' => 2], ['enabled' => []]] as $payload) {
            $this->from('/admin/authentication-settings')
                ->patch('/admin/authentication-settings', $payload)
                ->assertRedirect('/admin/authentication-settings')
                ->assertSessionHasErrors('enabled');
        }

        $this->assertTrue(AuthenticationSettings::isEmailVerificationEnabled());
        $this->assertDatabaseMissing('system_settings', ['key' => 'email_verification_enabled']);
        $this->assertSame(0, AuditLog::query()->where('module', 'authentication_settings')->count());
    }

    public function test_verification_policy_still_controls_customer_account_access(): void
    {
        Notification::fake();
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $customer = User::factory()->unverified()->create(['role' => UserRole::Customer->value]);

        $this->actingAs($customer)->get('/my-account')->assertRedirect(route('verification.notice'));

        $this->actingAs($admin)->patch('/admin/authentication-settings', ['enabled' => false])->assertSessionHasNoErrors();
        $this->actingAs($customer)->get('/my-account')->assertOk();
        $this->assertNull($customer->fresh()->email_verified_at);

        $this->actingAs($admin)->patch('/admin/authentication-settings', ['enabled' => true])->assertSessionHasNoErrors();
        $this->actingAs($customer)->get('/my-account')->assertRedirect(route('verification.notice'));
    }

    public function test_website_updates_cannot_change_authentication_policy(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        AuthenticationSettings::setEmailVerificationEnabled(false);

        $this->actingAs($admin)->from('/admin/site-settings')->patch('/admin/site-settings', [
            'description' => 'Workshop and rental services.',
            'location' => 'Gazipur',
            'proprietors' => 'Workshop Owner',
            'workshop_phone' => '01700000001',
            'rental_phone' => '01700000002',
            'whatsapp_number' => '8801700000001',
            'specialties_text' => 'Engine diagnostics',
            'copyright' => 'Bismillah Automobile',
            'enabled' => true,
            'email_verification_enabled' => true,
        ])->assertSessionHasNoErrors()->assertRedirect('/admin/site-settings');

        $this->assertFalse(AuthenticationSettings::isEmailVerificationEnabled());
        $this->assertDatabaseHas('system_settings', ['key' => 'footer_location', 'value' => 'Gazipur']);
    }

    public function test_legacy_verification_endpoint_uses_the_new_authentication_settings_flow(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)->patch('/admin/site-settings/email-verification', ['enabled' => false])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.authentication-settings.index'));

        $this->assertFalse(AuthenticationSettings::isEmailVerificationEnabled());
        $this->assertSame(1, AuditLog::query()->where('module', 'authentication_settings')->count());
    }
}
