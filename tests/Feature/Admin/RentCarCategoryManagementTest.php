<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\RentCar;
use App\Models\RentCarCategory;
use App\Models\User;
use Database\Seeders\RentCarSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RentCarCategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RentCarSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_admin_can_create_rename_and_delete_unused_category_and_create_car_with_it(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        // Create custom category
        $this->actingAs($admin)
            ->post('/admin/rent-car-categories', ['name' => 'Coaster Bus'])
            ->assertRedirect();

        $created = RentCarCategory::where('name', 'Coaster Bus')->firstOrFail();

        // Case-insensitive duplicate rejected
        $this->actingAs($admin)
            ->post('/admin/rent-car-categories', ['name' => 'coaster bus'])
            ->assertSessionHasErrors('name');

        // Delete unused category succeeds immediately
        $this->actingAs($admin)
            ->delete("/admin/rent-car-categories/{$created->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('rent_car_categories', ['id' => $created->id]);
    }

    public function test_deleting_category_with_existing_cars_requires_and_executes_atomic_reassignment(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)
            ->post('/admin/rent-car-categories', ['name' => 'Wedding VIP'])
            ->assertRedirect();

        $weddingCategory = RentCarCategory::where('name', 'Wedding VIP')->firstOrFail();
        $suvCategory = RentCarCategory::where('name', 'SUV')->firstOrFail();

        // Create a car under the newly created category
        $this->actingAs($admin)
            ->post('/admin/rent-cars', [
                'models' => 'Mercedes-Benz E-Class Wedding Edition',
                'slug' => 'mercedes-e-class-wedding',
                'category' => 'Wedding VIP',
                'seat_group' => '4',
                'passengers' => '4 Seats',
                'luggage' => '3 Bags',
                'description' => 'Decorated luxury sedan for wedding ceremonies and VIP protocol.',
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.rent-cars.index'));

        // Renaming category cascades to linked vehicles
        $this->actingAs($admin)
            ->put("/admin/rent-car-categories/{$weddingCategory->id}", ['name' => 'Wedding Luxury'])
            ->assertRedirect();

        $this->assertDatabaseHas('rent_cars', [
            'slug' => 'mercedes-e-class-wedding',
            'category' => 'Wedding Luxury',
        ]);

        // Deleting in-use category without reassign_to_id is blocked
        $this->actingAs($admin)
            ->delete("/admin/rent-car-categories/{$weddingCategory->id}")
            ->assertSessionHasErrors('reassign_to_id');

        $this->assertDatabaseHas('rent_car_categories', ['id' => $weddingCategory->id]);

        // Deleting with reassign_to_id atomically moves cars and deletes the category
        $this->actingAs($admin)
            ->delete("/admin/rent-car-categories/{$weddingCategory->id}", [
                'reassign_to_id' => $suvCategory->id,
            ])
            ->assertRedirect();

        $this->assertDatabaseMissing('rent_car_categories', ['id' => $weddingCategory->id]);
        $this->assertSame('SUV', RentCar::where('slug', 'mercedes-e-class-wedding')->value('category'));
    }
}
