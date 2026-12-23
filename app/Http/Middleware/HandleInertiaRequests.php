<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\RentCarBooking;
use App\Models\RentCarCategory;
use App\Models\RolePermission;
use App\Models\User;
use App\Services\AdminSidebarCounts;
use App\Services\AuthenticationSettings;
use App\Services\PaymentSettings;
use App\Services\SiteSettings;
use App\Services\Vault\VaultAccess;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $user = $request->user();
        $roleValue = $user?->role instanceof UserRole ? $user->role->value : ($user?->role ? (string) $user->role : null);
        $permissions = $roleValue ? (RolePermission::matrix()[$roleValue] ?? []) : [];

        return array_merge(parent::share($request), [
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $user,
                'permissions' => $permissions,
                'vaultAccess' => $user ? VaultAccess::canEnter($user) : false,
                'emailVerificationRequired' => AuthenticationSettings::isEmailVerificationEnabled(),
                'googleEnabled' => filled(config('services.google.client_id')) && filled(config('services.google.client_secret')),
            ],
            // Always resolve flash props (even on partial reloads like sidebar usePoll) so stale flash messages are cleared instead of replaying toasts.
            'flash' => Inertia::always(fn () => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'orderSuccess' => $request->session()->get('orderSuccess'),
                'bookingSuccess' => $request->session()->get('bookingSuccess'),
                'rentBookingSuccess' => $request->session()->get('rentBookingSuccess'),
                'posInvoice' => $request->session()->get('posInvoice'),
            ]),
            'siteSettings' => fn () => SiteSettings::getFooterConfig(),
            'paymentConfig' => fn () => PaymentSettings::getPublicConfig(),
            'rentCarCategories' => fn () => RentCarCategory::query()->ordered()->pluck('name')->values()->all(),
            'adminNotifications' => fn () => $this->buildAdminNotifications($user, $permissions),
            'sidebarCounts' => fn () => app(AdminSidebarCounts::class)->forUser($user, $permissions),
        ]);
    }

    /**
     * Build permission-scoped unread notifications & low-stock alerts for admin/staff.
     *
     * @param  array<string, bool>  $permissions
     * @return array<string, mixed>|null
     */
    private function buildAdminNotifications(?User $user, array $permissions): ?array
    {
        if (! $user || (! $user->isSuperAdmin() && ! $user->isStaff())) {
            return null;
        }

        $isSuperAdmin = $user->isSuperAdmin();
        $canManageProducts = $isSuperAdmin || ($permissions['manage_products'] ?? false);
        $canManageBookings = $isSuperAdmin || ($permissions['manage_bookings'] ?? false) || ($permissions['view_all_bookings'] ?? false);
        $canManageRent = $isSuperAdmin || ($permissions['manage_rent_cars'] ?? false);

        $items = collect();
        $ordersCount = 0;
        $bookingsCount = 0;
        $rentCount = 0;
        $lowStockCount = 0;
        $lowStockItems = [];

        if ($canManageProducts) {
            $ordersSeenAt = $user->notificationSeenAt('orders');
            $ordersQuery = ProductOrder::query()->when(
                $ordersSeenAt,
                fn ($q) => $q->where('created_at', '>', $ordersSeenAt),
                fn ($q) => $q->where('order_status', 'pending'),
            );
            $ordersCount = (clone $ordersQuery)->count();

            foreach ((clone $ordersQuery)->latest()->take(5)->get(['id', 'order_code', 'customer_name', 'total_amount', 'created_at']) as $order) {
                $items->push([
                    'id' => 'order-'.$order->id,
                    'category' => 'orders',
                    'title' => 'New Order '.$order->order_code,
                    'subtitle' => $order->customer_name.' • ৳'.number_format((int) $order->total_amount),
                    'time' => $order->created_at?->diffForHumans() ?? 'Just now',
                    'href' => '/admin/product-orders',
                    'timestamp' => $order->created_at?->timestamp ?? 0,
                ]);
            }

            $lowStockProducts = Product::query()
                ->where('is_active', true)
                ->where('stock_qty', '<=', 5)
                ->orderBy('stock_qty')
                ->get(['id', 'name', 'stock_qty']);

            $lowStockCount = $lowStockProducts->count();
            $lowStockItems = $lowStockProducts->take(6)->map(fn (Product $p) => [
                'id' => $p->id,
                'name' => $p->name,
                'stockQty' => (int) $p->stock_qty,
                'lowStockThreshold' => 5,
                'href' => '/admin/stock',
            ])->values()->all();
        }

        if ($canManageBookings) {
            $bookingsSeenAt = $user->notificationSeenAt('bookings');
            $bookingsQuery = Booking::query()->when(
                $bookingsSeenAt,
                fn ($q) => $q->where('created_at', '>', $bookingsSeenAt),
                fn ($q) => $q->where('status', 'pending'),
            );
            $bookingsCount = (clone $bookingsQuery)->count();

            foreach ((clone $bookingsQuery)->latest()->take(5)->get(['id', 'reference_code', 'full_name', 'service_or_vehicle', 'created_at']) as $booking) {
                $items->push([
                    'id' => 'booking-'.$booking->id,
                    'category' => 'bookings',
                    'title' => 'New Booking '.$booking->reference_code,
                    'subtitle' => $booking->full_name.' • '.$booking->service_or_vehicle,
                    'time' => $booking->created_at?->diffForHumans() ?? 'Just now',
                    'href' => '/dashboard',
                    'timestamp' => $booking->created_at?->timestamp ?? 0,
                ]);
            }
        }

        if ($canManageRent) {
            $rentSeenAt = $user->notificationSeenAt('rent_bookings');
            $rentQuery = RentCarBooking::query()->when(
                $rentSeenAt,
                fn ($q) => $q->where('created_at', '>', $rentSeenAt),
                fn ($q) => $q->where('trip_status', 'pending'),
            );
            $rentCount = (clone $rentQuery)->count();

            foreach ((clone $rentQuery)->latest()->take(5)->get(['id', 'reference_code', 'customer_name', 'car_name', 'created_at']) as $trip) {
                $items->push([
                    'id' => 'rent-'.$trip->id,
                    'category' => 'rent_bookings',
                    'title' => 'Rent Trip '.$trip->reference_code,
                    'subtitle' => $trip->customer_name.' • '.$trip->car_name,
                    'time' => $trip->created_at?->diffForHumans() ?? 'Just now',
                    'href' => '/admin/rent-bookings',
                    'timestamp' => $trip->created_at?->timestamp ?? 0,
                ]);
            }
        }

        $sortedItems = $items
            ->sortByDesc('timestamp')
            ->take(10)
            ->map(fn (array $item) => [
                'id' => $item['id'],
                'category' => $item['category'],
                'title' => $item['title'],
                'subtitle' => $item['subtitle'],
                'time' => $item['time'],
                'href' => $item['href'],
            ])
            ->values()
            ->all();

        return [
            'unreadCount' => $ordersCount + $bookingsCount + $rentCount,
            'lowStockCount' => $lowStockCount,
            'counts' => [
                'orders' => $ordersCount,
                'bookings' => $bookingsCount,
                'rentBookings' => $rentCount,
                'lowStock' => $lowStockCount,
            ],
            'items' => $sortedItems,
            'lowStockItems' => $lowStockItems,
        ];
    }
}
