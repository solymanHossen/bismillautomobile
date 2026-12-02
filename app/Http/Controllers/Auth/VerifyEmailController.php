<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\EmailOtp;
use Illuminate\Auth\Events\Verified;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class VerifyEmailController extends Controller
{
    /**
     * Mark the authenticated user's email address as verified (signed link fallback).
     */
    public function __invoke(EmailVerificationRequest $request): RedirectResponse
    {
        $home = $request->user()->homeRoute();

        if ($request->user()->hasVerifiedEmail()) {
            return redirect()->intended($home.'?verified=1');
        }

        if ($request->user()->markEmailAsVerified()) {
            /** @var MustVerifyEmail $user */
            $user = $request->user();

            event(new Verified($user));
        }

        return redirect()->intended($home.'?verified=1');
    }

    /**
     * Verify the authenticated user's email using a 6-digit OTP.
     *
     * @throws ValidationException
     */
    public function verifyOtp(Request $request): RedirectResponse
    {
        $request->validate([
            'otp' => ['required', 'string', 'digits:6'],
        ]);

        $user = $request->user();
        $home = $user->homeRoute();

        if ($user->hasVerifiedEmail()) {
            return redirect()->intended($home.'?verified=1');
        }

        if (! EmailOtp::verify($user->email, 'verify_email', (string) $request->input('otp'))) {
            throw ValidationException::withMessages([
                'otp' => ['The verification code is invalid or has expired. Please request a new code.'],
            ]);
        }

        if ($user->markEmailAsVerified()) {
            /** @var MustVerifyEmail $verifiedUser */
            $verifiedUser = $user;

            event(new Verified($verifiedUser));
        }

        return redirect()->intended($home.'?verified=1');
    }
}
