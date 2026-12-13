<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\RentCar;
use App\Models\User;
use Database\Seeders\RentCarSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\WorkshopServiceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomeRentCarSlotsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(WorkshopServiceSeeder::class);
        $this->seed(RentCarSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_homepage_defaults_to_latest_three_added_active_cars_and_updates_when_new_car_added(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome', false)
                ->has('rentCars', 3)
                ->where('rentCars.0.slug', 'suv-harrier')
                ->where('rentCars.1.slug', 'hiace-super-gl')
                ->where('rentCars.2.slug', 'noah-x-voxy')
            );

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)
            ->post('/admin/rent-cars', [
                'models' => 'Toyota Alphard Executive Lounge',
                'slug' => 'toyota-alphard-executive',
                'category' => 'Noah Microbus',
                'seat_group' => '7-8',
                'passengers' => '7 Seats',
                'luggage' => '5 Bags',
                'ac_label' => 'Tri-Zone AC',
                'description' => 'Luxury chauffeur-driven VIP lounge van for diplomatic and wedding travel.',
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.rent-cars.index'));

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome', false)
                ->has('rentCars', 3)
                ->where('rentCars.0.slug', 'toyota-alphard-executive')
                ->where('rentCars.0.ac', 'Tri-Zone AC')
                ->where('rentCars.1.slug', 'suv-harrier')
                ->where('rentCars.2.slug', 'hiace-super-gl')
            );
    }

    public function test_admin_can_pin_swap_reset_and_partially_assign_homepage_three_cards(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);

        $premio = RentCar::where('slug', 'private-premio')->firstOrFail();
        $fielder = RentCar::where('slug', 'private-fielder')->firstOrFail();
        $noah = RentCar::where('slug', 'noah-x-voxy')->firstOrFail();

        // Unauthorized staff cannot change homepage slots
        $this->actingAs($staff)
            ->patch("/admin/rent-cars/{$premio->id}/home-slot", ['home_slot' => 1])
            ->assertForbidden();

        // Partial pin: pin Premio solely to Home Card #2 -> #1 and #3 fill with latest unpinned active cars
        $this->actingAs($admin)
            ->patch("/admin/rent-cars/{$premio->id}/home-slot", ['home_slot' => 2])
            ->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('rentCars', 3)
                ->where('rentCars.0.slug', 'suv-harrier')
                ->where('rentCars.1.slug', 'private-premio')
                ->where('rentCars.2.slug', 'hiace-super-gl')
            );

        // Full custom order set from admin panel: #1 Premio, #2 Noah, #3 Fielder
        $this->actingAs($admin)->patch("/admin/rent-cars/{$premio->id}/home-slot", ['home_slot' => 1])->assertRedirect();
        $this->actingAs($admin)->patch("/admin/rent-cars/{$noah->id}/home-slot", ['home_slot' => 2])->assertRedirect();
        $this->actingAs($admin)->patch("/admin/rent-cars/{$fielder->id}/home-slot", ['home_slot' => 3])->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('rentCars', 3)
                ->where('rentCars.0.slug', 'private-premio')
                ->where('rentCars.1.slug', 'noah-x-voxy')
                ->where('rentCars.2.slug', 'private-fielder')
            );

        // Moving Noah (#2) to #1 swaps Premio into #2 automatically
        $this->actingAs($admin)->patch("/admin/rent-cars/{$noah->id}/home-slot", ['home_slot' => 1])->assertRedirect();
        $this->assertSame(1, $noah->fresh()->home_slot);
        $this->assertSame(2, $premio->fresh()->home_slot);

        // Hiding a pinned car falls back to latest active unpinned car on public homepage
        $this->actingAs($admin)->patch("/admin/rent-cars/{$fielder->id}/toggle")->assertRedirect();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('rentCars', 3)
                ->where('rentCars.0.slug', 'noah-x-voxy')
                ->where('rentCars.1.slug', 'private-premio')
                ->where('rentCars.2.slug', 'suv-harrier')
            );
    }
}
