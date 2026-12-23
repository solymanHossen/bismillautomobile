<?php

use App\Enums\UserRole;
use App\Http\Controllers\Admin\AuditReportController;
use App\Http\Controllers\Admin\AuthenticationSettingsController;
use App\Http\Controllers\Admin\CashbookController;
use App\Http\Controllers\Admin\EmployeeAttendanceController;
use App\Http\Controllers\Admin\EmployeeController;
use App\Http\Controllers\Admin\EmployeeLeaveController;
use App\Http\Controllers\Admin\EmployeePaymentController;
use App\Http\Controllers\Admin\ExpenseController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\JobCardController;
use App\Http\Controllers\Admin\PosController;
use App\Http\Controllers\Admin\ProductCategoryController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ProfitLossController;
use App\Http\Controllers\Admin\RentBookingController;
use App\Http\Controllers\Admin\RentCarCategoryController;
use App\Http\Controllers\Admin\RentCarController;
use App\Http\Controllers\Admin\ReviewModerationController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\SiteSettingsController;
use App\Http\Controllers\Admin\StaffAttendanceController;
use App\Http\Controllers\Admin\SupplierController;
use App\Http\Controllers\Admin\VaultAccessController;
use App\Http\Controllers\Admin\VaultController;
use App\Http\Controllers\Admin\VaultSessionController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\ProductOrderPublicController;
use App\Http\Controllers\RentBookingPublicController;
use App\Http\Controllers\ReviewController;
use App\Http\Middleware\EmployeePrivacy;
use App\Http\Middleware\EnsureVaultUnlocked;
use App\Http\Middleware\VaultHeaders;
use App\Models\Booking;
use App\Models\CustomerReview;
use App\Models\JobCard;
use App\Models\PosInvoice;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\RentCar;
use App\Models\RentCarBooking;
use App\Models\RentCarCategory;
use App\Models\RentCarRoute;
use App\Models\RolePermission;
use App\Models\User;
use App\Models\WorkshopService;
use App\Services\BusinessAnalytics;
use App\Services\PaymentSettings;
use App\Services\SiteSettings;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $featuredRentCars = RentCar::homeFeatured(3);
    $featuredRentCarIds = $featuredRentCars->pluck('id')->all();
    $extraRentCars = RentCar::query()
        ->active()
        ->when($featuredRentCarIds !== [], fn ($query) => $query->whereNotIn('id', $featuredRentCarIds))
        ->orderByDesc('created_at')
        ->orderByDesc('id')
        ->limit(1)
        ->get();

    return Inertia::render('welcome', [
        'services' => WorkshopService::active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values(),
        'products' => Product::active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values(),
        'rentCars' => $featuredRentCars
            ->map
            ->toFrontendArray()
            ->values(),
        'extraRentCars' => $extraRentCars
            ->map
            ->toFrontendArray()
            ->values(),
        'landingContent' => SiteSettings::getLandingContent(),
        'flash' => [
            'success' => session('success'),
            'booking' => session('booking'),
        ],
    ]);
})->name('home');

Route::get('/about', fn () => Inertia::render('about'))->name('about');
Route::get('/contact', fn () => Inertia::render('contact'))->name('contact');
Route::get('/privacy-policy', fn () => Inertia::render('privacy-policy'))->name('privacy-policy');

Route::get('/services', function () {
    return Inertia::render('services/index', [
        'services' => WorkshopService::active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values(),
    ]);
})->name('services.index');

Route::get('/services/{slug}', function (string $slug) {
    $service = WorkshopService::active()
        ->where('slug', $slug)
        ->firstOrFail();

    return Inertia::render('services/show', [
        'slug' => $slug,
        'service' => $service->toFrontendArray(),
        'services' => WorkshopService::active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values(),
        'flash' => [
            'success' => session('success'),
            'booking' => session('booking'),
        ],
    ]);
})->name('services.show');

Route::get('/rent-car', function () {
    return Inertia::render('rent-car/index', [
        'cars' => RentCar::active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values(),
        'categories' => RentCarCategory::query()
            ->ordered()
            ->pluck('name')
            ->values(),
        'routes' => RentCarRoute::active()
            ->with('rentCar')
            ->get()
            ->map
            ->toFrontendArray()
            ->values(),
    ]);
})->name('rent-car.index');

