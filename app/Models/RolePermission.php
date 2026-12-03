<?php

namespace App\Models;

use App\Enums\UserRole;
use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;

class RolePermission extends Model
{
    use Auditable;

    public function auditModuleName(): string
    {
        return 'permissions';
    }

    /** @return list<string> */
    public function auditEvents(): array
    {
        return ['updated', 'deleted'];
    }

    /** @return list<string> */
    public function auditWatchFields(): array
    {
        return ['role', 'permission', 'granted'];
    }

    protected $fillable = [
        'role',
        'permission',
        'granted',
    ];

    protected function casts(): array
    {
        return [
            'granted' => 'boolean',
        ];
    }

    /**
     * Canonical permission catalog with default grants per role.
     *
     * @return array<string, array{label: string, description: string, group: string, defaults: array<string, bool>}>
     */
    public static function catalog(): array
    {
        return [
            'view_dashboard' => [
                'label' => 'Access Dashboard',
                'description' => 'Sign in and view the personal or operational dashboard.',
                'group' => 'General',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => true,
                    UserRole::Customer->value => true,
                ],
            ],
            'book_services' => [
                'label' => 'Create Service & Rental Bookings',
                'description' => 'Submit workshop service and Sky Net car rental bookings.',
                'group' => 'Bookings',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => true,
                    UserRole::Customer->value => true,
                ],
            ],
            'view_all_bookings' => [
                'label' => 'View All Customer Bookings',
                'description' => 'Inspect every customer booking across Workshop and Rental divisions.',
                'group' => 'Bookings',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => true,
                    UserRole::Customer->value => false,
                ],
            ],
            'manage_bookings' => [
                'label' => 'Update Booking Status',
                'description' => 'Approve, schedule, or mark workshop & rental bookings as completed.',
                'group' => 'Bookings',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => true,
                    UserRole::Customer->value => false,
                ],
            ],
            'manage_services' => [
                'label' => 'Manage Workshop Services',
                'description' => 'Create, edit, reorder, activate, or remove dynamic website services.',
                'group' => 'Administration',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => false,
                    UserRole::Customer->value => false,
                ],
            ],
            'manage_rent_cars' => [
                'label' => 'Manage Rent Cars',
                'description' => 'Create, edit, reorder, activate, or remove Sky Net rental vehicles.',
                'group' => 'Administration',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => false,
                    UserRole::Customer->value => false,
                ],
            ],
            'manage_products' => [
                'label' => 'Manage Products & Orders',
                'description' => 'Buy/sell car parts & vehicles, manage inventory, and process customer orders.',
                'group' => 'Administration',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => false,
                    UserRole::Customer->value => false,
                ],
            ],
            'manage_pos_accounts' => [
                'label' => 'POS, Expenses & Profit/Loss',
                'description' => 'Operate counter POS billing, record daily expenses, and view Profit & Loss reports.',
                'group' => 'Administration',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => false,
                    UserRole::Customer->value => false,
                ],
            ],
            'manage_employees' => [
                'label' => 'Manage Employees & Payroll',
                'description' => 'Manage employee profiles, attendance, leave, wages, advances and loans.',
                'group' => 'Administration',
                'defaults' => [UserRole::SuperAdmin->value => true, UserRole::Staff->value => false, UserRole::Customer->value => false],
            ],
            'manage_users' => [
                'label' => 'Manage User Accounts',
                'description' => 'Create accounts, update profiles, and manage staff or customer users.',
                'group' => 'Administration',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => false,
                    UserRole::Customer->value => false,
                ],
            ],
            'manage_roles' => [
                'label' => 'Manage Roles & Permissions',
                'description' => 'Assign user roles and configure role-level permission access.',
                'group' => 'Administration',
                'defaults' => [
                    UserRole::SuperAdmin->value => true,
                    UserRole::Staff->value => false,
                    UserRole::Customer->value => false,
                ],
            ],
        ];
    }

    /**
     * Build a role -> permission -> bool matrix merged with defaults.
     *
     * @return array<string, array<string, bool>>
     */
    public static function matrix(): array
    {
        $catalog = self::catalog();
        $stored = self::query()->get()->groupBy('role');
        $matrix = [];

        foreach (UserRole::cases() as $roleCase) {
            $roleValue = $roleCase->value;
            $roleRows = $stored->get($roleValue, collect())->keyBy('permission');
            $matrix[$roleValue] = [];

            foreach ($catalog as $permKey => $meta) {
                $default = $meta['defaults'][$roleValue] ?? false;
                // Super Admin always retains full system permissions.
                $matrix[$roleValue][$permKey] = $roleValue === UserRole::SuperAdmin->value
                    ? true
                    : ($roleRows->has($permKey) ? (bool) $roleRows->get($permKey)->granted : $default);
            }
        }

        return $matrix;
    }

    public static function hasPermission(UserRole|string $role, string $permission): bool
    {
        $roleValue = $role instanceof UserRole ? $role->value : $role;

        if ($roleValue === UserRole::SuperAdmin->value) {
            return true;
        }

        $record = self::query()
            ->where('role', $roleValue)
            ->where('permission', $permission)
            ->first();

        if ($record) {
            return (bool) $record->granted;
        }

        return self::catalog()[$permission]['defaults'][$roleValue] ?? false;
    }
}
