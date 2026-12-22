<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\EmailOtp;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\RentCar;
use App\Models\RentCarBooking;
use App\Models\User;
use App\Services\AuthenticationSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookingAuthAndTrackingTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_submit_bookings_without_logging_in(): void
    {
        $this->post('/bookings', [
            'division' => 'rental',
            'service_or_vehicle' => 'Private Car',
            'full_name' => 'Guest User',
            'phone' => '01711111111',
        ])->assertRedirect('/login');

        $this->post('/rent-car/bookings', [
            'car_name' => 'Toyota Premio',
            'from_location' => 'Porabari Bazar, Gazipur',
            'to_location' => 'Dhaka Airport',
            'trip_type' => 'one_way',
            'customer_name' => 'Guest User',
            'customer_phone' => '01711111111',
        ])->assertRedirect('/login');

        $this->assertDatabaseCount('bookings', 0);
        $this->assertDatabaseCount('rent_car_bookings', 0);
    }

    public function test_login_from_booking_redirect_returns_customer_back_to_booking_page(): void
    {
        $customer = User::factory()->create([
            'role' => UserRole::Customer->value,
            'phone' => null,
        ]);

        // Visiting /login with booking redirect stores intended URL and renders booking banner props
        $this->get('/login?redirect=/rent-car&booking=1')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/login', false)
                ->where('redirectTo', '/rent-car')
                ->where('bookingIntent', true)
            );

        // Logging in sends customer straight back to /rent-car
        $this->post('/login', [
            'email' => $customer->email,
            'password' => 'password',
        ])->assertRedirect('/rent-car');

        // Booking succeeds and backfills empty user phone
        $this->post('/bookings', [
            'division' => 'workshop',
            'service_or_vehicle' => 'Engine Diagnostics',
            'full_name' => $customer->name,
            'phone' => '01819223344',
        ])
            ->assertRedirect()
            ->assertSessionHas('bookingSuccess.status', 'pending');

        $this->assertSame('01819223344', $customer->fresh()->phone);
    }

    public function test_register_and_otp_from_booking_redirect_returns_to_booking_page(): void
    {
        Notification::fake();
        AuthenticationSettings::setEmailVerificationEnabled(true);

        $this->get('/register?redirect=/services&booking=1')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/register', false)
                ->where('redirectTo', '/services')
                ->where('bookingIntent', true)
            );

        $this->post('/register', [
            'name' => 'Rahim Customer',
            'email' => 'rahim@example.com',
            'phone' => '01712345678',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ])->assertRedirect(route('verification.notice', absolute: false));

        $code = EmailOtp::issue('rahim@example.com', 'verify_email');

        $this->post('/verify-email/otp', ['otp' => $code])
            ->assertRedirect('/services');
    }

    public function test_admin_status_updates_sync_to_customer_tracker_and_owner_can_cancel_pending(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);
        $otherCustomer = User::factory()->create(['role' => UserRole::Customer->value]);

        $this->actingAs($customer)->post('/bookings', [
            'division' => 'rental',
            'service_or_vehicle' => 'Private Car',
            'full_name' => $customer->name,
            'phone' => '01799001122',
            'vehicle_model_or_pickup' => 'Porabari Bazar to Uttara',
        ])->assertRedirect();

        $booking = Booking::firstOrFail();
        $rentBooking = RentCarBooking::where('reference_code', $booking->reference_code)->firstOrFail();

        // Another customer cannot cancel it
        $this->actingAs($otherCustomer)
            ->patch("/my-account/rent-bookings/{$rentBooking->id}/cancel")
            ->assertForbidden();

        // Admin moves trip to confirmed -> syncs Booking status too
        $this->actingAs($admin)
            ->put("/admin/rent-bookings/{$rentBooking->id}", ['trip_status' => 'confirmed'])
            ->assertRedirect();

        $this->assertSame('confirmed', $booking->fresh()->status);
        $this->assertSame('confirmed', $rentBooking->fresh()->trip_status);

        // Once confirmed, customer cannot self-cancel
        $this->actingAs($customer)
            ->patch("/my-account/rent-bookings/{$rentBooking->id}/cancel")
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertSame('confirmed', $rentBooking->fresh()->trip_status);

        // Pending workshop booking can be cancelled by its owner
        $this->actingAs($customer)->post('/bookings', [
            'division' => 'workshop',
            'service_or_vehicle' => 'Car Wash & Detailing',
            'full_name' => $customer->name,
            'phone' => '01799001122',
        ])->assertRedirect();

        $workshopBooking = Booking::latest('id')->firstOrFail();

        $this->actingAs($customer)
            ->patch("/my-account/bookings/{$workshopBooking->id}/cancel")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertSame('cancelled', $workshopBooking->fresh()->status);

        // Customer account renders highlightRef cleanly
        $this->actingAs($customer)
            ->get("/my-account?tab=rentals&highlight={$booking->reference_code}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/account', false)
                ->where('highlightRef', $booking->reference_code)
                ->where('initialTab', 'rentals')
            );
    }

    public function test_rent_car_booking_returns_structured_tracking_payload_and_driver_details(): void
    {
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);
        $car = RentCar::create([
            'slug' => 'toyota-premio-vip',
            'category' => 'Private Car',
            'seat_group' => '4',
            'models' => 'Toyota Premio VIP',
            'passengers' => '4 Passengers',
            'luggage' => '3 Suitcases',
            'description' => 'Executive sedan',
            'driver_name' => 'Md. Kamal',
            'driver_phone' => '01755443322',
            'is_active' => true,
        ]);

        $this->actingAs($customer)
            ->post('/rent-car/bookings', [
                'rent_car_id' => $car->id,
                'car_name' => $car->models,
                'from_location' => 'Porabari Bazar',
                'to_location' => 'Dhaka Airport',
                'trip_type' => 'one_way',
                'fare_amount' => 2500,
                'customer_name' => $customer->name,
                'customer_phone' => '01722334455',
            ])
            ->assertRedirect()
            ->assertSessionHas('rentBookingSuccess.car_name', 'Toyota Premio VIP')
            ->assertSessionHas('rentBookingSuccess.trip_status', 'pending');

        $this->actingAs($customer)
            ->get('/my-account?tab=rentals')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/account', false)
                ->where('rentBookings.0.driverName', 'Md. Kamal')
                ->where('rentBookings.0.driverPhone', '01755443322')
            );
    }

    public function test_guests_cannot_submit_product_orders_without_logging_in(): void
    {
        $product = Product::create([
            'slug' => 'mobil-1-synthetic-5w30',
            'sku' => 'SKU-MOB-5W30',
            'name' => 'Mobil 1 Synthetic 5W-30',
            'category' => 'Engine Oil',
            'brand' => 'Mobil 1',
            'item_type' => 'part',
            'price' => 4800,
            'cost_price' => 3900,
            'stock_qty' => 10,
            'stock_status' => 'In Stock',
            'short_desc' => 'Full synthetic 5W-30 engine oil.',
            'description' => 'Factory-sealed Mobil 1 synthetic motor oil for modern engines.',
            'is_active' => true,
        ]);

        $this->post('/products/orders', [
            'product_id' => $product->id,
            'quantity' => 1,
            'customer_name' => 'Guest Buyer',
            'customer_phone' => '01711111111',
            'delivery_address' => 'Porabari Bazar, Gazipur',
            'payment_method' => 'cod',
        ])->assertRedirect('/login');

        $this->assertDatabaseCount('product_orders', 0);
        $this->assertSame(10, $product->fresh()->stock_qty);
    }

    public function test_product_order_login_redirect_tracking_and_customer_cancellation(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $customer = User::factory()->create([
            'role' => UserRole::Customer->value,
            'phone' => null,
        ]);
        $otherCustomer = User::factory()->create(['role' => UserRole::Customer->value]);

        $product = Product::create([
            'slug' => 'denso-iridium-spark-plug',
            'sku' => 'SKU-DENSO-IR',
            'name' => 'Denso Iridium Spark Plug Set',
            'category' => 'Engine Parts',
            'brand' => 'Denso Japan',
            'item_type' => 'part',
            'price' => 3200,
            'cost_price' => 2500,
            'stock_qty' => 6,
            'stock_status' => 'In Stock',
            'short_desc' => 'Genuine Denso Iridium spark plug set.',
            'description' => 'Long-life Denso Iridium spark plugs for Japanese petrol and hybrid vehicles.',
            'is_active' => true,
        ]);

        // Visiting /login from product page preserves redirect and banner state
        $this->get("/login?redirect=/products/{$product->slug}&booking=1")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/login', false)
                ->where('redirectTo', "/products/{$product->slug}")
                ->where('bookingIntent', true)
            );

        // Logging in returns directly to the product page
        $this->post('/login', [
            'email' => $customer->email,
            'password' => 'password',
        ])->assertRedirect("/products/{$product->slug}");

        // Authenticated checkout creates order, backfills phone, decrements stock, and flashes trackUrl
        $this->post('/products/orders', [
            'product_id' => $product->id,
            'quantity' => 2,
            'customer_name' => $customer->name,
            'customer_phone' => '01788990011',
            'delivery_address' => 'Joydebpur, Gazipur',
            'payment_method' => 'cod',
        ])
            ->assertRedirect()
            ->assertSessionHas('orderSuccess.orderStatus', 'pending');

        $order = ProductOrder::firstOrFail();
        $this->assertSame($customer->id, (int) $order->user_id);
        $this->assertSame('01788990011', $customer->fresh()->phone);
        $this->assertSame(4, $product->fresh()->stock_qty);

        // Live order tracker opens on Orders tab with highlightRef
        $this->actingAs($customer)
            ->get("/my-account?tab=orders&highlight={$order->order_code}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/account', false)
                ->where('initialTab', 'orders')
                ->where('highlightRef', $order->order_code)
                ->where('productOrders.0.orderCode', $order->order_code)
                ->where('productOrders.0.orderStatus', 'pending')
            );

        // Another customer cannot cancel this order
        $this->actingAs($otherCustomer)
            ->patch("/my-account/orders/{$order->id}/cancel")
            ->assertForbidden();

        // Owner cancels pending order -> marks cancelled and restores stock
        $this->actingAs($customer)
            ->patch("/my-account/orders/{$order->id}/cancel")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertSame('cancelled', $order->fresh()->order_status);
        $this->assertSame(6, $product->fresh()->stock_qty);

        // Confirmed orders cannot be self-cancelled by customer
        $this->actingAs($customer)->post('/products/orders', [
            'product_id' => $product->id,
            'quantity' => 1,
            'customer_name' => $customer->name,
            'customer_phone' => '01788990011',
            'delivery_address' => 'Joydebpur, Gazipur',
            'payment_method' => 'cod',
        ])->assertRedirect();

        $secondOrder = ProductOrder::latest('id')->firstOrFail();

        $this->actingAs($admin)
            ->put("/admin/products/orders/{$secondOrder->id}", ['order_status' => 'confirmed'])
            ->assertRedirect();

        $this->actingAs($customer)
            ->patch("/my-account/orders/{$secondOrder->id}/cancel")
            ->assertRedirect()
            ->assertSessionHas('error');

        $this->assertSame('confirmed', $secondOrder->fresh()->order_status);
    }

    public function test_multi_item_cart_checkout_creates_single_order_and_syncs_stock_for_all_items(): void
    {
        Notification::fake();

        $admin = User::factory()->create(['role' => UserRole::SuperAdmin->value]);
        $customer = User::factory()->create(['role' => UserRole::Customer->value]);

        $oil = Product::create([
            'slug' => 'toyota-0w20-cart-test',
            'sku' => 'SKU-CART-OIL',
            'name' => 'Toyota Genuine 0W-20 Oil',
            'category' => 'Engine Oil',
            'brand' => 'Toyota',
            'item_type' => 'part',
            'price' => 4200,
            'cost_price' => 3400,
            'stock_qty' => 8,
            'stock_status' => 'In Stock',
            'short_desc' => 'Synthetic 0W-20 motor oil.',
            'description' => 'Factory-sealed Toyota 0W-20 full synthetic motor oil.',
            'is_active' => true,
        ]);

        $pads = Product::create([
            'slug' => 'akebono-brake-pads-cart-test',
            'sku' => 'SKU-CART-PADS',
            'name' => 'Akebono Ceramic Brake Pads',
            'category' => 'Braking System',
            'brand' => 'Akebono',
            'item_type' => 'part',
            'price' => 3500,
            'cost_price' => 2800,
            'stock_qty' => 5,
            'stock_status' => 'Limited Stock',
            'short_desc' => 'Low-dust ceramic front brake pads.',
            'description' => 'Genuine Japanese Akebono ceramic front brake pads.',
            'is_active' => true,
        ]);

        // Atomic validation: if any cart item exceeds stock, no order or stock deduction happens
        $this->actingAs($customer)
            ->post('/products/orders', [
                'items' => [
                    ['product_id' => $oil->id, 'quantity' => 2],
                    ['product_id' => $pads->id, 'quantity' => 99],
                ],
                'customer_name' => $customer->name,
                'customer_phone' => '01755667788',
                'delivery_address' => 'Porabari Bazar, Gazipur',
                'payment_method' => 'cod',
            ])
            ->assertSessionHasErrors('items');

        $this->assertDatabaseCount('product_orders', 0);
        $this->assertDatabaseCount('product_order_items', 0);
        $this->assertSame(8, $oil->fresh()->stock_qty);
        $this->assertSame(5, $pads->fresh()->stock_qty);

        // Multi-item cart checkout creates 1 ProductOrder + 2 ProductOrderItems and deducts both stocks
        $this->actingAs($customer)
            ->post('/products/orders', [
                'items' => [
                    ['product_id' => $oil->id, 'quantity' => 2],
                    ['product_id' => $pads->id, 'quantity' => 1],
                ],
                'customer_name' => $customer->name,
                'customer_phone' => '01755667788',
                'delivery_address' => 'Porabari Bazar, Gazipur',
                'payment_method' => 'cod',
            ])
            ->assertRedirect()
            ->assertSessionHas('orderSuccess.itemCount', 2)
            ->assertSessionHas('orderSuccess.quantity', 3)
            ->assertSessionHas('orderSuccess.totalAmount', 11900);

        $order = ProductOrder::with('items')->firstOrFail();
        $this->assertCount(2, $order->items);
        $this->assertSame(11900, (int) $order->total_amount);
        $this->assertSame(6, $oil->fresh()->stock_qty);
        $this->assertSame(4, $pads->fresh()->stock_qty);

        // My Account Orders tab displays all items in the multi-item order
        $this->actingAs($customer)
            ->get("/my-account?tab=orders&highlight={$order->order_code}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('customer/account', false)
                ->where('productOrders.0.orderCode', $order->order_code)
                ->has('productOrders.0.items', 2)
            );

        // Customer cancelling the pending cart order restores stock for ALL items
        $this->actingAs($customer)
            ->patch("/my-account/orders/{$order->id}/cancel")
            ->assertRedirect()
            ->assertSessionHas('success');

        $this->assertSame('cancelled', $order->fresh()->order_status);
        $this->assertSame(8, $oil->fresh()->stock_qty);
        $this->assertSame(5, $pads->fresh()->stock_qty);

        // Admin re-activating the cancelled cart order re-deducts stock for ALL items
        $this->actingAs($admin)
            ->put("/admin/products/orders/{$order->id}", ['order_status' => 'confirmed'])
            ->assertRedirect();

        $this->assertSame('confirmed', $order->fresh()->order_status);
        $this->assertSame(6, $oil->fresh()->stock_qty);
        $this->assertSame(4, $pads->fresh()->stock_qty);
    }
}
