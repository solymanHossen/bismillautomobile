<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\VaultEntry;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class VaultAccessController extends Controller
{
    public function users(Request $request): JsonResponse
    {
        Gate::authorize('create', VaultEntry::class);
        $input = $request->validate(['q' => ['nullable', 'string', 'max:100']]);
        $query = User::query()->where('role', '!=', UserRole::SuperAdmin->value);
        if (filled($input['q'] ?? null)) {
            $query->where(fn ($q) => $q->where('name', 'like', '%'.$input['q'].'%')->orWhere('email', 'like', '%'.$input['q'].'%'));
        }

        return response()->json(['users' => $query->orderBy('name')->limit(20)->get(['id', 'name', 'email', 'role'])]);
    }

    public function show(string $entry): JsonResponse
    {
        $record = VaultEntry::query()->where('public_id', $entry)->firstOrFail();
        Gate::authorize('update', $record);
        $grants = $record->grants()->with('user:id,name,email,role')->get();

        return response()->json([
            'roles' => $grants->whereNotNull('role')->map(fn ($grant) => $grant->only(['role', 'can_view', 'can_reveal', 'can_download']))->values(),
            'users' => $grants->whereNotNull('user_id')->map(fn ($grant) => [
                'user' => $grant->user?->only(['id', 'name', 'email', 'role']),
                'can_view' => $grant->can_view, 'can_reveal' => $grant->can_reveal, 'can_download' => $grant->can_download,
            ])->filter(fn ($grant) => $grant['user'] !== null)->values(),
        ]);
    }

    public function update(Request $request, string $entry): JsonResponse
    {
        $record = VaultEntry::query()->where('public_id', $entry)->firstOrFail();
        Gate::authorize('update', $record);
        $data = $request->validate([
            'roles' => ['present', 'array', 'max:2'],
            'roles.*.role' => ['required', 'distinct', Rule::in([UserRole::Staff->value, UserRole::Customer->value])],
            'users' => ['present', 'array', 'max:100'],
            'users.*.id' => ['required', 'integer', 'distinct', Rule::exists('users', 'id')->where(fn ($query) => $query->where('role', '!=', UserRole::SuperAdmin->value))],
            'roles.*.can_view' => ['required', 'boolean'], 'roles.*.can_reveal' => ['required', 'boolean'], 'roles.*.can_download' => ['required', 'boolean'],
            'users.*.can_view' => ['required', 'boolean'], 'users.*.can_reveal' => ['required', 'boolean'], 'users.*.can_download' => ['required', 'boolean'],
        ]);

        DB::transaction(function () use ($record, $data): void {
            $record = VaultEntry::query()->lockForUpdate()->findOrFail($record->id);
            $record->grants()->delete();
            foreach (['roles', 'users'] as $type) {
                foreach ($data[$type] as $grant) {
                    $view = $grant['can_view'] || $grant['can_reveal'] || $grant['can_download'];
                    if (! $view) {
                        continue;
                    }
                    $record->grants()->create([
                        'role' => $type === 'roles' ? $grant['role'] : null,
                        'user_id' => $type === 'users' ? $grant['id'] : null,
                        'can_view' => true, 'can_reveal' => $grant['can_reveal'], 'can_download' => $grant['can_download'],
                    ]);
                }
            }
            $record->touch();
            AuditLogger::log(event: 'updated', module: 'vault', description: 'Updated vault item access permissions', auditable: $record, newValues: [
                'roles' => $data['roles'], 'users' => $data['users'],
            ]);
        });

        return response()->json(['message' => 'Access permissions updated.']);
    }
}
