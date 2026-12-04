<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\CustomerReview;
use App\Models\EmployeeLeave;
use App\Models\JobCard;
use App\Models\Product;
use App\Models\ProductOrder;
use App\Models\RentCarBooking;
use App\Models\User;

class AdminSidebarCounts
{
    /** Actionable totals, independent of whether a notification has been read. */
    public function forUser(?User $user, array $permissions): ?array
    {
        if (! $user || (! $user->isSuperAdmin() && ! $user->isStaff())) {
            return null;
        }

        $can = fn (string $permission): bool => $user->isSuperAdmin() || ($permissions[$permission] ?? false);

        return [
            'orders' => $can('manage_products') ? ProductOrder::where('order_status', 'pending')->count() : 0,
            'bookings' => ($can('manage_bookings') || $can('view_all_bookings')) ? Booking::where('status', 'pending')->count() : 0,
            'jobCards' => $can('manage_bookings') ? JobCard::where('stage', 'inspection')->count() : 0,
            'rentBookings' => $can('manage_rent_cars') ? RentCarBooking::where('trip_status', 'pending')->count() : 0,
            'lowStock' => $can('manage_products') ? Product::where('is_active', true)->where('stock_qty', '<=', 5)->count() : 0,
            'employeeLeaves' => $can('manage_employees') ? EmployeeLeave::where('status', 'pending')->count() : 0,
            'reviews' => $user->isSuperAdmin() ? CustomerReview::where('is_approved', false)->count() : 0,
        ];
    }
}
