<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\JobCard;
use App\Models\PosInvoice;
use App\Models\PosInvoiceItem;
use App\Models\ProductOrder;
use App\Models\RentCarBooking;
use App\Models\User;
use App\Notifications\BookingConfirmationMail;
use App\Notifications\EmailVerificationOtpNotification;
use App\Notifications\JobCardStageMail;
use App\Notifications\OrderConfirmationMail;
use App\Notifications\PasswordResetOtpNotification;
use App\Notifications\PosInvoiceConfirmationMail;
use App\Notifications\RentBookingConfirmationMail;
use App\Services\EmailBranding;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\Mime\Email;
use Tests\TestCase;

class EmailTemplatesTest extends TestCase
{
    use RefreshDatabase;

    public function test_email_branding_uses_site_main_logo_on_public_domains_and_falls_back_on_localhost(): void
    {
        config(['app.url' => 'http://localhost']);
        $this->assertNull(EmailBranding::resolveMainLogoUrl('/images/main-logo.jpg'));

        config(['app.url' => 'https://bismillahautomobile.com']);
        $this->assertSame(
            'https://bismillahautomobile.com/images/main-logo.jpg',
            EmailBranding::resolveMainLogoUrl('/images/main-logo.jpg'),
        );

        $this->assertSame(
            'https://cdn.bismillahautomobile.com/custom-main-logo.png',
            EmailBranding::resolveMainLogoUrl('https://cdn.bismillahautomobile.com/custom-main-logo.png'),
        );
    }

    public function test_all_transactional_emails_render_unified_html_and_plain_text_with_zero_attachments(): void
    {
        config(['mail.default' => 'array', 'app.url' => 'https://bismillahautomobile.com']);

        $user = User::factory()->create(['name' => 'Md Solyman Hossen', 'email' => 'solyman@example.com']);

        $booking = Booking::create([
            'user_id' => $user->id,
            'reference_code' => 'BA-EAP6YA',
            'division' => 'rental',
            'service_or_vehicle' => 'Private Car',
            'full_name' => $user->name,
            'phone' => '01712345678',
            'email' => $user->email,
            'vehicle_model_or_pickup' => 'Porabari Bazar to Dhaka Airport',
            'preferred_date' => '2026-12-25',
            'status' => 'pending',
        ]);

        $rentBooking = RentCarBooking::create([
            'user_id' => $user->id,
            'reference_code' => 'SKY-998877',
            'car_name' => 'Toyota Premio',
            'from_location' => 'Porabari Bazar, Gazipur',
            'to_location' => 'Dhaka Airport',
            'trip_type' => 'round_trip',
            'fare_amount' => 4200,
            'customer_name' => $user->name,
            'customer_phone' => '01712345678',
            'trip_status' => 'pending',
            'payment_status' => 'unpaid',
        ]);

        $order = ProductOrder::create([
            'user_id' => $user->id,
            'order_code' => 'ORD-AB12CD',
            'product_name' => 'Toyota Genuine Brake Pad Set',
            'product_sku' => 'TY-BP-001',
            'item_type' => 'part',
            'unit_price' => 2400,
            'cost_price' => 1800,
            'delivery_fee' => 100,
            'quantity' => 2,
            'total_amount' => 4900,
            'customer_name' => $user->name,
            'customer_phone' => '01712345678',
            'delivery_address' => 'Porabari Bazar, Gazipur',
            'order_status' => 'pending',
            'payment_status' => 'pending_verification',
            'payment_method' => 'bkash',
            'payment_sender_number' => '01712345678',
            'payment_trx_id' => 'TRX998877',
        ]);

        $jobCard = JobCard::create([
            'job_code' => 'JC-554433',
            'booking_id' => $booking->id,
            'vehicle_number' => 'DHA-GA-21-4455',
            'vehicle_model' => 'Toyota Premio 2018',
            'customer_name' => $user->name,
            'customer_phone' => '01712345678',
            'stage' => 'ready',
            'service_charge' => 3500,
            'parts_total' => 0,
            'discount' => 200,
            'total_amount' => 3300,
            'paid_amount' => 1000,
            'payment_status' => 'partial',
        ]);

        $posInvoice = PosInvoice::create([
            'invoice_code' => 'INV-778899',
            'source_type' => 'rent_booking',
            'source_id' => $rentBooking->id,
            'source_reference' => $rentBooking->reference_code,
            'customer_name' => $user->name,
            'customer_phone' => '01712345678',
            'customer_email' => $user->email,
            'subtotal' => 4200,
            'discount' => 200,
            'total_amount' => 4000,
            'paid_amount' => 4000,
            'payment_method' => 'cash',
            'payment_status' => 'paid',
            'actor_name' => 'Admin',
        ]);

        PosInvoiceItem::create([
            'pos_invoice_id' => $posInvoice->id,
            'item_type' => 'rental',
            'item_name' => 'Toyota Premio — Porabari Bazar → Dhaka Airport',
            'item_sku' => $rentBooking->reference_code,
            'unit_cost' => 0,
            'unit_price' => 4200,
            'quantity' => 1,
            'line_total' => 4200,
            'deduct_stock' => false,
        ]);

        $notifications = [
            new EmailVerificationOtpNotification('330974'),
            new PasswordResetOtpNotification('882190'),
            new BookingConfirmationMail($booking),
            new RentBookingConfirmationMail($rentBooking),
            new OrderConfirmationMail($order),
            new JobCardStageMail($jobCard),
            new PosInvoiceConfirmationMail($posInvoice->load('items')),
        ];

        $transport = app('mailer')->getSymfonyTransport();

        foreach ($notifications as $notification) {
            Notification::route('mail', $user->email)->notifyNow($notification);
        }

        $sentMessages = $transport->messages();
        $this->assertCount(7, $sentMessages);

        foreach ($sentMessages as $sent) {
            /** @var Email $symfonyEmail */
            $symfonyEmail = $sent->getOriginalMessage();
            $this->assertCount(0, $symfonyEmail->getAttachments(), 'Public-domain emails must use hosted URL without CID attachments');
            $this->assertNotEmpty($symfonyEmail->getHtmlBody());
            $this->assertNotEmpty($symfonyEmail->getTextBody());
            $this->assertStringContainsString('<img', (string) $symfonyEmail->getHtmlBody());
            $this->assertStringNotContainsString('cid:', (string) $symfonyEmail->getHtmlBody());
            $this->assertStringNotContainsString('.webp', (string) $symfonyEmail->getHtmlBody());
        }
    }
}
