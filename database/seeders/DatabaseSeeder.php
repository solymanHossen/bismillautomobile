<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $defaultAccounts = [
            [
                'name' => 'Md. Arif Billah',
                'email' => 'admin@bismillahauto.com',
                'phone' => '+880 1723-955460',
                'role' => UserRole::SuperAdmin->value,
                'password' => Hash::make('12345678'),
            ],
            [
                'name' => 'Md. Foysal Ahmed',
                'email' => 'staff@bismillahauto.com',
                'phone' => '+880 1946-949100',
                'role' => UserRole::Staff->value,
                'password' => Hash::make('12345678'),
            ],
            [
                'name' => 'Customer Account',
                'email' => 'customer@bismillahauto.com',
                'phone' => '+880 1700-000000',
                'role' => UserRole::Customer->value,
                'password' => Hash::make('12345678'),
            ],
        ];

        foreach ($defaultAccounts as $account) {
            User::updateOrCreate(
                ['email' => $account['email']],
                [
                    'name' => $account['name'],
                    'phone' => $account['phone'],
                    'role' => $account['role'],
                    'password' => $account['password'],
                    'email_verified_at' => now(),
                ]
            );
        }

        $this->call([
            WorkshopServiceSeeder::class,
            RentCarSeeder::class,
            RentCarRouteSeeder::class,
            ProductSeeder::class,
            CustomerReviewSeeder::class,
            RolePermissionSeeder::class,
        ]);
    }
}
