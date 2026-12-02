<?php

namespace Database\Seeders;

use App\Models\RentCar;
use App\Models\RentCarRoute;
use Illuminate\Database\Seeder;

class RentCarRouteSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn(static::class . ' is disabled in production to protect live data.');

            return;
        }
        $premio = RentCar::where('slug', 'private-premio')->first();
        $noah = RentCar::where('slug', 'noah-x-voxy')->first();
        $hiace = RentCar::where('slug', 'hiace-super-gl')->first();
        $suv = RentCar::where('slug', 'suv-harrier')->first();

        $routes = [
            [
                'rent_car_id' => $premio?->id,
                'from_location' => 'Porabari Bazar, Gazipur',
                'to_location' => 'Dhaka Airport (HSIA)',
                'one_way_fare' => 2500,
                'round_trip_fare' => 4200,
                'estimated_duration' => '1.5 Hours',
            ],
            [
                'rent_car_id' => $premio?->id,
                'from_location' => 'Porabari Bazar, Gazipur',
                'to_location' => 'Gulshan / Banani / Motijheel',
                'one_way_fare' => 3000,
                'round_trip_fare' => 5000,
                'estimated_duration' => '2 Hours',
            ],
            [
                'rent_car_id' => $noah?->id,
                'from_location' => 'Porabari Bazar, Gazipur',
                'to_location' => 'Dhaka Airport (HSIA)',
                'one_way_fare' => 3500,
                'round_trip_fare' => 6000,
                'estimated_duration' => '1.5 Hours',
            ],
            [
                'rent_car_id' => $noah?->id,
                'from_location' => 'Gazipur',
                'to_location' => 'Sylhet City (Full Day)',
                'one_way_fare' => 9500,
                'round_trip_fare' => 14500,
                'estimated_duration' => '5 Hours',
            ],
            [
                'rent_car_id' => $hiace?->id,
                'from_location' => 'Porabari Bazar, Gazipur',
                'to_location' => 'Dhaka Industrial Shuttle (Full Day)',
                'one_way_fare' => 5500,
                'round_trip_fare' => 7500,
                'estimated_duration' => 'Full Day',
            ],
            [
                'rent_car_id' => $suv?->id,
                'from_location' => 'Porabari Bazar, Gazipur',
                'to_location' => 'Dhaka Diplomatic Zone / VIP',
                'one_way_fare' => 6500,
                'round_trip_fare' => 11000,
                'estimated_duration' => '2 Hours',
            ],
        ];

        foreach ($routes as $route) {
            RentCarRoute::updateOrCreate(
                [
                    'rent_car_id' => $route['rent_car_id'],
                    'from_location' => $route['from_location'],
                    'to_location' => $route['to_location'],
                ],
                [
                    'one_way_fare' => $route['one_way_fare'],
                    'round_trip_fare' => $route['round_trip_fare'],
                    'estimated_duration' => $route['estimated_duration'],
                    'is_active' => true,
                ]
            );
        }
    }
}