Route::post('/rent-car/bookings', [RentBookingPublicController::class, 'store'])
    ->middleware(['auth', 'verified.if_enabled', 'throttle:12,1'])
    ->name('rent-car.bookings.store');

Route::get('/products', function () {
    return Inertia::render('products/index', [
        'products' => Product::active()
            ->ordered()
            ->get()
            ->map
            ->toFrontendArray()
            ->values(),
        'landingContent' => SiteSettings::getLandingContent(),
    ]);
})->name('products.index');

Route::get('/products/{slug}', function (string $slug) {
    $product = Product::active()
        ->where('slug', $slug)
        ->firstOrFail();

    $relatedProducts = Product::active()
        ->ordered()
        ->where('id', '!=', $product->id)
        ->get()
        ->map
        ->toFrontendArray()
        ->values();

    return Inertia::render('products/show', [
        'slug' => $slug,
        'product' => $product->toFrontendArray(),
        'relatedProducts' => $relatedProducts,
        'paymentConfig' => PaymentSettings::getPublicConfig(),
    ]);
})->name('products.show');

Route::post('/products/orders', [ProductOrderPublicController::class, 'store'])
    ->middleware(['auth', 'verified.if_enabled', 'throttle:12,1'])
    ->name('products.orders.store');
Route::post('/reviews', [ReviewController::class, 'store'])
    ->middleware('throttle:12,1')
    ->name('reviews.store');

Route::post('/bookings', [BookingController::class, 'store'])
    ->middleware(['auth', 'verified.if_enabled', 'throttle:12,1'])
    ->name('bookings.store');

