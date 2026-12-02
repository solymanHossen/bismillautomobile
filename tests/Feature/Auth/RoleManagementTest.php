<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class RoleManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_registered_users_default_to_customer_role(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test Customer',
            'email' => 'newcustomer@example.com',
            'phone' => '01711223344',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertRedirect(route('verification.notice', absolute: false));

        $user = User::where('email', 'newcustomer@example.com')->firstOrFail();

        $this->assertTrue($user->isCustomer());
        $this->assertFalse($user->isStaff());
        $this->assertFalse($user->isSuperAdmin());
        $this->assertSame(UserRole::Customer, $user->role);
    }

    public function test_role_middleware_enforces_access_control(): void
    {
        Route::middleware(['web', 'auth', 'role:super-admin,staff'])->get('/_test-staff-area', fn () => 'ok');

        $customer = User::factory()->create(['role' => UserRole::Customer->value]);
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($customer)->get('/_test-staff-area')->assertForbidden();
        $this->actingAs($staff)->get('/_test-staff-area')->assertOk();
        $this->actingAs($admin)->get('/_test-staff-area')->assertOk();
    }
}
