<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\Expense;
use App\Models\JobCard;
use App\Models\PosInvoice;
use App\Models\ProductOrder;
use App\Models\RentCarBooking;
use App\Models\RolePermission;
use App\Models\StockPurchase;
use App\Models\User;
use App\Services\BusinessAnalytics;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BusinessAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->travelTo(now()->setDate(2026, 12, 4)->setTime(12, 0));
    }

    private function order(array $attributes = []): ProductOrder
    {
        return ProductOrder::create($attributes + ['order_code' => 'ORD-'.ProductOrder::count(), 'product_name' => 'Test part', 'unit_price' => 1000, 'cost_price' => 200, 'quantity' => 1, 'total_amount' => 1000, 'paid_amount' => 300, 'customer_name' => 'Customer', 'customer_phone' => '01700000000', 'order_status' => 'confirmed', 'payment_status' => 'unpaid']);
    }

    private function rental(array $attributes = []): RentCarBooking
    {
        return RentCarBooking::create($attributes + ['reference_code' => 'RENT-'.RentCarBooking::count(), 'car_name' => 'Car', 'from_location' => 'Dhaka', 'to_location' => 'Gazipur', 'fare_amount' => 2000, 'fuel_cost' => 300, 'toll_cost' => 100, 'driver_allowance' => 100, 'customer_name' => 'Customer', 'customer_phone' => '01700000000', 'trip_status' => 'completed', 'payment_status' => 'unpaid']);
    }

    public function test_reports_and_charts_reconcile_partial_payments_unpaid_rentals_and_historical_costs(): void
    {
        $invoice = PosInvoice::create(['invoice_code' => 'POS-1', 'total_amount' => 1000, 'paid_amount' => 800]);
        $invoice->items()->create(['item_name' => 'Part', 'unit_cost' => 100, 'unit_price' => 500, 'quantity' => 2, 'line_total' => 1000]);
        $this->order();
        $this->order(['payment_status' => 'paid', 'paid_amount' => 0]); // Existing orders store full payment in the status.
        $job = JobCard::create(['job_code' => 'JOB-1', 'vehicle_number' => 'DHA-1', 'vehicle_model' => 'Toyota', 'customer_name' => 'Customer', 'customer_phone' => '01700000000', 'total_amount' => 1500, 'paid_amount' => 500]);
        $job->items()->create(['item_name' => 'Part', 'unit_cost' => 100, 'quantity' => 2, 'unit_price' => 200, 'line_total' => 400]);
        $this->rental();
        Expense::create(['title' => 'Salary', 'category' => 'salary', 'amount' => 300, 'expense_date' => today()]);
        StockPurchase::create(['purchase_code' => 'BUY-1', 'supplier_name' => 'Supplier', 'total_amount' => 10000, 'paid_amount' => 4000, 'purchase_date' => today()]);

        $data = app(BusinessAnalytics::class)->build(now()->startOfMonth(), now()->endOfDay());
        $report = $data['report'];
        $this->assertSame(6500, $report['totalRevenue']);
        $this->assertSame(2600, $report['totalCollected']);
        $this->assertSame(3900, $report['totalMarketDue']);
        $this->assertSame(800, $report['totalProductCost']);
        $this->assertSame(800, $report['totalExpenses']);
        $this->assertSame(4900, $report['netProfit']);
        $this->assertSame(6000, $report['supplierDue']);
        $this->assertEquals($report['totalRevenue'], collect($data['trend'])->sum('revenue'));
        $this->assertEquals($report['netProfit'], collect($data['trend'])->sum('profit'));
        $this->assertEquals($report['totalMarketDue'], $data['channels']->sum('due'));
        $this->assertEquals($report['totalExpenses'], $data['expenseCategories']->sum('value'));
    }

    public function test_cancelled_and_out_of_period_records_are_excluded_and_empty_days_are_filled(): void
    {
        $this->order(['order_status' => 'cancelled']);
        $this->rental(['trip_status' => 'cancelled']);
        $old = $this->order();
        $old->forceFill(['created_at' => now()->subMonth()])->save();
        Expense::create(['title' => 'Old expense', 'amount' => 500, 'expense_date' => now()->subMonth()]);
        $data = app(BusinessAnalytics::class)->build(now()->startOfMonth(), now()->endOfDay());
        $this->assertSame(0, $data['report']['totalRevenue']);
        $this->assertSame(0, $data['report']['totalExpenses']);
        $this->assertCount(4, $data['trend']);
        $this->assertEquals(0, collect($data['trend'])->sum('profit'));
    }

    public function test_financial_data_requires_accounts_permission_on_the_dashboard(): void
    {
        $staff = User::factory()->create(['role' => UserRole::Staff]);
        $this->actingAs($staff)->get('/dashboard')->assertOk()->assertInertia(fn (Assert $page) => $page->where('analytics', null));
        $this->get('/admin/profit-loss')->assertForbidden();
        RolePermission::create(['role' => 'staff', 'permission' => 'manage_pos_accounts', 'granted' => true]);
        $this->get('/dashboard')->assertOk()->assertInertia(fn (Assert $page) => $page->has('analytics.trend', 4)->where('analytics.report.totalRevenue', 0));
        $this->get('/admin/profit-loss')->assertOk()->assertInertia(fn (Assert $page) => $page->where('report.totalRevenue', 0)->has('channels', 4));
    }

    public function test_invalid_or_reversed_custom_dates_are_rejected(): void
    {
        $this->actingAs(User::factory()->create(['role' => UserRole::SuperAdmin]));
        $this->from('/admin/profit-loss')->get('/admin/profit-loss?range=custom&from=invalid&to=2026-12-04')->assertSessionHasErrors('from');
        $this->from('/admin/profit-loss')->get('/admin/profit-loss?range=custom&from=2026-12-10&to=2026-12-01')->assertSessionHasErrors('to');
        $this->from('/admin/profit-loss')->get('/admin/profit-loss?range=custom')->assertSessionHasErrors(['from', 'to']);
    }

    public function test_all_time_charts_include_future_dated_expenses_and_monthly_buckets_reconcile(): void
    {
        $this->order()->forceFill(['created_at' => now()->subYear()])->save();
        Expense::create(['title' => 'Future expense', 'amount' => 400, 'expense_date' => now()->addMonth()]);
        $data = app(BusinessAnalytics::class)->build(null, null);
        $this->assertEquals($data['report']['netProfit'], collect($data['trend'])->sum('profit'));
        $this->assertSame('2027-01', collect($data['trend'])->last()['date']);
    }
}
