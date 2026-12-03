<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\CustomerReview;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\JobCard;
use App\Models\ProductOrder;
use App\Models\RentCarBooking;
use App\Models\User;
use App\Services\AdminSidebarCounts;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SidebarCountsTest extends TestCase
{
    use RefreshDatabase;

    public function createApplication()
    {
        $app = parent::createApplication();
        $connection = $app['config']->get('database.default');
        $database = $app['config']->get("database.connections.{$connection}.database");
        $expected = getenv('COUNT_TEST_DATABASE');
        if (($expected && $database !== $expected) || (! $expected && $database !== ':memory:' && ! preg_match('/(_test(?:ing)?$|^codex_counts_test_)/', (string) $database))) {
            throw new \LogicException('Count tests require a separate test database.');
        }

        return $app;
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function order(string $status, string $code): ProductOrder
    {
        return ProductOrder::create(['order_code' => $code, 'product_name' => 'Test filter', 'unit_price' => 100, 'quantity' => 1, 'total_amount' => 100, 'customer_name' => 'Test customer', 'customer_phone' => '01700000000', 'order_status' => $status]);
    }

    public function test_pending_orders_remain_visible_after_the_orders_page_marks_notifications_seen(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);
        $pending = $this->order('pending', 'PENDING-1');
        $this->order('confirmed', 'CONFIRMED-1');
        $this->order('cancelled', 'CANCELLED-1');
        $this->actingAs($admin)->get('/admin/product-orders')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('sidebarCounts.orders', 1)->where('adminNotifications.counts.orders', 0));

        $pending->update(['order_status' => 'confirmed']);
        $this->get('/admin/product-orders')->assertInertia(fn (Assert $page) => $page->where('sidebarCounts.orders', 0));
    }

    public function test_only_pending_bookings_inspections_and_unapproved_reviews_are_counted(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);
        foreach (['pending', 'confirmed'] as $i => $status) {
            Booking::create(['reference_code' => 'BOOK-'.$i, 'division' => 'workshop', 'service_or_vehicle' => 'Paint', 'full_name' => 'Test customer', 'phone' => '01700000000', 'status' => $status]);
            RentCarBooking::create(['reference_code' => 'RENT-'.$i, 'car_name' => 'Test car', 'from_location' => 'Gazipur', 'to_location' => 'Dhaka', 'customer_name' => 'Test customer', 'customer_phone' => '01700000000', 'trip_status' => $status]);
            JobCard::create(['job_code' => 'JOB-'.$i, 'vehicle_number' => 'TEST-'.$i, 'vehicle_model' => 'Test vehicle', 'customer_name' => 'Test customer', 'customer_phone' => '01700000000', 'stage' => $i === 0 ? 'inspection' : 'working']);
            CustomerReview::create(['customer_name' => 'Test customer', 'service_or_item' => 'Paint', 'rating' => 5, 'comment' => 'Test review', 'is_approved' => $i !== 0]);
        }
        $counts = app(AdminSidebarCounts::class)->forUser($admin, []);
        $this->assertSame(1, $counts['bookings']);
        $this->assertSame(1, $counts['rentBookings']);
        $this->assertSame(1, $counts['jobCards']);
        $this->assertSame(1, $counts['reviews']);
    }

    public function test_permission_scoping_does_not_expose_other_teams_counts(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $customer = User::factory()->create(['role' => UserRole::Customer]);
        $this->order('pending', 'PRIVATE-ORDER');
        $service = app(AdminSidebarCounts::class);
        $this->assertNull($service->forUser(null, []));
        $this->assertNull($service->forUser($customer, ['manage_products' => true]));
        $this->assertSame(0, array_sum($service->forUser($staff, [])));
        $counts = $service->forUser($staff, ['manage_products' => true]);
        $this->assertSame(1, $counts['orders']);
        $this->assertSame(0, $counts['employeeLeaves']);
        $this->assertSame(0, $counts['reviews']);
        $this->assertSame(0, $counts['rentBookings']);
    }

    public function test_employee_status_totals_span_all_pages_and_respect_search_month_and_selection(): void
    {
        $admin = User::factory()->create(['role' => UserRole::SuperAdmin]);
        $employee = Employee::create(['name' => 'Alpha Mechanic', 'joined_on' => '2026-01-01']);
        $other = Employee::create(['name' => 'Beta Mechanic', 'joined_on' => '2026-01-01']);
        for ($i = 0; $i < 28; $i++) {
            EmployeeLeave::create(['employee_id' => $employee->id, 'type' => 'casual', 'starts_on' => '2026-12-01', 'ends_on' => '2026-12-01', 'days' => 1, 'status' => 'pending', 'reason' => 'Test request']);
        }
        foreach ([[$employee, 'approved', '2026-12-02'], [$employee, 'pending', '2026-11-02'], [$other, 'pending', '2026-12-02']] as [$person, $status, $date]) {
            EmployeeLeave::create(['employee_id' => $person->id, 'type' => 'casual', 'starts_on' => $date, 'ends_on' => $date, 'days' => 1, 'status' => $status, 'reason' => 'Test request']);
        }
        $this->actingAs($admin)->get('/admin/employees?tab=leave&month=2026-12&status=pending&q=Alpha')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->has('rows.data', 25)->where('rows.total', 28)
            ->where('filterCounts.leave.all', 29)->where('filterCounts.leave.pending', 28)->where('filterCounts.leave.approved', 1)
            ->where('filterCounts.employees.all', 1)->where('sidebarCounts.employeeLeaves', 30));
        $this->get('/admin/employees?tab=leave&month=2026-12&status=approved&employee_id='.$employee->id)->assertInertia(fn (Assert $page) => $page
            ->where('rows.total', 1)->where('filterCounts.leave.pending', 28)->where('filterCounts.leave.approved', 1));
    }
}
