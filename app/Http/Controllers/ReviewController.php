<?php

namespace App\Http\Controllers;

use App\Models\CustomerReview;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ReviewController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'service_or_item' => ['required', 'string', 'max:160'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['required', 'string', 'min:5', 'max:600'],
            'reference_type' => ['nullable', Rule::in(['booking', 'rent_booking', 'product_order', 'general'])],
            'reference_id' => ['nullable', 'integer', 'min:1'],
        ]);

        $user = $request->user();
        $refType = $validated['reference_type'] ?? 'general';
        $refId = $validated['reference_id'] ?? null;

        if ($user && $refId && $refType !== 'general') {
            $alreadyReviewed = CustomerReview::query()
                ->where('user_id', $user->id)
                ->where('reference_type', $refType)
                ->where('reference_id', $refId)
                ->exists();

            if ($alreadyReviewed) {
                return back()->withErrors([
                    'comment' => 'You have already submitted a review for this item.',
                ]);
            }
        }

        CustomerReview::create([
            'user_id' => $user?->id,
            'customer_name' => trim($validated['customer_name']),
            'service_or_item' => trim($validated['service_or_item']),
            'reference_type' => $refType,
            'reference_id' => $refId,
            'rating' => (int) $validated['rating'],
            'comment' => trim($validated['comment']),
            'is_approved' => false,
        ]);

        return back()->with('success', 'Thank you! Your review has been submitted and will appear after admin approval.');
    }
}
