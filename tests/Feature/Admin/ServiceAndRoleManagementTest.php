<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\CustomerReview;
use App\Models\JobCard;
use App\Models\PosInvoice;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\RentCar;
use App\Models\RentCarBooking;
use App\Models\RentCarRoute;
use App\Models\RolePermission;
use App\Models\Supplier;
use App\Models\User;
use App\Models\WorkshopService;
use App\Notifications\BookingConfirmationMail;
use App\Notifications\JobCardStageMail;
use App\Services\SiteSettings;
use Database\Seeders\ProductSeeder;
use Database\Seeders\RentCarRouteSeeder;
use Database\Seeders\RentCarSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\WorkshopServiceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Socialite\Facades\Socialite;
use Tests\TestCase;

class ServiceAndRoleManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(WorkshopServiceSeeder::class);
        $this->seed(RentCarSeeder::class);
        $this->seed(RentCarRouteSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_public_homepage_and_service_detail_pages_load_dynamic_seeded_services(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('welcome', false)
                ->has('services', 5)
                ->where('services.0.slug', 'dent-repair')
                ->where('services.4.slug', 'car-wash')
            );

        $this->get('/services')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('services/index', false)
                ->has('services', 5)
            );

        $this->get('/rent-car')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('rent-car/index', false)
                ->has('cars', 5)
            );

        $this->get('/services/dent-repair')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('services/show', false)
                ->where('service.title', 'Dent Repair')
            );

        $this->get('/services/non-existent-service')->assertNotFound();
    }

    public function test_staff_and_customer_cannot_access_super_admin_service_or_role_routes(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);

        $this->actingAs($staff)->get('/admin/services')->assertForbidden();
        $this->actingAs($staff)->get('/admin/roles')->assertForbidden();

        $this->actingAs($customer)->get('/admin/services')->assertForbidden();
        $this->actingAs($customer)->get('/admin/roles')->assertForbidden();
    }

    public function test_super_admin_can_create_update_toggle_and_delete_dynamic_workshop_services(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        $this->actingAs($admin)
            ->get('/admin/services')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/services', false)
                ->has('services', 5)
            );

        $this->actingAs($admin)
            ->get('/admin/services/create')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/service-form', false)
                ->where('service', null)
            );

        $iconUpload = UploadedFile::fake()->image('icon.webp', 128, 128);
        $heroUpload = UploadedFile::fake()->image('hero.webp', 1200, 800);
        $galleryUpload = UploadedFile::fake()->image('gallery.webp', 800, 600);

        $this->actingAs($admin)
            ->post('/admin/services', [
                'title' => 'AC & Cooling',
                'slug' => 'ac-cooling',
                'subtitle' => 'Gas Refill & Compressor',
                'icon_name' => 'gauge',
                'icon_image_file' => $iconUpload,
                'hero_image_file' => $heroUpload,
                'gallery_files' => [$galleryUpload],
                'headline_main' => 'Ice cold.',
                'headline_accent' => 'Zero leaks.',
                'description' => 'Complete automotive AC gas recovery, compressor repair, and cabin cooling diagnostics.',
                'turnaround' => 'Same Day',
                'warranty' => '6-Month Cooling Warranty',
                'bay_spec' => 'Digital AC Recovery Station',
                'vehicle_scope' => 'All Sedans & SUVs',
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.services.index'));

        $created = WorkshopService::where('slug', 'ac-cooling')->firstOrFail();
        $this->assertSame('AC & Cooling', $created->title);
        $this->assertTrue($created->is_active);
        $this->assertStringStartsWith('/storage/services/ac-cooling/icons/', (string) $created->icon_image);
        $this->assertStringStartsWith('/storage/services/ac-cooling/hero/', (string) $created->hero_image);
        $this->assertStringStartsWith('/storage/services/ac-cooling/gallery/', (string) ($created->gallery[0]['url'] ?? ''));

        $this->actingAs($admin)
            ->get("/admin/services/{$created->id}/edit")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/service-form', false)
                ->where('service.slug', 'ac-cooling')
            );

        $this->get('/services/ac-cooling')->assertOk();

        // Hide the service and verify public route returns 404
        $this->actingAs($admin)
            ->patch("/admin/services/{$created->id}/toggle")
            ->assertRedirect();

        $this->assertFalse($created->fresh()->is_active);
        $this->get('/services/ac-cooling')->assertNotFound();

        // Delete the service
        $this->actingAs($admin)
            ->delete("/admin/services/{$created->id}")
            ->assertRedirect();

        $this->assertFalse(WorkshopService::where('slug', 'ac-cooling')->exists());
    }

    public function test_super_admin_can_manage_users_roles_and_permission_matrix_with_safety_guards(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);

        $this->actingAs($admin)
            ->get('/admin/roles')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/roles', false)
                ->has('roles', 3)
                ->has('permissionsCatalog')
            );

        // Create new staff user
        $this->actingAs($admin)
            ->post('/admin/roles/users', [
                'name' => 'Test Mechanic',
                'email' => 'mechanic@bismillahauto.com',
                'phone' => '+880 1711-111111',
                'role' => UserRole::Staff->value,
                'password' => '12345678',
            ])
            ->assertRedirect();

        $this->assertSame(
            UserRole::Staff,
            User::where('email', 'mechanic@bismillahauto.com')->first()?->role
        );

        // Promote customer to staff
        $this->actingAs($admin)
            ->put("/admin/roles/users/{$customer->id}", [
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => $customer->phone,
                'role' => UserRole::Staff->value,
            ])
            ->assertRedirect();

        $this->assertSame(UserRole::Staff, $customer->fresh()->role);

        // Prevent self-demotion
        $this->actingAs($admin)
            ->put("/admin/roles/users/{$admin->id}", [
                'name' => $admin->name,
                'email' => $admin->email,
                'role' => UserRole::Customer->value,
            ])
            ->assertSessionHasErrors('role');

        $this->assertSame(UserRole::SuperAdmin, $admin->fresh()->role);

        // Prevent self-deletion
        $this->actingAs($admin)
            ->delete("/admin/roles/users/{$admin->id}")
            ->assertSessionHasErrors('user');

        $this->assertNotNull(User::find($admin->id));

        // Update staff permission
        $this->actingAs($admin)
            ->patch('/admin/roles/permissions', [
                'role' => UserRole::Staff->value,
                'permission' => 'manage_services',
                'granted' => true,
            ])
            ->assertRedirect();

        $this->assertTrue(RolePermission::hasPermission(UserRole::Staff, 'manage_services'));
    }

    public function test_rent_car_crud_and_role_permission_integration(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);

        // Staff is blocked from /admin/rent-cars by default
        $this->actingAs($staff)->get('/admin/rent-cars')->assertForbidden();

        // Grant manage_rent_cars to Staff via Role Management
        $this->actingAs($admin)
            ->patch('/admin/roles/permissions', [
                'role' => UserRole::Staff->value,
                'permission' => 'manage_rent_cars',
                'granted' => true,
            ])
            ->assertRedirect();

        // Now Staff can access /admin/rent-cars and create a Rent Car
        $this->actingAs($staff)
            ->get('/admin/rent-cars')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/rent-cars', false)
                ->has('cars', 5)
            );

        $carImage = UploadedFile::fake()->image('corolla-cross.webp', 1200, 800);

        $this->actingAs($staff)
            ->post('/admin/rent-cars', [
                'models' => 'Toyota Corolla Cross',
                'slug' => 'toyota-corolla-cross',
                'category' => 'SUV',
                'seat_group' => '4',
                'passengers' => '4 Passengers + Chauffeur',
                'luggage' => '4 Suitcases',
                'image_file' => $carImage,
                'description' => 'Hybrid executive crossover SUV for comfortable highway and Dhaka airport travel.',
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.rent-cars.index'));

        $createdCar = RentCar::where('slug', 'toyota-corolla-cross')->firstOrFail();
        $this->assertStringStartsWith('/storage/rent-cars/toyota-corolla-cross/', (string) $createdCar->image);

        // Toggle hidden & delete
        $this->actingAs($staff)->patch("/admin/rent-cars/{$createdCar->id}/toggle")->assertRedirect();
        $this->assertFalse($createdCar->fresh()->is_active);

        $this->actingAs($staff)->delete("/admin/rent-cars/{$createdCar->id}")->assertRedirect();
        $this->assertFalse(RentCar::where('slug', 'toyota-corolla-cross')->exists());
    }

    public function test_rent_car_bookings_and_route_fare_management(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);
        $car = RentCar::firstOrFail();

        // Authenticated booking from /rent-car
        $this->actingAs($customer)->post('/rent-car/bookings', [
            'rent_car_id' => $car->id,
            'car_name' => $car->models,
            'from_location' => 'Porabari Bazar, Gazipur',
            'to_location' => 'Dhaka Airport (HSIA)',
            'trip_type' => 'one_way',
            'fare_amount' => 2500,
            'customer_name' => 'Md. Rafiq',
            'customer_phone' => '+880 1712-345678',
            'pickup_date' => '2026-12-10',
        ])->assertRedirect();

        $booking = RentCarBooking::where('customer_phone', '+880 1712-345678')->firstOrFail();
        $this->assertStringStartsWith('SKY-', $booking->reference_code);
        $this->assertSame(2500, $booking->fare_amount);
        $this->assertSame('pending', $booking->trip_status);

        // Admin views ledger & updates status + payment
        $this->actingAs($admin)
            ->get('/admin/rent-bookings')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/rent-bookings', false)
                ->has('bookings', 1)
                ->has('routes', 6)
            );

        $this->actingAs($admin)
            ->get('/admin/rent-routes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/rent-routes', false)
                ->has('routes', 6)
            );

        $this->actingAs($admin)
            ->put("/admin/rent-bookings/{$booking->id}", [
                'trip_status' => 'completed',
                'payment_status' => 'paid',
                'fare_amount' => 2700,
            ])
            ->assertRedirect();

        $fresh = $booking->fresh();
        $this->assertSame('completed', $fresh->trip_status);
        $this->assertSame('paid', $fresh->payment_status);
        $this->assertSame(2700, $fresh->fare_amount);

        // Admin adds new From -> To route fare
        $this->actingAs($admin)
            ->post('/admin/rent-bookings/routes', [
                'rent_car_id' => $car->id,
                'from_location' => 'Gazipur',
                'to_location' => 'Chattogram',
                'one_way_fare' => 14000,
                'round_trip_fare' => 22000,
            ])
            ->assertRedirect();

        $this->assertTrue(RentCarRoute::where('to_location', 'Chattogram')->exists());

        // Bulk actions on multiple bookings
        $second = RentCarBooking::create([
            'reference_code' => 'SKY-BULK02',
            'rent_car_id' => $car->id,
            'car_name' => $car->models,
            'from_location' => 'Gazipur',
            'to_location' => 'Dhaka',
            'trip_type' => 'one_way',
            'fare_amount' => 3000,
            'customer_name' => 'Bulk User',
            'customer_phone' => '+880 1799-999999',
            'trip_status' => 'pending',
            'payment_status' => 'unpaid',
        ]);

        $this->actingAs($admin)
            ->post('/admin/rent-bookings/bulk', [
                'ids' => [$booking->id, $second->id],
                'action' => 'confirm',
            ])
            ->assertRedirect();

        $this->assertSame('confirmed', $booking->fresh()->trip_status);
        $this->assertSame('confirmed', $second->fresh()->trip_status);

        $this->actingAs($admin)
            ->post('/admin/rent-bookings/bulk', [
                'ids' => [$booking->id, $second->id],
                'action' => 'delete',
            ])
            ->assertRedirect();

        $this->assertSame(0, RentCarBooking::whereIn('id', [$booking->id, $second->id])->count());
    }

    public function test_audit_report_is_super_admin_only_and_retention_prunes_old_logs(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);

        // Only super-admin may access audit reports
        $this->actingAs($staff)->get('/admin/audit-reports')->assertForbidden();
        $this->actingAs($customer)->get('/admin/audit-reports')->assertForbidden();
        $this->actingAs($staff)->patch('/admin/audit-reports/retention', ['retention_days' => 15])->assertForbidden();

        // Create an old log (45 days ago) and a recent log
        $oldLog = AuditLog::create([
            'actor_name' => 'Old Actor',
            'event' => 'created',
            'module' => 'services',
            'description' => 'Old event to be pruned',
            'created_at' => now()->subDays(45),
        ]);

        $this->actingAs($admin)
            ->get('/admin/audit-reports')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/audit-reports', false)
                ->where('retentionDays', 30)
            );

        // Update retention to 15 days with prune_now=true
        $this->actingAs($admin)
            ->patch('/admin/audit-reports/retention', [
                'retention_days' => 15,
                'prune_now' => true,
            ])
            ->assertRedirect();

        $this->assertSame(15, AuditLog::retentionDays());
        $this->assertDatabaseMissing('audit_logs', ['id' => $oldLog->id]);
        $this->assertDatabaseHas('audit_logs', ['module' => 'audit', 'event' => 'updated']);
    }

    public function test_public_products_storefront_detail_and_order_submission(): void
    {
        $this->seed(ProductSeeder::class);

        $this->get('/products')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('products/index', false)
                ->has('products', 7)
            );

        $product = Product::where('slug', 'toyota-genuine-engine-oil-0w20')->firstOrFail();

        $this->get("/products/{$product->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('products/show', false)
                ->where('product.slug', $product->slug)
                ->has('relatedProducts')
            );

        $customer = User::factory()->create(['role' => UserRole::Customer->value]);

        $this->actingAs($customer)->post('/products/orders', [
            'product_id' => $product->id,
            'quantity' => 2,
            'customer_name' => 'Karim Uddin',
            'customer_phone' => '01711223344',
            'delivery_address' => 'Gazipur Chowrasta',
            'payment_method' => 'cod',
            'notes' => 'Toyota Axio 2018',
        ])->assertRedirect();

        $this->assertDatabaseHas('product_orders', [
            'user_id' => $customer->id,
            'product_id' => $product->id,
            'customer_name' => 'Karim Uddin',
            'quantity' => 2,
            'total_amount' => $product->price * 2,
            'order_status' => 'pending',
            'payment_status' => 'unpaid',
        ]);
    }

    public function test_manage_products_permission_crud_and_bulk_order_actions(): void
    {
        Storage::fake('public');

        $staff = User::factory()->create(['role' => UserRole::Staff->value]);
        $this->actingAs($staff)->get('/admin/products')->assertForbidden();

        // Grant manage_products to staff
        RolePermission::where('role', UserRole::Staff->value)
            ->where('permission', 'manage_products')
            ->update(['granted' => true]);

        $this->actingAs($staff)
            ->get('/admin/products')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/products', false)
            );

        $this->actingAs($staff)
            ->get('/admin/product-orders')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/product-orders', false)
            );

        $this->actingAs($staff)
            ->get('/admin/stock')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/stock', false)
            );

        // Create a car listing with uploaded image
        $this->actingAs($staff)
            ->post('/admin/products', [
                'name' => 'Toyota Premio F EX 2019',
                'slug' => 'toyota-premio-f-ex-2019',
                'item_type' => 'car',
                'condition' => 'reconditioned',
                'category' => 'Reconditioned Sedan',
                'brand' => 'Toyota',
                'sku' => 'CAR-PREMIO-2019',
                'price' => 3450000,
                'stock_qty' => 1,
                'stock_status' => 'In Stock',
                'warranty' => '1-Year Engine & Hybrid Support',
                'compatibility' => '1500cc Petrol • Pearl White • Auction Grade 4.5',
                'short_desc' => 'Fresh import Toyota Premio F EX 2019.',
                'description' => 'Fully inspected reconditioned Toyota Premio with push start and alloy wheels.',
                'image_file' => UploadedFile::fake()->image('premio.webp', 800, 600),
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.products.index'));

        $product = Product::where('slug', 'toyota-premio-f-ex-2019')->firstOrFail();
        $this->assertStringStartsWith('/storage/products/toyota-premio-f-ex-2019/main/', (string) $product->image);

        // Toggle active status
        $this->actingAs($staff)
            ->patch("/admin/products/{$product->id}/toggle")
            ->assertRedirect();
        $this->assertFalse($product->fresh()->is_active);

        // Create two orders & run bulk confirm + mark_paid + delete
        $this->actingAs($staff)
            ->post('/admin/products/orders', [
                'product_id' => $product->id,
                'unit_price' => 3450000,
                'quantity' => 1,
                'customer_name' => 'Buyer One',
                'customer_phone' => '01811000001',
                'order_status' => 'pending',
                'payment_status' => 'unpaid',
            ])
            ->assertRedirect();

        $this->actingAs($staff)
            ->post('/admin/products/orders', [
                'product_id' => $product->id,
                'unit_price' => 3450000,
                'quantity' => 1,
                'customer_name' => 'Buyer Two',
                'customer_phone' => '01811000002',
                'order_status' => 'pending',
                'payment_status' => 'unpaid',
            ])
            ->assertRedirect();

        $orderIds = ProductOrder::where('product_id', $product->id)->pluck('id')->all();
        $this->assertCount(2, $orderIds);

        $this->actingAs($staff)
            ->post('/admin/products/orders/bulk', [
                'ids' => $orderIds,
                'action' => 'confirm',
            ])
            ->assertRedirect();
        $this->assertSame(2, ProductOrder::whereIn('id', $orderIds)->where('order_status', 'confirmed')->count());

        $this->actingAs($staff)
            ->post('/admin/products/orders/bulk', [
                'ids' => $orderIds,
                'action' => 'mark_paid',
            ])
            ->assertRedirect();
        $this->assertSame(2, ProductOrder::whereIn('id', $orderIds)->where('payment_status', 'paid')->count());

        $this->actingAs($staff)
            ->post('/admin/products/orders/bulk', [
                'ids' => $orderIds,
                'action' => 'delete',
            ])
            ->assertRedirect();
        $this->assertSame(0, ProductOrder::whereIn('id', $orderIds)->count());

        // Delete product
        $this->actingAs($staff)
            ->delete("/admin/products/{$product->id}")
            ->assertRedirect();
        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_stock_management_adjustments_auto_deduction_and_cancellation_restore(): void
    {
        $this->seed(ProductSeeder::class);

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $product = Product::where('slug', 'toyota-genuine-engine-oil-0w20')->firstOrFail();

        // Set exact stock to 4 -> Limited Stock
        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}/stock", [
                'mode' => 'set',
                'quantity' => 4,
                'reason' => 'Physical count',
            ])
            ->assertRedirect();

        $product->refresh();
        $this->assertSame(4, $product->stock_qty);
        $this->assertSame('Limited Stock', $product->stock_status);

        $customer = User::factory()->create(['role' => UserRole::Customer->value]);

        // Ordering more than available stock fails validation
        $this->actingAs($customer)->post('/products/orders', [
            'product_id' => $product->id,
            'quantity' => 10,
            'customer_name' => 'Over Buyer',
            'customer_phone' => '01700000001',
            'delivery_address' => 'Gazipur',
            'payment_method' => 'cod',
        ])->assertSessionHasErrors('quantity');

        // Ordering 4 units exhausts stock -> Out of Stock
        $this->actingAs($customer)->post('/products/orders', [
            'product_id' => $product->id,
            'quantity' => 4,
            'customer_name' => 'Exact Buyer',
            'customer_phone' => '01700000002',
            'delivery_address' => 'Gazipur',
            'payment_method' => 'cod',
        ])->assertRedirect();

        $product->refresh();
        $this->assertSame(0, $product->stock_qty);
        $this->assertSame('Out of Stock', $product->stock_status);

        $order = ProductOrder::where('product_id', $product->id)->latest('id')->firstOrFail();

        // Cancelling the order restores 4 units -> Limited Stock
        $this->actingAs($admin)
            ->put("/admin/products/orders/{$order->id}", [
                'order_status' => 'cancelled',
            ])
            ->assertRedirect();

        $product->refresh();
        $this->assertSame(4, $product->stock_qty);
        $this->assertSame('Limited Stock', $product->stock_status);

        // Adding 10 units -> 14 -> In Stock
        $this->actingAs($admin)
            ->patch("/admin/products/{$product->id}/stock", [
                'mode' => 'add',
                'quantity' => 10,
                'reason' => 'Supplier restock',
            ])
            ->assertRedirect();

        $product->refresh();
        $this->assertSame(14, $product->stock_qty);
        $this->assertSame('In Stock', $product->stock_status);

        $this->assertDatabaseHas('stock_movements', [
            'product_id' => $product->id,
            'reason' => 'Supplier restock',
            'quantity_change' => 10,
            'new_qty' => 14,
        ]);
    }

    public function test_super_admin_can_manage_dynamic_faqs_and_toggle_visibility(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);

        $this->actingAs($staff)->get('/admin/faqs')->assertForbidden();

        $this->actingAs($admin)
            ->get('/admin/faqs')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/faqs', false)
                ->has('faqs')
            );

        // Add new FAQ
        $this->actingAs($admin)
            ->post('/admin/faqs', [
                'question' => 'Do you offer cash on delivery?',
                'answer' => 'Yes, Cash on Delivery and bKash/Nagad are supported.',
            ])
            ->assertRedirect();

        $faqs = SiteSettings::getAllFaqs();
        $newIdx = count($faqs) - 1;
        $this->assertSame('Do you offer cash on delivery?', $faqs[$newIdx]['question']);
        $this->assertTrue($faqs[$newIdx]['isActive']);

        // Update FAQ
        $this->actingAs($admin)
            ->put("/admin/faqs/{$newIdx}", [
                'question' => 'Do you offer COD & bKash?',
                'answer' => 'Yes, both COD and mobile payments are accepted.',
            ])
            ->assertRedirect();

        $this->assertSame('Do you offer COD & bKash?', SiteSettings::getAllFaqs()[$newIdx]['question']);

        // Hide FAQ -> excluded from public landingContent
        $this->actingAs($admin)
            ->patch("/admin/faqs/{$newIdx}/toggle")
            ->assertRedirect();

        $publicQuestions = array_column(SiteSettings::getLandingContent()['faqs'], 'question');
        $this->assertNotContains('Do you offer COD & bKash?', $publicQuestions);

        // Delete FAQ
        $this->actingAs($admin)
            ->delete("/admin/faqs/{$newIdx}")
            ->assertRedirect();

        $allQuestions = array_column(SiteSettings::getAllFaqs(), 'question');
        $this->assertNotContains('Do you offer COD & bKash?', $allQuestions);
    }

    public function test_customers_submit_reviews_and_super_admin_moderates_them(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);

        // Customer cannot access admin reviews moderation
        $this->actingAs($customer)->get('/admin/reviews')->assertForbidden();

        // Customer submits a review for a service booking
        $this->actingAs($customer)
            ->post('/reviews', [
                'customer_name' => $customer->name,
                'service_or_item' => 'Dent & Paint — Toyota Axio',
                'rating' => 5,
                'comment' => 'Awesome factory gloss paint finish!',
                'reference_type' => 'booking',
                'reference_id' => 101,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('customer_reviews', [
            'user_id' => $customer->id,
            'reference_type' => 'booking',
            'reference_id' => 101,
            'is_approved' => false,
        ]);

        // Duplicate review for the same booking is rejected
        $this->actingAs($customer)
            ->post('/reviews', [
                'customer_name' => $customer->name,
                'service_or_item' => 'Dent & Paint — Toyota Axio',
                'rating' => 4,
                'comment' => 'Trying to submit twice.',
                'reference_type' => 'booking',
                'reference_id' => 101,
            ])
            ->assertSessionHasErrors('comment');

        $review = CustomerReview::where('reference_id', 101)->firstOrFail();

        // Unapproved review is NOT visible on public homepage
        $publicCommentsBefore = array_column(SiteSettings::getLandingContent()['reviews'], 'comment');
        $this->assertNotContains('Awesome factory gloss paint finish!', $publicCommentsBefore);

        // Super Admin views moderation page & approves review
        $this->actingAs($admin)
            ->get('/admin/reviews')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/reviews', false)
                ->has('reviews')
            );

        $this->actingAs($admin)
            ->patch("/admin/reviews/{$review->id}/toggle")
            ->assertRedirect();

        $this->assertTrue($review->fresh()->is_approved);

        // Now approved review IS visible on public homepage
        $publicCommentsAfter = array_column(SiteSettings::getLandingContent()['reviews'], 'comment');
        $this->assertContains('Awesome factory gloss paint finish!', $publicCommentsAfter);

        // Super Admin deletes review
        $this->actingAs($admin)
            ->delete("/admin/reviews/{$review->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('customer_reviews', ['id' => $review->id]);
    }

    public function test_phase1_pos_expenses_and_profit_loss_automation(): void
    {
        $this->seed(ProductSeeder::class);

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);

        // Staff without manage_pos_accounts is forbidden
        $this->actingAs($staff)->get('/admin/pos')->assertForbidden();
        $this->actingAs($staff)->get('/admin/expenses')->assertForbidden();
        $this->actingAs($staff)->get('/admin/profit-loss')->assertForbidden();

        // Set cost_price = 3000 on Engine Oil (selling price = 4200, stock_qty = 10+)
        $product = Product::where('slug', 'toyota-genuine-engine-oil-0w20')->firstOrFail();
        $product->update(['cost_price' => 3000, 'stock_qty' => 10]);

        // Complete a POS sale of 2 units at 4200 with 400 discount => total = 8000, cost = 6000
        $this->actingAs($admin)
            ->post('/admin/pos', [
                'customer_name' => 'Walk-in Rahim',
                'customer_phone' => '01711000999',
                'discount' => 400,
                'paid_amount' => 8000,
                'payment_method' => 'cash',
                'items' => [
                    [
                        'product_id' => $product->id,
                        'item_name' => $product->name,
                        'unit_price' => 4200,
                        'quantity' => 2,
                    ],
                ],
            ])
            ->assertRedirect();

        $this->assertSame(8, $product->fresh()->stock_qty);

        $invoice = PosInvoice::latest('id')->firstOrFail();
        $this->assertSame(8000, $invoice->total_amount);
        $this->assertSame('paid', $invoice->payment_status);

        // Record a daily expense of 500
        $this->actingAs($admin)
            ->post('/admin/expenses', [
                'title' => 'Workshop Electricity Bill',
                'category' => 'utility',
                'amount' => 500,
                'expense_date' => now()->toDateString(),
            ])
            ->assertRedirect();

        // Profit & Loss => revenue 8000, cost 6000, grossProfit 2000, expenses 500, netProfit 1500
        $this->actingAs($admin)
            ->get('/admin/profit-loss?range=today')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/profit-loss', false)
                ->where('report.totalRevenue', 8000)
                ->where('report.totalProductCost', 6000)
                ->where('report.totalExpenses', 500)
                ->where('report.netProfit', 1500)
            );

        // Deleting POS invoice restores stock back to 10
        $this->actingAs($admin)
            ->delete("/admin/pos/{$invoice->id}")
            ->assertRedirect();

        $this->assertSame(10, $product->fresh()->stock_qty);
    }

    public function test_phase2_to_5_job_cards_suppliers_rent_expenses_and_attendance(): void
    {
        $this->seed(ProductSeeder::class);

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $staff = User::factory()->create(['role' => UserRole::Staff->value]);
        $product = Product::where('slug', 'toyota-genuine-engine-oil-0w20')->firstOrFail();
        $product->update(['cost_price' => 3000, 'stock_qty' => 10]);

        // Phase 2: Create Job Card with 1 unit of Engine Oil => stock becomes 9
        $this->actingAs($admin)
            ->post('/admin/job-cards', [
                'vehicle_number' => 'Dhaka Metro-Ga-12-3456',
                'vehicle_model' => 'Toyota Axio 2019',
                'customer_name' => 'Kamal Hossain',
                'customer_phone' => '01712345678',
                'assigned_mechanic_id' => $staff->id,
                'service_charge' => 1500,
                'discount' => 0,
                'paid_amount' => 5700,
                'items' => [
                    [
                        'product_id' => $product->id,
                        'item_name' => $product->name,
                        'unit_price' => 4200,
                        'quantity' => 1,
                    ],
                ],
            ])
            ->assertRedirect();

        $this->assertSame(9, $product->fresh()->stock_qty);
        $jobCard = JobCard::latest('id')->firstOrFail();
        $this->assertSame(5700, $jobCard->total_amount);

        // Update stage to ready
        $this->actingAs($admin)
            ->put("/admin/job-cards/{$jobCard->id}", ['stage' => 'ready'])
            ->assertRedirect();
        $this->assertSame('ready', $jobCard->fresh()->stage);

        // Phase 3: Add Supplier & record Stock Purchase (+5 units @ 3100 cost) => stock becomes 14, cost_price becomes 3100
        $this->actingAs($admin)
            ->post('/admin/suppliers', [
                'name' => 'Dhaka Auto Parts',
                'phone' => '01811223344',
            ])
            ->assertRedirect();

        $supplier = Supplier::latest('id')->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/suppliers/purchases', [
                'supplier_id' => $supplier->id,
                'purchase_date' => now()->toDateString(),
                'paid_amount' => 15500,
                'items' => [
                    [
                        'product_id' => $product->id,
                        'quantity' => 5,
                        'unit_cost' => 3100,
                    ],
                ],
            ])
            ->assertRedirect();

        $this->assertSame(14, $product->fresh()->stock_qty);
        $this->assertSame(3100, $product->fresh()->cost_price);

        // Phase 4: Rent Car trip with fuel/toll/allowance
        $car = RentCar::firstOrFail();
        $this->actingAs($admin)
            ->post('/admin/rent-bookings', [
                'rent_car_id' => $car->id,
                'from_location' => 'Gazipur',
                'to_location' => 'Dhaka Airport',
                'trip_type' => 'one_way',
                'fare_amount' => 3000,
                'fuel_cost' => 800,
                'toll_cost' => 200,
                'driver_allowance' => 300,
                'customer_name' => 'Trip Client',
                'customer_phone' => '01911223344',
                'trip_status' => 'completed',
                'payment_status' => 'paid',
            ])
            ->assertRedirect();

        // Phase 5: Staff Attendance & Wage
        $this->actingAs($admin)
            ->post('/admin/attendance', [
                'user_id' => $staff->id,
                'attendance_date' => now()->toDateString(),
                'status' => 'present',
                'daily_wage' => 700,
                'commission_amount' => 200,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('staff_attendances', [
            'user_id' => $staff->id,
            'status' => 'present',
            'daily_wage' => 700,
            'commission_amount' => 200,
        ]);

        // Verify Profit & Loss reflects Job Card (5700) + Rent Paid (3000) - Product Cost (3000) - Rent Trip Expenses (1300) = 4400
        $this->actingAs($admin)
            ->get('/admin/profit-loss?range=today')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/profit-loss', false)
                ->where('report.totalRevenue', 8700)
                ->where('report.totalProductCost', 3000)
                ->where('report.totalExpenses', 1300)
                ->where('report.netProfit', 4400)
            );
    }

    public function test_permission_scoped_notifications_clear_on_view_and_low_stock_dashboard_alert(): void
    {
        $this->seed(ProductSeeder::class);

        $staff = User::factory()->create(['role' => UserRole::Staff->value]);

        // Grant staff only manage_products (and revoke manage_bookings / view_all_bookings)
        RolePermission::updateOrCreate(
            ['role' => UserRole::Staff->value, 'permission' => 'manage_products'],
            ['granted' => true],
        );
        RolePermission::updateOrCreate(
            ['role' => UserRole::Staff->value, 'permission' => 'manage_bookings'],
            ['granted' => false],
        );
        RolePermission::updateOrCreate(
            ['role' => UserRole::Staff->value, 'permission' => 'view_all_bookings'],
            ['granted' => false],
        );
        RolePermission::updateOrCreate(
            ['role' => UserRole::Staff->value, 'permission' => 'manage_rent_cars'],
            ['granted' => false],
        );

        $product = Product::query()->firstOrFail();
        $product->update(['stock_qty' => 2]);

        // Create a pending product order and a pending workshop booking
        ProductOrder::create([
            'order_code' => 'ORD-TEST-001',
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price' => $product->price,
            'quantity' => 1,
            'total_amount' => $product->price,
            'customer_name' => 'Order Buyer',
            'customer_phone' => '01711112222',
            'delivery_address' => 'Gazipur',
            'payment_method' => 'cod',
            'payment_status' => 'unpaid',
            'order_status' => 'pending',
        ]);

        Booking::create([
            'reference_code' => 'BSM-NOTIF-1',
            'division' => 'workshop',
            'service_or_vehicle' => 'Dent Repair',
            'full_name' => 'Workshop Client',
            'phone' => '01811112222',
            'status' => 'pending',
        ]);

        // Staff sees orders=1 and lowStock>=1 on dashboard, but bookings=0 (no permission)
        $this->actingAs($staff)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard', false)
                ->where('adminNotifications.counts.orders', 1)
                ->where('adminNotifications.counts.bookings', 0)
                ->where('adminNotifications.counts.rentBookings', 0)
                ->where('adminNotifications.counts.lowStock', fn ($count) => $count >= 1)
                ->where('lowStockProducts', fn ($items) => count($items) >= 1)
            );

        // Visiting /admin/product-orders clears the 'orders' notification for this staff user
        $this->actingAs($staff)
            ->get('/admin/product-orders')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/product-orders', false)
                ->where('adminNotifications.counts.orders', 0)
            );
    }

    public function test_public_booking_links_customer_account_and_triggers_admin_notification(): void
    {
        $customer = User::factory()->create([
            'role' => UserRole::Customer->value,
            'phone' => '+880 1700-000000',
        ]);
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);

        // Logged-in customer submits a HiAce Van rental booking even with a different phone format
        $this->actingAs($customer)
            ->post('/bookings', [
                'division' => 'rental',
                'service_or_vehicle' => 'HiAce Van',
                'full_name' => $customer->name,
                'phone' => '01911223344',
                'vehicle_model_or_pickup' => 'Gazipur to Dhaka Airport',
                'preferred_date' => now()->addDay()->toDateString(),
            ])
            ->assertRedirect()
            ->assertSessionHas('bookingSuccess.service_or_vehicle', 'HiAce Van');

        // Customer immediately sees the booking on /my-account via user_id
        $this->actingAs($customer)
            ->get('/my-account')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/account', false)
                ->where('bookings', fn ($items) => count($items) === 1)
                ->where('rentBookings', fn ($items) => count($items) === 1)
            );

        // Rental booking also appears in /admin/rent-bookings
        $this->assertDatabaseHas('rent_car_bookings', [
            'customer_name' => $customer->name,
            'customer_phone' => '01911223344',
            'from_location' => 'Gazipur',
            'to_location' => 'Dhaka Airport',
            'trip_status' => 'pending',
        ]);

        // Super Admin sees the new booking notification and can clear it
        $this->actingAs($admin)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('adminNotifications.counts.bookings', fn ($c) => $c >= 1)
            );

        $this->actingAs($admin)
            ->post('/admin/notifications/seen', ['category' => 'bookings'])
            ->assertRedirect();

        $this->actingAs($admin)
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('adminNotifications.counts.bookings', 0)
            );
    }

    public function test_super_admin_email_verification_toggle_google_oauth_and_transactional_emails(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $unverifiedCustomer = User::factory()->unverified()->create([
            'role' => UserRole::Customer->value,
        ]);

        // 1. Default ON -> unverified customer redirected to verify-email
        $this->actingAs($unverifiedCustomer)
            ->get('/my-account')
            ->assertRedirect(route('verification.notice'));

        // 2. Super Admin turns OFF email verification
        $this->actingAs($admin)
            ->patch('/admin/site-settings/email-verification', ['enabled' => false])
            ->assertRedirect();

        // Now unverified customer can access /my-account
        $this->actingAs($unverifiedCustomer)
            ->get('/my-account')
            ->assertOk();

        // Turn it back ON
        $this->actingAs($admin)
            ->patch('/admin/site-settings/email-verification', ['enabled' => true])
            ->assertRedirect();

        // 3. Google OAuth callback creates a verified customer (as guest)
        auth()->logout();
        $abstractUser = \Mockery::mock(\Laravel\Socialite\Two\User::class);
        $abstractUser->shouldReceive('getId')->andReturn('google-uid-12345');
        $abstractUser->shouldReceive('getEmail')->andReturn('google.user@example.com');
        $abstractUser->shouldReceive('getName')->andReturn('Google Customer');
        $abstractUser->shouldReceive('getAvatar')->andReturn('https://example.com/avatar.jpg');

        Socialite::shouldReceive('driver')
            ->with('google')
            ->andReturnSelf();
        Socialite::shouldReceive('user')
            ->andReturn($abstractUser);

        $this->get('/auth/google/callback')
            ->assertRedirect();

        $googleUser = User::where('email', 'google.user@example.com')->firstOrFail();
        $this->assertSame('google-uid-12345', $googleUser->google_id);
        $this->assertNotNull($googleUser->email_verified_at);

        // 4. Booking confirmation email is sent
        $this->actingAs($googleUser)
            ->post('/bookings', [
                'division' => 'workshop',
                'service_or_vehicle' => 'Dent Repair',
                'full_name' => $googleUser->name,
                'phone' => '01712345678',
                'email' => $googleUser->email,
            ])
            ->assertRedirect();

        Notification::assertSentOnDemand(
            BookingConfirmationMail::class,
        );
    }

    public function test_one_click_booking_assignment_updates_customer_account_and_sends_stage_email(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $mechanic = User::factory()->create(['role' => UserRole::Staff->value, 'name' => 'Master Mechanic']);
        $customer = User::factory()->create([
            'role' => UserRole::Customer->value,
            'phone' => '+880 1700-000000',
        ]);

        // Customer books a workshop service
        $this->actingAs($customer)
            ->post('/bookings', [
                'division' => 'workshop',
                'service_or_vehicle' => 'Engine Diagnostics & Tuning',
                'full_name' => $customer->name,
                'phone' => '01988776655',
                'email' => $customer->email,
                'vehicle_model_or_pickup' => 'Toyota Axio 2018',
            ])
            ->assertRedirect();

        $booking = Booking::latest('id')->firstOrFail();

        // Admin 1-click assigns the booking to the mechanic
        $this->actingAs($admin)
            ->post("/admin/bookings/{$booking->id}/assign", [
                'assigned_mechanic_id' => $mechanic->id,
                'vehicle_number' => 'DHA-GA-15-9900',
                'service_charge' => 1500,
                'estimated_delivery' => 'Tomorrow 4 PM',
            ])
            ->assertRedirect();

        $booking->refresh();
        $this->assertSame('confirmed', $booking->status);

        $jobCard = JobCard::where('booking_id', $booking->id)->firstOrFail();
        $this->assertSame($mechanic->id, $jobCard->assigned_mechanic_id);
        $this->assertSame('inspection', $jobCard->stage);

        // No stage email sent on assignment or intermediate 'working' stage
        Notification::assertNotSentTo(
            new AnonymousNotifiable,
            JobCardStageMail::class,
        );

        // Customer sees the live Job Card on /my-account even though phone differed
        $this->actingAs($customer)
            ->get('/my-account')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/account', false)
                ->where('jobCards.0.jobCode', $jobCard->job_code)
                ->where('jobCards.0.mechanicName', 'Master Mechanic')
                ->where('jobCards.0.stage', 'inspection')
            );

        // Intermediate stage ('working') does NOT send email
        $this->actingAs($mechanic)
            ->put("/admin/job-cards/{$jobCard->id}", ['stage' => 'working'])
            ->assertRedirect();

        Notification::assertNothingSentTo($customer);

        // Mechanic marks job 'ready' (done) -> sends completion email to customer
        $this->actingAs($mechanic)
            ->put("/admin/job-cards/{$jobCard->id}", ['stage' => 'ready'])
            ->assertRedirect();

        $this->assertSame('ready', $jobCard->fresh()->stage);

        Notification::assertSentOnDemand(
            JobCardStageMail::class,
        );
    }
}
