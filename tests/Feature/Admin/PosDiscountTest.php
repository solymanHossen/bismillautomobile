<?php

namespace Tests\Feature\Admin;

use App\Enums\UserRole;
use App\Models\PosInvoice;
use App\Models\StockMovement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PosDiscountTest extends TestCase
{
    use RefreshDatabase;

    public function createApplication()
    {
        $app = parent::createApplication();
        $connection = $app['config']->get('database.default');
        $database = $app['config']->get("database.connections.{$connection}.database");
        if ($database !== ':memory:' && ! preg_match('/(_test(?:ing)?$|^codex_counts_test_)/', (string) $database)) {
            throw new \LogicException('POS tests require a separate test database.');
        }

        return $app;
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->actingAs(User::factory()->create(['role' => UserRole::SuperAdmin]));
    }

    private function sale(int $price, array $discount): array
    {
        return $discount + ['customer_name' => 'Test customer', 'paid_amount' => $price, 'payment_method' => 'cash', 'items' => [['product_id' => null, 'item_name' => 'Test labor', 'unit_price' => $price, 'quantity' => 1]]];
    }

    public function test_legacy_amount_discounts_and_new_fixed_mode_remain_compatible(): void
    {
        $this->post('/admin/pos', $this->sale(1000, ['discount' => 100]))->assertSessionHasNoErrors();
        $this->assertDatabaseHas('pos_invoices', ['subtotal' => 1000, 'discount' => 100, 'total_amount' => 900, 'paid_amount' => 900]);
        $this->post('/admin/pos', $this->sale(2000, ['discount_type' => 'fixed', 'discount_value' => 250]))->assertSessionHasNoErrors();
        $this->assertDatabaseHas('pos_invoices', ['subtotal' => 2000, 'discount' => 250, 'total_amount' => 1750, 'paid_amount' => 1750]);
    }

    public function test_percentage_is_calculated_from_subtotal_and_the_receipt_receives_the_actual_saving(): void
    {
        $this->from('/admin/pos')->post('/admin/pos', $this->sale(999, ['discount_type' => 'percentage', 'discount_value' => '12.50', 'discount' => 999]))->assertSessionHasNoErrors()->assertSessionHas('posInvoice.discount', 125);
        $this->assertDatabaseHas('pos_invoices', ['subtotal' => 999, 'discount' => 125, 'total_amount' => 874, 'paid_amount' => 874]);
        $this->get('/admin/pos')->assertOk()->assertInertia(fn (Assert $page) => $page->where('flash.posInvoice.discount', 125)->where('flash.posInvoice.totalAmount', 874));
    }

    public function test_percentage_rounding_and_boundaries_use_whole_taka_consistently(): void
    {
        foreach ([[5, 10, 1], [1000, 3.33, 33], [999, 0, 0], [999, 100, 999]] as [$subtotal, $rate, $expected]) {
            $this->post('/admin/pos', $this->sale($subtotal, ['discount_type' => 'percentage', 'discount_value' => $rate]))->assertSessionHasNoErrors();
            $invoice = PosInvoice::latest('id')->firstOrFail();
            $this->assertSame($expected, $invoice->discount);
            $this->assertSame($subtotal - $expected, $invoice->total_amount);
            $this->assertSame($subtotal - $expected, $invoice->paid_amount);
        }
        $this->post('/admin/pos', $this->sale(1000, ['discount_type' => 'fixed', 'discount_value' => 5000]))->assertSessionHasNoErrors();
        $this->assertSame(0, PosInvoice::latest('id')->firstOrFail()->total_amount);
    }

    public function test_invalid_rates_or_incomplete_modes_create_no_invoice_or_stock_movements(): void
    {
        foreach ([['discount_type' => 'percentage', 'discount_value' => 100.01], ['discount_type' => 'percentage', 'discount_value' => -1], ['discount_type' => 'percentage', 'discount_value' => 12.345], ['discount_type' => 'fixed', 'discount_value' => 1.5], ['discount_type' => 'other', 'discount_value' => 10], ['discount_type' => 'percentage'], ['discount_value' => 10]] as $discount) {
            $this->from('/admin/pos')->post('/admin/pos', $this->sale(1000, $discount))->assertSessionHasErrors();
            $this->assertSame(0, PosInvoice::count());
            $this->assertSame(0, StockMovement::count());
        }
    }
}
