<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomerReview;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ReviewModerationController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/reviews', [
            'reviews' => CustomerReview::query()
                ->latest()
                ->get()
                ->map
                ->toFrontendArray()
                ->values(),
        ]);
    }

    public function toggle(CustomerReview $customerReview): RedirectResponse
    {
        $customerReview->update([
            'is_approved' => ! $customerReview->is_approved,
        ]);

        $state = $customerReview->is_approved ? 'approved' : 'hidden';

        AuditLogger::log(
            event: 'toggled',
            module: 'reviews',
            description: "Marked customer review by {$customerReview->customer_name} as {$state}",
        );

        return back()->with('success', "Review marked as {$state}.");
    }

    public function destroy(CustomerReview $customerReview): RedirectResponse
    {
        $name = $customerReview->customer_name;
        $customerReview->delete();

        AuditLogger::log(
            event: 'deleted',
            module: 'reviews',
            description: "Deleted customer review by {$name}",
        );

        return back()->with('success', 'Customer review deleted.');
    }
}
