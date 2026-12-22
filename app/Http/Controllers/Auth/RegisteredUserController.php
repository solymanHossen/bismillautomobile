<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuthenticationSettings;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(Request $request): Response
    {
        $redirect = (string) $request->query('redirect', '');
        if ($redirect !== '' && str_starts_with($redirect, '/') && ! str_starts_with($redirect, '//') && ! str_starts_with($redirect, '/login') && ! str_starts_with($redirect, '/register')) {
            $request->session()->put('url.intended', $redirect);
        }

        return Inertia::render('auth/register', [
            'redirectTo' => $redirect !== '' && str_starts_with($redirect, '/') && ! str_starts_with($redirect, '//') ? $redirect : null,
            'bookingIntent' => $request->boolean('booking'),
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'phone' => 'nullable|string|max:32',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'role' => UserRole::Customer->value,
            'password' => Hash::make($request->password),
        ]);

        if (AuthenticationSettings::isEmailVerificationEnabled()) {
            try {
                event(new Registered($user));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        Auth::login($user);

        if (AuthenticationSettings::isEmailVerificationEnabled() && ! $user->hasVerifiedEmail()) {
            return redirect()->route('verification.notice');
        }

        return redirect()->intended($user->homeRoute());
    }
}
