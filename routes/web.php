<?php

use App\Http\Controllers\BookingController;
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
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
