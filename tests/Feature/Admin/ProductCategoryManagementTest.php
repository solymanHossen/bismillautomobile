<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\User;
use Database\Seeders\ProductSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductCategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(ProductSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_admin_can_create_rename_and_delete_unused_product_category(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)
            ->post('/admin/product-categories', ['name' => 'Cooling & Radiator'])
            ->assertRedirect();

        $created = ProductCategory::where('name', 'Cooling & Radiator')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/product-categories', ['name' => 'cooling & radiator'])
            ->assertSessionHasErrors('name');

        $this->actingAs($admin)
            ->delete("/admin/product-categories/{$created->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('product_categories', ['id' => $created->id]);
    }

    public function test_deleting_product_category_with_existing_products_requires_and_executes_atomic_reassignment(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)
            ->post('/admin/product-categories', ['name' => 'Interior Accessories'])
            ->assertRedirect();

        $accessoriesCategory = ProductCategory::where('name', 'Interior Accessories')->firstOrFail();
        $electricalCategory = ProductCategory::where('name', 'Electrical & Battery')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/products', [
                'name' => '4K Dual Dashcam GPS',
                'slug' => '4k-dual-dashcam-gps',
                'item_type' => 'part',
                'condition' => 'new',
                'category' => 'Interior Accessories',
                'brand' => '70mai',
                'sku' => 'BA-ACC-70MAI',
                'price' => 12500,
                'cost_price' => 9800,
                'stock_qty' => 8,
                'stock_status' => 'In Stock',
                'warranty' => '1-Year Replacement Warranty',
                'compatibility' => 'All Passenger Cars, SUVs & Microbuses',
                'short_desc' => 'Front and rear 4K dash camera with parking surveillance.',
                'description' => 'Wide-angle Sony STARVIS sensor dashcam with built-in Wi-Fi and GPS logger.',
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.products.index'));

        // Renaming category cascades to linked products
        $this->actingAs($admin)
            ->put("/admin/product-categories/{$accessoriesCategory->id}", ['name' => 'Smart Cabin Electronics'])
            ->assertRedirect();

        $this->assertDatabaseHas('products', [
            'sku' => 'BA-ACC-70MAI',
            'category' => 'Smart Cabin Electronics',
        ]);

        // Deleting in-use category without reassign_to_id is rejected
        $this->actingAs($admin)
            ->delete("/admin/product-categories/{$accessoriesCategory->id}")
            ->assertSessionHasErrors('reassign_to_id');

        // Deleting with reassign_to_id moves products and deletes the category
        $this->actingAs($admin)
            ->delete("/admin/product-categories/{$accessoriesCategory->id}", [
                'reassign_to_id' => $electricalCategory->id,
            ])
            ->assertRedirect();

        $this->assertDatabaseMissing('product_categories', ['id' => $accessoriesCategory->id]);
        $this->assertSame('Electrical & Battery', Product::where('sku', 'BA-ACC-70MAI')->value('category'));
    }
}
