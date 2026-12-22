<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmailVerificationPromptController extends Controller
{
    /**
     * Show the email verification prompt page.
     */
    public function __invoke(Request $request): Response|RedirectResponse
    {
        $redirect = (string) $request->query('redirect', '');
        if ($redirect !== '' && str_starts_with($redirect, '/') && ! str_starts_with($redirect, '//') && ! str_starts_with($redirect, '/verify-email')) {
            $request->session()->put('url.intended', $redirect);
        }

        return $request->user()->hasVerifiedEmail()
            ? redirect()->intended($request->user()->homeRoute())
            : Inertia::render('auth/verify-email', [
                'status' => $request->session()->get('status'),
                'email' => $request->user()->email,
            ]);
    }
}
