<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\JobCard;
use App\Models\ProductOrder;
use App\Models\RentCarBooking;
use App\Models\User;
use App\Notifications\BookingConfirmationMail;
use App\Notifications\EmailVerificationOtpNotification;
use App\Notifications\JobCardStageMail;
use App\Notifications\OrderConfirmationMail;
use App\Notifications\PasswordResetOtpNotification;
use App\Notifications\RentBookingConfirmationMail;
use App\Services\EmailBranding;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\Mime\Email;
use Tests\TestCase;

class EmailTemplatesTest extends TestCase
{
    use RefreshDatabase;

    public function test_email_branding_omits_localhost_logo_url_and_uses_email_safe_url_for_public_domains(): void
    {
        config(['app.url' => 'http://localhost', 'mail.logo_url' => null]);
        $this->assertNull(EmailBranding::resolvePublicLogoUrl('/images/main-logo.jpg'));

        config(['app.url' => 'https://bismillahautomobile.com', 'mail.logo_url' => null]);
        $resolved = EmailBranding::resolvePublicLogoUrl('/images/main-logo.jpg');
        $this->assertSame('https://bismillahautomobile.com/images/main-logo.jpg', $resolved);

        config(['mail.logo_url' => 'https://cdn.bismillahautomobile.com/logo.png']);
        $this->assertSame('https://cdn.bismillahautomobile.com/logo.png', EmailBranding::resolvePublicLogoUrl(''));
    }

    public function test_all_transactional_emails_render_unified_html_and_plain_text_with_zero_attachments(): void
    {
        config(['mail.default' => 'array', 'app.url' => 'https://bismillahautomobile.com', 'mail.logo_url' => null]);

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

        $notifications = [
            new EmailVerificationOtpNotification('330974'),
            new PasswordResetOtpNotification('882190'),
            new BookingConfirmationMail($booking),
            new RentBookingConfirmationMail($rentBooking),
            new OrderConfirmationMail($order),
            new JobCardStageMail($jobCard),
        ];

        $transport = app('mailer')->getSymfonyTransport();

        foreach ($notifications as $notification) {
            Notification::route('mail', $user->email)->notifyNow($notification);
        }

        $sentMessages = $transport->messages();
        $this->assertCount(6, $sentMessages);

        foreach ($sentMessages as $sent) {
            /** @var Email $symfonyEmail */
            $symfonyEmail = $sent->getOriginalMessage();
            $this->assertCount(0, $symfonyEmail->getAttachments(), 'Email must not attach CID logo files');
            $this->assertNotEmpty($symfonyEmail->getHtmlBody());
            $this->assertNotEmpty($symfonyEmail->getTextBody());
            $this->assertStringNotContainsString('cid:', (string) $symfonyEmail->getHtmlBody());
            $this->assertStringNotContainsString('.webp', (string) $symfonyEmail->getHtmlBody());
        }
    }
}
