<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\RolePermission;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn(static::class . ' is disabled in production to protect live data.');

            return;
        }
        foreach (RolePermission::catalog() as $permission => $meta) {
            foreach (UserRole::cases() as $roleCase) {
                $role = $roleCase->value;
                $granted = $meta['defaults'][$role] ?? false;

                RolePermission::updateOrCreate(
                    ['role' => $role, 'permission' => $permission],
                    ['granted' => $granted]
                );
            }
        }
    }
}
