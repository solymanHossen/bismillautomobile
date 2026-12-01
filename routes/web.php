<?php

use App\Http\Controllers\BookingController;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'flash' => [
            'success' => session('success'),
            'booking' => session('booking'),
        ],
    ]);
})->name('home');

Route::get('/services/{slug}', function (string $slug) {
    $allowed = ['dent-repair', 'paint', 'engine', 'gearbox', 'car-wash'];
    abort_unless(in_array($slug, $allowed, true), 404);

    return Inertia::render('services/show', [
        'slug' => $slug,
        'flash' => [
            'success' => session('success'),
            'booking' => session('booking'),
        ],
    ]);
})->name('services.show');

Route::get('/products/{slug}', function (string $slug) {
    $allowed = [
        'toyota-genuine-engine-oil-0w20',
        'akebono-ceramic-brake-pads',
        'denso-iridium-spark-plugs',
        'kyb-excel-g-shock-absorber',
        'vic-oil-air-filter-kit',
        'hamko-sealed-maintenance-free-battery',
        'toyota-super-cvt-fe-fluid',
    ];
    abort_unless(in_array($slug, $allowed, true), 404);

    return Inertia::render('products/show', [
        'slug' => $slug,
    ]);
})->name('products.show');

Route::post('/bookings', [BookingController::class, 'store'])->name('bookings.store');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        $user = request()->user();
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

        return Inertia::render('dashboard', [
            'stats' => [
                'totalBookings' => (clone $bookingsQuery)->count(),
                'workshopBookings' => (clone $bookingsQuery)->where('division', 'workshop')->count(),
                'rentalBookings' => (clone $bookingsQuery)->where('division', 'rental')->count(),
                'totalUsers' => $isStaffOrAdmin ? User::count() : null,
            ],
            'recentBookings' => (clone $bookingsQuery)->latest()->take(6)->get([
                'id',
                'reference_code',
                'division',
                'full_name',
                'phone',
                'service_or_vehicle',
                'preferred_date',
                'status',
                'created_at',
            ]),
        ]);
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
