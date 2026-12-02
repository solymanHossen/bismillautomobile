<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_customers_are_redirected_away_from_the_dashboard()
    {
        $customer = User::factory()->create(['role' => UserRole::Customer]);
        $this->actingAs($customer);

        $this->get('/dashboard')->assertRedirect(route('home', absolute: false));
    }

    public function test_staff_and_admin_users_can_visit_the_dashboard()
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $this->actingAs($staff);

        $this->get('/dashboard')->assertOk();
    }
}