Route::middleware(['auth', 'verified.if_enabled'])->group(function () {
    Route::get('dashboard', function () {
        $user = request()->user();
        if ($user && $user->isCustomer()) {
            return redirect()->route('home');
        }

        $isStaffOrAdmin = $user && ($user->isSuperAdmin() || $user->isStaff());

        $bookingsQuery = $isStaffOrAdmin
            ? Booking::query()
            : Booking::query()->where(function ($q) use ($user) {
                if ($user?->email) {
                    $q->where('email', $user->email);
                }
                if ($user?->phone) {
                    $q->orWhere('phone', $user->phone);
                }
            });

        $canSeeLowStock = $user && ($user->isSuperAdmin() || RolePermission::hasPermission($user->role, 'manage_products'));
        $lowStockProducts = $canSeeLowStock
            ? Product::query()
                ->where('is_active', true)
                ->where('stock_qty', '<=', 5)
                ->orderBy('stock_qty')
                ->take(8)
                ->get(['id', 'name', 'sku', 'stock_qty'])
            : [];

        $canAssignBookings = $user && ($user->isSuperAdmin() || RolePermission::hasPermission($user->role, 'manage_bookings'));
        $mechanics = $canAssignBookings
            ? User::query()
                ->whereIn('role', [UserRole::SuperAdmin->value, UserRole::Staff->value])
                ->orderBy('name')
                ->get(['id', 'name'])
            : [];
        $assignedJobCards = $canAssignBookings
            ? JobCard::query()
                ->whereNotNull('booking_id')
                ->get(['id', 'booking_id', 'job_code', 'stage', 'payment_status', 'total_amount'])
            : collect();
        $assignedBookingIds = $assignedJobCards->pluck('booking_id')->values()->all();
        $assignedJobCardsByBooking = $assignedJobCards
            ->mapWithKeys(fn (JobCard $jc): array => [
                $jc->booking_id => [
                    'id' => $jc->id,
                    'jobCode' => $jc->job_code,
                    'stage' => $jc->stage,
                    'paymentStatus' => $jc->payment_status,
                    'totalAmount' => $jc->total_amount,
                ],
            ])
            ->all();

        request()->validate(['range' => ['nullable', 'in:today,week,month,quarter,year']]);
        $range = request()->query('range', 'month');
        $start = match ($range) {
            'today' => now()->startOfDay(),
            'week' => now()->startOfWeek(),
            'quarter' => now()->startOfQuarter(),
            'year' => now()->startOfYear(),
            default => now()->startOfMonth(),
        };
        $canViewAccounts = $user && ($user->isSuperAdmin() || RolePermission::hasPermission($user->role, 'manage_pos_accounts'));
        $analytics = $canViewAccounts ? app(BusinessAnalytics::class)->build($start, now()->endOfDay()) : null;

        $recentBookings = (clone $bookingsQuery)->latest()->take(6)->get([
            'id',
            'reference_code',
            'division',
            'full_name',
            'phone',
            'service_or_vehicle',
            'vehicle_model_or_pickup',
            'preferred_date',
            'status',
            'created_at',
        ]);

        $recentBookingIds = $recentBookings->pluck('id')->all();
        $recentBookingRefs = $recentBookings->pluck('reference_code')->filter()->values()->all();

        $recentRentBookings = $recentBookingRefs !== []
            ? RentCarBooking::query()
                ->whereIn('reference_code', $recentBookingRefs)
                ->get(['id', 'reference_code', 'fare_amount', 'trip_status', 'payment_status'])
            : collect();

        $rentBookingsByRef = $recentRentBookings
            ->mapWithKeys(fn (RentCarBooking $rent): array => [
                $rent->reference_code => [
                    'id' => $rent->id,
                    'fareAmount' => (int) $rent->fare_amount,
                    'tripStatus' => $rent->trip_status,
                    'paymentStatus' => $rent->payment_status,
                ],
            ])
            ->all();

        $linkedBookingInvoices = [];
        if ($canViewAccounts && $recentBookings->isNotEmpty()) {
            $recentJobCardIds = $assignedJobCards->whereIn('booking_id', $recentBookingIds)->pluck('id')->all();
            $recentRentIds = $recentRentBookings->pluck('id')->all();

            $candidateInvoices = PosInvoice::query()
                ->with('items')
                ->where(function ($q) use ($recentBookingIds, $recentJobCardIds, $recentRentIds): void {
                    if ($recentBookingIds !== []) {
                        $q->orWhere(fn ($sub) => $sub->where('source_type', 'booking')->whereIn('source_id', $recentBookingIds));
                    }
                    if ($recentJobCardIds !== []) {
                        $q->orWhere(fn ($sub) => $sub->where('source_type', 'job_card')->whereIn('source_id', $recentJobCardIds));
                    }
                    if ($recentRentIds !== []) {
                        $q->orWhere(fn ($sub) => $sub->where('source_type', 'rent_booking')->whereIn('source_id', $recentRentIds));
                    }
                })
                ->latest()
                ->get()
                ->unique(fn (PosInvoice $inv): string => "{$inv->source_type}:{$inv->source_id}")
                ->keyBy(fn (PosInvoice $inv): string => "{$inv->source_type}:{$inv->source_id}");

            foreach ($recentBookings as $booking) {
                $matched = $candidateInvoices->get("booking:{$booking->id}");
                if (! $matched && isset($assignedJobCardsByBooking[$booking->id])) {
                    $matched = $candidateInvoices->get("job_card:{$assignedJobCardsByBooking[$booking->id]['id']}");
                }
                if (! $matched && isset($rentBookingsByRef[$booking->reference_code])) {
                    $matched = $candidateInvoices->get("rent_booking:{$rentBookingsByRef[$booking->reference_code]['id']}");
                }
                if ($matched) {
                    $linkedBookingInvoices[$booking->id] = $matched->toFrontendArray();
                }
            }
        }

        return Inertia::render('dashboard', [
            'analytics' => $analytics,
            'range' => $range,
            'stats' => [
                'totalBookings' => (clone $bookingsQuery)->count(),
                'workshopBookings' => (clone $bookingsQuery)->where('division', 'workshop')->count(),
                'rentalBookings' => (clone $bookingsQuery)->where('division', 'rental')->count(),
                'totalUsers' => $isStaffOrAdmin ? User::count() : null,
            ],
            'recentBookings' => $recentBookings,
            'lowStockProducts' => $lowStockProducts,
            'mechanics' => $mechanics,
            'assignedBookingIds' => $assignedBookingIds,
            'assignedJobCardsByBooking' => $assignedJobCardsByBooking,
            'rentBookingsByRef' => $rentBookingsByRef,
            'linkedBookingInvoices' => $linkedBookingInvoices,
        ]);
    })->name('dashboard');

    Route::get('my-account', function () {
        $user = request()->user();
        $phone = trim((string) ($user?->phone ?? ''));
        $email = trim((string) ($user?->email ?? ''));
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        $localDigits = str_starts_with($digits, '880') ? substr($digits, 2) : $digits;
        $phoneVariants = array_values(array_unique(array_filter([
            $phone,
            $digits,
            $localDigits,
            $localDigits !== '' ? '+88'.$localDigits : '',
            $localDigits !== '' ? '88'.$localDigits : '',
        ])));

        $applyPhoneMatch = function ($query, string $column) use ($phoneVariants): void {
            if ($phoneVariants === []) {
                return;
            }
            $query->whereIn($column, $phoneVariants);
            $last10 = strlen(end($phoneVariants)) >= 10 ? substr(preg_replace('/\D+/', '', $phoneVariants[0]) ?? '', -10) : '';
            if ($last10 !== '') {
                $query->orWhereRaw("REPLACE(REPLACE(REPLACE({$column}, ' ', ''), '-', ''), '+', '') LIKE ?", ["%{$last10}"]);
            }
        };

        $bookings = Booking::query()
            ->where(function ($q) use ($user, $email, $phoneVariants, $applyPhoneMatch) {
                if ($user) {
                    $q->where('user_id', $user->id);
                }
                if ($email !== '') {
                    if ($user) {
                        $q->orWhere('email', $email);
                    } else {
                        $q->where('email', $email);
                    }
                }
                if ($phoneVariants !== []) {
                    if ($user || $email !== '') {
                        $q->orWhere(fn ($pq) => $applyPhoneMatch($pq, 'phone'));
                    } else {
                        $applyPhoneMatch($q, 'phone');
                    }
                }
            })
            ->latest()
            ->get([
                'id',
                'reference_code',
                'division',
                'service_or_vehicle',
                'full_name',
                'phone',
                'vehicle_model_or_pickup',
                'preferred_date',
                'notes',
                'status',
                'created_at',
                'updated_at',
            ]);

        $productOrders = ($user || $phoneVariants !== [])
            ? ProductOrder::query()
                ->with('items')
                ->where(function ($q) use ($user, $phoneVariants, $applyPhoneMatch) {
                    if ($user) {
                        $q->where('user_id', $user->id);
                    }
                    if ($phoneVariants !== []) {
                        if ($user) {
                            $q->orWhere(fn ($pq) => $applyPhoneMatch($pq, 'customer_phone'));
                        } else {
                            $applyPhoneMatch($q, 'customer_phone');
                        }
                    }
                })
                ->latest()
                ->get()
                ->map
                ->toFrontendArray()
                ->values()
            : collect();

        $rentBookings = ($user || $phoneVariants !== [])
            ? RentCarBooking::query()
                ->with('rentCar:id,category,models,image,driver_name,driver_phone')
                ->where(function ($q) use ($user, $phoneVariants, $applyPhoneMatch) {
                    if ($user) {
                        $q->where('user_id', $user->id);
                    }
                    if ($phoneVariants !== []) {
                        if ($user) {
                            $q->orWhere(fn ($pq) => $applyPhoneMatch($pq, 'customer_phone'));
                        } else {
                            $applyPhoneMatch($q, 'customer_phone');
                        }
                    }
                })
                ->latest()
                ->get()
                ->map
                ->toFrontendArray()
                ->values()
            : collect();

        $reviewedKeys = $user
            ? CustomerReview::query()
                ->where('user_id', $user->id)
                ->whereNotNull('reference_id')
                ->get(['reference_type', 'reference_id'])
                ->map(fn (CustomerReview $r): string => "{$r->reference_type}:{$r->reference_id}")
                ->values()
                ->all()
            : [];

        $bookingIds = $bookings->pluck('id')->all();

        $jobCards = ($bookingIds !== [] || $phoneVariants !== [])
            ? JobCard::query()
                ->with(['items', 'mechanic:id,name'])
                ->where(function ($q) use ($bookingIds, $phoneVariants, $applyPhoneMatch) {
                    if ($bookingIds !== []) {
                        $q->whereIn('booking_id', $bookingIds);
                    }
                    if ($phoneVariants !== []) {
                        if ($bookingIds !== []) {
                            $q->orWhere(fn ($pq) => $applyPhoneMatch($pq, 'customer_phone'));
                        } else {
                            $applyPhoneMatch($q, 'customer_phone');
                        }
                    }
                })
                ->latest()
                ->get()
                ->map
                ->toFrontendArray()
                ->values()
            : collect();

        $orderIds = $productOrders->pluck('id')->filter()->values()->all();
        $rentIds = $rentBookings->pluck('id')->filter()->values()->all();
        $jobCardIds = $jobCards->pluck('id')->filter()->values()->all();

        $linkedInvoicesByKey = [];
        if ($orderIds !== [] || $rentIds !== [] || $jobCardIds !== [] || $bookingIds !== []) {
            $linkedInvoicesByKey = PosInvoice::query()
                ->with('items')
                ->where(function ($q) use ($orderIds, $rentIds, $jobCardIds, $bookingIds): void {
                    if ($orderIds !== []) {
                        $q->orWhere(fn ($sub) => $sub->where('source_type', 'product_order')->whereIn('source_id', $orderIds));
                    }
                    if ($rentIds !== []) {
                        $q->orWhere(fn ($sub) => $sub->where('source_type', 'rent_booking')->whereIn('source_id', $rentIds));
                    }
                    if ($jobCardIds !== []) {
                        $q->orWhere(fn ($sub) => $sub->where('source_type', 'job_card')->whereIn('source_id', $jobCardIds));
                    }
                    if ($bookingIds !== []) {
                        $q->orWhere(fn ($sub) => $sub->where('source_type', 'booking')->whereIn('source_id', $bookingIds));
                    }
                })
                ->latest()
                ->get()
                ->unique(fn (PosInvoice $inv): string => "{$inv->source_type}:{$inv->source_id}")
                ->mapWithKeys(fn (PosInvoice $inv): array => ["{$inv->source_type}:{$inv->source_id}" => $inv->toFrontendArray()])
                ->all();
        }

        return Inertia::render('customer/account', [
            'bookings' => $bookings,
            'productOrders' => $productOrders,
            'rentBookings' => $rentBookings,
            'jobCards' => $jobCards,
            'linkedInvoicesByKey' => $linkedInvoicesByKey,
            'reviewedKeys' => $reviewedKeys,
            'mustVerifyEmail' => $user instanceof MustVerifyEmail,
            'status' => session('status'),
            'initialTab' => (string) request()->query('tab', 'all'),
            'highlightRef' => (string) request()->query('highlight', ''),
        ]);
    })->name('customer.account');

    Route::patch('my-account/bookings/{booking}/cancel', [BookingController::class, 'cancel'])
        ->name('customer.bookings.cancel');
    Route::patch('my-account/rent-bookings/{rentCarBooking}/cancel', [RentBookingPublicController::class, 'cancel'])
        ->name('customer.rent-bookings.cancel');
    Route::patch('my-account/orders/{productOrder}/cancel', [ProductOrderPublicController::class, 'cancel'])
        ->name('customer.orders.cancel');
});

