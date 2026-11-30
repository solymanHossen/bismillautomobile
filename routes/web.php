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

Route::post('/bookings', [BookingController::class, 'store'])->name('bookings.store');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
