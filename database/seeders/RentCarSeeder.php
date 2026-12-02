<?php

namespace Database\Seeders;

use App\Models\RentCar;
use Illuminate\Database\Seeder;

class RentCarSeeder extends Seeder
{
    public function run(): void
    {
        $cars = [
            [
                'slug' => 'private-premio',
                'category' => 'Private Car',
                'seat_group' => '4',
                'models' => 'Toyota Premio / Allion / Axio',
                'bengali' => 'প্রাইভেট কার (প্রিমিও, এলিয়ন, এক্সিও)',
                'passengers' => '4 Passengers + Chauffeur',
                'luggage' => '2-3 Luggage Suitcases',
                'image' => 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
                'description' => 'Executive air-conditioned sedans with plush interiors for city commuting, corporate delegations, and airport drops.',
                'suitable' => 'Business appointments, airport transfer & city travel',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'slug' => 'private-fielder',
                'category' => 'Private Car',
                'seat_group' => '4',
                'models' => 'Toyota Corolla Fielder Hybrid',
                'bengali' => 'স্টেশন ওয়াগন (টয়োটা ফিল্ডার / প্রোবক্স)',
                'passengers' => '4 Passengers + Chauffeur',
                'luggage' => '4 Large Suitcases',
                'image' => 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80',
                'description' => 'Fuel-efficient hybrid estate wagon with extra rear cargo space for highway travel and luggage-heavy airport pickups.',
                'suitable' => 'Highway trips, extra luggage & corporate field visits',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'slug' => 'noah-x-voxy',
                'category' => 'Noah Microbus',
                'seat_group' => '7-8',
                'models' => 'Toyota Noah / Voxy Deluxe',
                'bengali' => 'নোহা মাইক্রোবাস (৭-৮ সিটার ফ্যামিলি কার)',
                'passengers' => '7 to 8 Passengers + Chauffeur',
                'luggage' => '4-5 Large Suitcases',
                'image' => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
                'description' => 'Spacious multi-purpose microbus with dual central AC and captain reclining seats. The gold standard for family tours.',
                'suitable' => 'Family tours, wedding parties & inter-district trips',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'slug' => 'hiace-super-gl',
                'category' => 'HiAce Van',
                'seat_group' => '11-14',
                'models' => 'Toyota HiAce Super GL / Commuter',
                'bengali' => 'হাইস মাইক্রোবাস (১১-১৪ সিটার কর্পোরেট ভ্যান)',
                'passengers' => '11 to 14 Passengers + Chauffeur',
                'luggage' => 'High-Capacity Cargo Volume',
                'image' => 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
                'description' => 'Heavy-duty commercial commuter van built for factory groups, corporate employee shuttles, and long-distance tours.',
                'suitable' => 'Industrial factory shuttles & large tour groups',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'slug' => 'suv-harrier',
                'category' => 'SUV',
                'seat_group' => '4',
                'models' => 'Toyota Harrier / Prado VIP',
                'bengali' => 'প্রিমিয়াম এসইউভি (হ্যারিয়ার / প্র্যাডো)',
                'passengers' => '4 to 6 Passengers + Chauffeur',
                'luggage' => '4 Large Suitcases',
                'image' => 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
                'description' => 'High-clearance executive SUV engineered for VIP guests, diplomatic travel, and rough-road comfort across Bangladesh.',
                'suitable' => 'VIP protocol, executive travel & all-terrain comfort',
                'sort_order' => 5,
                'is_active' => true,
            ],
        ];

        foreach ($cars as $car) {
            RentCar::updateOrCreate(
                ['slug' => $car['slug']],
                $car
            );
        }
    }
}
