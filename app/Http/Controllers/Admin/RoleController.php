<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\RolePermission;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    public function index(): Response
    {
        $roleCounts = User::query()
            ->selectRaw('role, COUNT(*) as aggregate')
            ->groupBy('role')
            ->pluck('aggregate', 'role');

        $roleDescriptions = [
            UserRole::SuperAdmin->value => 'Full system control over workshop services, role permissions, user accounts, and bookings.',
            UserRole::Staff->value => 'Operational access to view and manage customer workshop & rental bookings.',
            UserRole::Customer->value => 'Standard client access to book services, track personal requests, and manage profile.',
        ];

        $roles = collect(UserRole::cases())->map(fn (UserRole $role) => [
            'value' => $role->value,
            'label' => $role->label(),
            'description' => $roleDescriptions[$role->value] ?? '',
            'userCount' => (int) ($roleCounts[$role->value] ?? 0),
        ])->values();

        $catalog = collect(RolePermission::catalog())->map(fn (array $meta, string $key) => [
            'key' => $key,
            'label' => $meta['label'],
            'description' => $meta['description'],
            'group' => $meta['group'],
        ])->values();

        return Inertia::render('admin/roles', [
            'users' => User::query()
                ->orderByRaw("CASE role WHEN 'super-admin' THEN 1 WHEN 'staff' THEN 2 WHEN 'customer' THEN 3 ELSE 4 END")
                ->latest()
                ->get(['id', 'name', 'email', 'phone', 'role', 'created_at']),
            'roles' => $roles,
            'permissionsCatalog' => $catalog,
            'permissionMatrix' => RolePermission::matrix(),
        ]);
    }

    public function storeUser(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['required', Rule::in(UserRole::values())],
            'password' => ['required', 'string', 'min:8'],
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'role' => $validated['role'],
            'password' => Hash::make($validated['password']),
            'email_verified_at' => now(),
        ]);

        return back()->with('success', "Account \"{$validated['name']}\" created with role {$validated['role']}.");
    }

    public function updateUser(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['required', Rule::in(UserRole::values())],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        if ($user->id === $request->user()->id && $validated['role'] !== UserRole::SuperAdmin->value) {
            return back()->withErrors([
                'role' => 'You cannot demote your own Super Admin account.',
            ]);
        }

        if ($user->isSuperAdmin() && $validated['role'] !== UserRole::SuperAdmin->value) {
            $superAdminCount = User::query()->where('role', UserRole::SuperAdmin->value)->count();
            if ($superAdminCount <= 1) {
                return back()->withErrors([
                    'role' => 'At least one Super Admin account must remain in the system.',
                ]);
            }
        }

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'role' => $validated['role'],
        ];

        if (! empty($validated['password'])) {
            $payload['password'] = Hash::make($validated['password']);
        }

        $user->update($payload);

        return back()->with('success', "Updated \"{$user->name}\" ({$validated['role']}).");
    }

    public function destroyUser(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()->id) {
            return back()->withErrors([
                'user' => 'You cannot delete your currently signed-in account.',
            ]);
        }

        if ($user->isSuperAdmin()) {
            $superAdminCount = User::query()->where('role', UserRole::SuperAdmin->value)->count();
            if ($superAdminCount <= 1) {
                return back()->withErrors([
                    'user' => 'Cannot delete the last remaining Super Admin account.',
                ]);
            }
        }

        $name = $user->name;
        $user->delete();

        return back()->with('success', "Removed user \"{$name}\".");
    }

    public function updatePermission(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', Rule::in(UserRole::values())],
            'permission' => ['required', Rule::in(array_keys(RolePermission::catalog()))],
            'granted' => ['required', 'boolean'],
        ]);

        if ($validated['role'] === UserRole::SuperAdmin->value) {
            return back()->withErrors([
                'permission' => 'Super Admin always retains full system permissions.',
            ]);
        }

        RolePermission::updateOrCreate(
            [
                'role' => $validated['role'],
                'permission' => $validated['permission'],
            ],
            [
                'granted' => $validated['granted'],
            ]
        );

        return back()->with('success', 'Role permission matrix updated.');
    }
}
