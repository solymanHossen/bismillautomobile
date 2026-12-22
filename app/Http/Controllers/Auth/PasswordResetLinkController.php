<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\EmailOtp;
use App\Models\User;
use App\Notifications\PasswordResetOtpNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PasswordResetLinkController extends Controller
{
    /**
     * Show the password reset OTP request page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Send a 6-digit password reset OTP to the user's email.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email'],
        ]);

        $user = User::query()->where('email', $validated['email'])->first();

        if ($user) {
            $otp = EmailOtp::issue($user->email, 'reset_password');
            try {
                $user->notify(new PasswordResetOtpNotification($otp));
            } catch (\Throwable $e) {
                report($e);

                return back()->withErrors([
                    'email' => 'Could not deliver the reset code right now. Please try again in a moment.',
                ]);
            }
        }

        return redirect()
            ->route('password.reset.otp', ['email' => $validated['email']])
            ->with('status', 'If an account exists for that email, a 6-digit reset code has been sent.');
    }
}