Route::middleware(['auth'])->prefix('admin')->name('admin.')->group(function () {
    Route::prefix('vault')->name('vault.')->middleware(['verified.if_enabled', VaultHeaders::class])->group(function () {
        Route::get('unlock', [VaultSessionController::class, 'show'])->name('unlock');
        Route::post('unlock', [VaultSessionController::class, 'store'])->middleware('throttle:vault-unlock')->name('unlock.store');
        Route::post('lock', [VaultSessionController::class, 'destroy'])->middleware('throttle:vault-lock')->name('lock');

        Route::middleware(EnsureVaultUnlocked::class)->group(function () {
            Route::get('/', [VaultController::class, 'index'])->name('index');
            Route::get('users', [VaultAccessController::class, 'users'])->name('users');
            Route::post('entries', [VaultController::class, 'store'])->name('entries.store');
            Route::get('entries/{entry}', [VaultController::class, 'show'])->name('entries.show');
            Route::put('entries/{entry}', [VaultController::class, 'update'])->name('entries.update');
            Route::delete('entries/{entry}', [VaultController::class, 'destroy'])->name('entries.destroy');
            Route::post('entries/{entry}/reveal', [VaultController::class, 'reveal'])->middleware('throttle:vault-reveal')->name('entries.reveal');
            Route::get('entries/{entry}/access', [VaultAccessController::class, 'show'])->name('access.show');
            Route::patch('entries/{entry}/access', [VaultAccessController::class, 'update'])->name('access.update');
            Route::get('entries/{entry}/files/{attachment}', [VaultController::class, 'file'])->name('files.show');
            Route::delete('entries/{entry}/files/{attachment}', [VaultController::class, 'destroyFile'])->name('files.destroy');
        });
    });

    Route::post('notifications/seen', function (Request $request) {
        $user = $request->user();
        if (! $user || (! $user->isSuperAdmin() && ! $user->isStaff())) {
            abort(403);
        }

        $category = (string) $request->input('category', 'all');
        if ($category === 'all') {
            $user->markNotificationCategorySeen(['orders', 'bookings', 'rent_bookings']);
        } elseif (in_array($category, ['orders', 'bookings', 'rent_bookings'], true)) {
            $user->markNotificationCategorySeen($category);
        }

        return back();
    })->name('notifications.seen');

    Route::middleware('permission:manage_services')->group(function () {
        Route::get('services', [ServiceController::class, 'index'])->name('services.index');
        Route::get('services/create', [ServiceController::class, 'create'])->name('services.create');
        Route::post('services', [ServiceController::class, 'store'])->name('services.store');
        Route::get('services/{service}/edit', [ServiceController::class, 'edit'])->name('services.edit');
        Route::put('services/{service}', [ServiceController::class, 'update'])->name('services.update');
        Route::patch('services/{service}/toggle', [ServiceController::class, 'toggle'])->name('services.toggle');
        Route::patch('services/{service}/move', [ServiceController::class, 'move'])->name('services.move');
        Route::delete('services/{service}', [ServiceController::class, 'destroy'])->name('services.destroy');
    });

    Route::middleware('permission:manage_rent_cars')->group(function () {
        Route::get('rent-cars', [RentCarController::class, 'index'])->name('rent-cars.index');
        Route::get('rent-cars/create', [RentCarController::class, 'create'])->name('rent-cars.create');
        Route::post('rent-cars', [RentCarController::class, 'store'])->name('rent-cars.store');
        Route::patch('rent-cars/reorder', [RentCarController::class, 'reorder'])->name('rent-cars.reorder');
        Route::get('rent-cars/{rentCar}/edit', [RentCarController::class, 'edit'])->name('rent-cars.edit');
        Route::put('rent-cars/{rentCar}', [RentCarController::class, 'update'])->name('rent-cars.update');
        Route::patch('rent-cars/{rentCar}/toggle', [RentCarController::class, 'toggle'])->name('rent-cars.toggle');
        Route::patch('rent-cars/{rentCar}/move', [RentCarController::class, 'move'])->name('rent-cars.move');
        Route::patch('rent-cars/{rentCar}/home-slot', [RentCarController::class, 'updateHomeSlot'])->name('rent-cars.home-slot');
        Route::delete('rent-cars/{rentCar}', [RentCarController::class, 'destroy'])->name('rent-cars.destroy');

        Route::post('rent-car-categories', [RentCarCategoryController::class, 'store'])->name('rent-car-categories.store');
        Route::put('rent-car-categories/{rentCarCategory}', [RentCarCategoryController::class, 'update'])->name('rent-car-categories.update');
        Route::delete('rent-car-categories/{rentCarCategory}', [RentCarCategoryController::class, 'destroy'])->name('rent-car-categories.destroy');

        Route::get('rent-bookings', [RentBookingController::class, 'index'])->name('rent-bookings.index');
        Route::get('rent-routes', [RentBookingController::class, 'routesIndex'])->name('rent-routes.index');
        Route::post('rent-bookings', [RentBookingController::class, 'store'])->name('rent-bookings.store');
        Route::post('rent-bookings/bulk', [RentBookingController::class, 'bulkAction'])->name('rent-bookings.bulk');
        Route::put('rent-bookings/{rentCarBooking}', [RentBookingController::class, 'update'])->name('rent-bookings.update');
        Route::delete('rent-bookings/{rentCarBooking}', [RentBookingController::class, 'destroy'])->name('rent-bookings.destroy');
        Route::post('rent-bookings/routes', [RentBookingController::class, 'storeRoute'])->name('rent-bookings.routes.store');
        Route::delete('rent-bookings/routes/{rentCarRoute}', [RentBookingController::class, 'destroyRoute'])->name('rent-bookings.routes.destroy');
    });

    Route::middleware('permission:manage_products')->group(function () {
        Route::get('products', [ProductController::class, 'index'])->name('products.index');
        Route::get('product-orders', [ProductController::class, 'ordersIndex'])->name('product-orders.index');
        Route::patch('product-orders/payment-settings', [ProductController::class, 'updatePaymentSettings'])->name('product-orders.payment-settings');
        Route::get('stock', [ProductController::class, 'stockIndex'])->name('stock.index');
        Route::get('products/create', [ProductController::class, 'create'])->name('products.create');
        Route::post('products', [ProductController::class, 'store'])->name('products.store');
        Route::patch('products/reorder', [ProductController::class, 'reorder'])->name('products.reorder');
        Route::get('products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
        Route::put('products/{product}', [ProductController::class, 'update'])->name('products.update');
        Route::patch('products/{product}/toggle', [ProductController::class, 'toggle'])->name('products.toggle');
        Route::patch('products/{product}/move', [ProductController::class, 'move'])->name('products.move');
        Route::patch('products/{product}/stock', [ProductController::class, 'adjustStock'])->name('products.stock');
        Route::delete('products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

        Route::post('product-categories', [ProductCategoryController::class, 'store'])->name('product-categories.store');
        Route::put('product-categories/{productCategory}', [ProductCategoryController::class, 'update'])->name('product-categories.update');
        Route::delete('product-categories/{productCategory}', [ProductCategoryController::class, 'destroy'])->name('product-categories.destroy');

        Route::post('products/orders', [ProductController::class, 'storeOrder'])->name('products.orders.store');
        Route::post('products/orders/bulk', [ProductController::class, 'bulkOrderAction'])->name('products.orders.bulk');
        Route::put('products/orders/{productOrder}', [ProductController::class, 'updateOrder'])->name('products.orders.update');
        Route::delete('products/orders/{productOrder}', [ProductController::class, 'destroyOrder'])->name('products.orders.destroy');

        Route::get('suppliers', [SupplierController::class, 'index'])->name('suppliers.index');
        Route::post('suppliers', [SupplierController::class, 'storeSupplier'])->name('suppliers.store');
        Route::delete('suppliers/{supplier}', [SupplierController::class, 'destroySupplier'])->name('suppliers.destroy');
        Route::post('suppliers/purchases', [SupplierController::class, 'storePurchase'])->name('suppliers.purchases.store');
        Route::patch('suppliers/purchases/{stockPurchase}/payment', [SupplierController::class, 'updatePurchasePayment'])->name('suppliers.purchases.payment');
    });

    Route::middleware('permission:manage_bookings')->group(function () {
        Route::post('bookings/{booking}/assign', [JobCardController::class, 'assignFromBooking'])->name('bookings.assign');
        Route::patch('bookings/{booking}/status', [BookingController::class, 'updateStatus'])->name('bookings.status');
        Route::get('job-cards', [JobCardController::class, 'index'])->name('job-cards.index');
        Route::post('job-cards', [JobCardController::class, 'store'])->name('job-cards.store');
        Route::put('job-cards/{jobCard}', [JobCardController::class, 'update'])->name('job-cards.update');
        Route::delete('job-cards/{jobCard}', [JobCardController::class, 'destroy'])->name('job-cards.destroy');
    });

    Route::middleware('permission:manage_pos_accounts')->group(function () {
        Route::redirect('other-hisab', '/admin/cashbook');
        Route::get('cashbook', [CashbookController::class, 'index'])->name('cashbook.index');
        Route::post('cashbook', [CashbookController::class, 'store'])->name('cashbook.store');
        Route::put('cashbook/{ledgerEntry}', [CashbookController::class, 'update'])->name('cashbook.update');
        Route::delete('cashbook/{ledgerEntry}', [CashbookController::class, 'destroy'])->name('cashbook.destroy');
        Route::post('cashbook/categories', [CashbookController::class, 'storeCategory'])->name('cashbook.categories.store');
        Route::put('cashbook/categories/{ledgerCategory}', [CashbookController::class, 'updateCategory'])->name('cashbook.categories.update');
        Route::delete('cashbook/categories/{ledgerCategory}', [CashbookController::class, 'destroyCategory'])->name('cashbook.categories.destroy');

        Route::get('pos', [PosController::class, 'index'])->name('pos.index');
        Route::post('pos', [PosController::class, 'store'])->name('pos.store');
        Route::patch('pos/{posInvoice}/payment', [PosController::class, 'updatePayment'])->name('pos.payment');
        Route::post('pos/{posInvoice}/email', [PosController::class, 'sendEmail'])->name('pos.email');
        Route::delete('pos/{posInvoice}', [PosController::class, 'destroy'])->name('pos.destroy');

        Route::get('expenses', [ExpenseController::class, 'index'])->name('expenses.index');
        Route::post('expenses', [ExpenseController::class, 'store'])->name('expenses.store');
        Route::delete('expenses/{expense}', [ExpenseController::class, 'destroy'])->name('expenses.destroy');

        Route::get('profit-loss', [ProfitLossController::class, 'index'])->name('profit-loss.index');

    });

    Route::middleware(['permission:manage_employees', EmployeePrivacy::class])->group(function () {
        Route::get('attendance', [StaffAttendanceController::class, 'index'])->name('attendance.index');
        Route::post('attendance', [EmployeeAttendanceController::class, 'store'])->name('attendance.store');
        Route::get('employees', [EmployeeController::class, 'index'])->name('employees.index');
        Route::get('employees/options', [EmployeeController::class, 'options'])->name('employees.options');
        Route::get('employees/export', [EmployeeController::class, 'export'])->name('employees.export');
        Route::post('employees', [EmployeeController::class, 'store'])->name('employees.store');
        Route::put('employees/{employee}', [EmployeeController::class, 'update'])->name('employees.update');
        Route::get('employees/{employee}/account', [EmployeeController::class, 'account'])->name('employees.account');
        Route::post('employees/attendance', [EmployeeAttendanceController::class, 'store'])->name('employees.attendance.store');
        Route::delete('employees/{employee}/attendance/{date}', [EmployeeAttendanceController::class, 'destroy'])->name('employees.attendance.destroy');
        Route::post('employees/leaves', [EmployeeLeaveController::class, 'store'])->name('employees.leaves.store');
        Route::patch('employees/leaves/{leave}', [EmployeeLeaveController::class, 'review'])->name('employees.leaves.review');
        Route::post('employees/payments', [EmployeePaymentController::class, 'store'])->name('employees.payments.store');
        Route::patch('employees/payments/{payment}/void', [EmployeePaymentController::class, 'void'])->name('employees.payments.void');
    });

    Route::middleware('role:super-admin')->group(function () {
        Route::get('roles', [RoleController::class, 'index'])->name('roles.index');
        Route::post('roles/users', [RoleController::class, 'storeUser'])->name('roles.users.store');
        Route::put('roles/users/{user}', [RoleController::class, 'updateUser'])->name('roles.users.update');
        Route::delete('roles/users/{user}', [RoleController::class, 'destroyUser'])->name('roles.users.destroy');
        Route::patch('roles/permissions', [RoleController::class, 'updatePermission'])->name('roles.permissions.update');

        Route::get('audit-reports', [AuditReportController::class, 'index'])->name('audit-reports.index');
        Route::patch('audit-reports/retention', [AuditReportController::class, 'updateRetention'])->name('audit-reports.retention');
        Route::post('audit-reports/prune', [AuditReportController::class, 'pruneNow'])->name('audit-reports.prune');

        Route::get('site-settings', [SiteSettingsController::class, 'index'])->name('site-settings.index');
        Route::patch('site-settings', [SiteSettingsController::class, 'update'])->name('site-settings.update');
        Route::get('authentication-settings', [AuthenticationSettingsController::class, 'index'])->name('authentication-settings.index');
        Route::patch('authentication-settings', [AuthenticationSettingsController::class, 'update'])->name('authentication-settings.update');
        Route::patch('site-settings/email-verification', [AuthenticationSettingsController::class, 'update'])->name('site-settings.email-verification');

        Route::get('faqs', [FaqController::class, 'index'])->name('faqs.index');
        Route::post('faqs', [FaqController::class, 'store'])->name('faqs.store');
        Route::put('faqs/{index}', [FaqController::class, 'update'])->name('faqs.update');
        Route::patch('faqs/{index}/toggle', [FaqController::class, 'toggle'])->name('faqs.toggle');
        Route::patch('faqs/{index}/move', [FaqController::class, 'move'])->name('faqs.move');
        Route::delete('faqs/{index}', [FaqController::class, 'destroy'])->name('faqs.destroy');

        Route::get('reviews', [ReviewModerationController::class, 'index'])->name('reviews.index');
        Route::patch('reviews/{customerReview}/toggle', [ReviewModerationController::class, 'toggle'])->name('reviews.toggle');
        Route::delete('reviews/{customerReview}', [ReviewModerationController::class, 'destroy'])->name('reviews.destroy');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
