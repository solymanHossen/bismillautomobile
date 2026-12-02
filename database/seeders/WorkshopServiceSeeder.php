<?php

namespace Database\Seeders;

use App\Models\WorkshopService;
use Illuminate\Database\Seeder;

class WorkshopServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'slug' => 'dent-repair',
                'title' => 'Dent Repair',
                'subtitle' => 'Chassis & Body',
                'service_key' => 'Dent Repair',
                'icon_name' => 'hammer',
                'icon_image' => '/images/services/dent-repair.png',
                'headline_main' => 'Precision dent.',
                'headline_accent' => 'Factory alignment.',
                'description' => 'Hydraulic chassis bench straightening, laser body-frame measurement, and paintless dent removal at our Porabari Bazar workshop bay.',
                'hero_image' => 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1600&q=85',
                'gallery' => [
                    [
                        'url' => 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Hydraulic Panel & Fender Restoration',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Door & Hood Gap Symmetry Check',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Post-Collision Final Body Finish',
                    ],
                ],
                'turnaround' => 'Same Day – 48 Hours',
                'warranty' => '2-Year Structural Integrity',
                'bay_spec' => 'Hydraulic Frame Puller',
                'vehicle_scope' => 'All Sedans, SUVs, Noah & HiAce',
                'included_checks' => [
                    'Laser chassis & suspension mounting point alignment check',
                    'Paintless Dent Repair (PDR) for minor door & fender dings',
                    'Precision sheet-metal panel beating with minimal body filler',
                    'Anti-corrosion zinc-rich primer sealing on bare metal',
                    'Door latch, trunk seal, and hood panel gap verification',
                    'Pre-paint surface leveling and block-sanding inspection',
                ],
                'equipment' => [
                    'Hydraulic 10-Ton Chassis Bench Puller',
                    'Digital Ultrasonic Dent & Spot Welder',
                    'LED PDR Line-Board Reflection Scanners',
                    'OEM Body Dimension Reference Gauges',
                ],
                'faqs' => [
                    [
                        'q' => 'Can minor door dents be fixed without repainting?',
                        'a' => 'Yes. If the factory clear coat is unbroken, our Paintless Dent Repair (PDR) rods massage the panel back to original contour without disturbing the OEM paint.',
                    ],
                    [
                        'q' => 'Do you repair accident-damaged chassis rails?',
                        'a' => 'Yes, our hydraulic frame bench pulls bent front aprons, radiator supports, and side rails back to factory millimeter tolerances.',
                    ],
                ],
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'slug' => 'paint',
                'title' => 'Paint',
                'subtitle' => 'Oven Bake Gloss',
                'service_key' => 'Oven Bake Paint',
                'icon_name' => 'spray-can',
                'icon_image' => '/images/services/paint.png',
                'headline_main' => 'Showroom gloss.',
                'headline_accent' => 'Zero dust.',
                'description' => 'Temperature-controlled sealed bake-oven spray booth with computerized OEM color matching and multi-layer 2K polyurethane clear coat.',
                'hero_image' => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=85',
                'gallery' => [
                    [
                        'url' => 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Mirror-Finish 2K Clear Coat Curing',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Pearl & Metallic Shade Matching',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Full-Body & Bumper Refinishing',
                    ],
                ],
                'turnaround' => '24 – 72 Hours',
                'warranty' => '3-Year Color & Gloss',
                'bay_spec' => 'Sealed Heated Oven Booth',
                'vehicle_scope' => 'Pearl White, Metallic & Solid OEM',
                'included_checks' => [
                    'Computerized OEM paint-code spectrometry shade matching',
                    'Full masking of glass, trim, emblems, and rubber weatherstrips',
                    'High-build 2K epoxy primer and infrared panel curing',
                    'Dust-free heated bake booth basecoat + 2K clear-coat application',
                    'Multi-stage wet sanding (1500–3000 grit) for glass-flat reflection',
                    'Final rotary & dual-action ceramic glaze polishing',
                ],
                'equipment' => [
                    'Pressurized Downdraft Heated Paint Booth',
                    'HVLP Precision Gravity Spray Guns',
                    'Digital Color Spectrophotometer',
                    'Dual-Action Orbital & Rotary Polishers',
                ],
                'faqs' => [
                    [
                        'q' => 'Will Pearl White or Metallic Silver match my old panels?',
                        'a' => 'Yes. We mix exact OEM codes and verify under daylight-balanced lamps before spraying, blending adjacent edges seamlessly.',
                    ],
                    [
                        'q' => 'Why is an oven bake booth better than open-air spraying?',
                        'a' => 'Filtered positive air pressure keeps dust out while controlled heat cures the polyurethane clear coat harder and glossier.',
                    ],
                ],
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'slug' => 'engine',
                'title' => 'Engine',
                'subtitle' => 'ECU & Overhaul',
                'service_key' => 'Engine Overhaul',
                'icon_name' => 'cpu',
                'icon_image' => '/images/services/engine.png',
                'headline_main' => 'Peak power.',
                'headline_accent' => 'Smooth idle.',
                'description' => 'Live OBD-II ECU fault scanning, hybrid battery & inverter diagnostics, fuel injector cleaning, and complete engine block rebuilding.',
                'hero_image' => 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1600&q=85',
                'gallery' => [
                    [
                        'url' => 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Precision Engine Bay Diagnostics',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Timing Chain & Valve Cover Service',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'OEM Spark Plug & Injector Calibration',
                    ],
                ],
                'turnaround' => '2 Hours – 3 Days',
                'warranty' => '6-Month Overhaul Coverage',
                'bay_spec' => 'OBD-II Live Telemetry Lab',
                'vehicle_scope' => 'Petrol, Hybrid (HEV) & Diesel',
                'included_checks' => [
                    'Full-system OBD-II ECU fault code & live sensor telemetry scan',
                    'Cylinder compression & cooling system pressure leak-down test',
                    'Throttle body, MAF sensor, and ultrasonic fuel injector cleaning',
                    'Timing chain/belt, water pump, and thermostat synchronization',
                    'Cylinder head resurfacing, valve seal, and gasket replacement',
                    'Genuine synthetic oil, Denso/Vic filter, and coolant flush',
                ],
                'equipment' => [
                    'Multi-Brand Bi-Directional ECU Diagnostic Scanners',
                    'Ultrasonic Fuel Injector Flow Bench',
                    'Digital Cylinder Compression & Leak Tester',
                    'Precision Torque Wrenches & Bore Gauges',
                ],
                'faqs' => [
                    [
                        'q' => 'Do you service Toyota Hybrid engines like Axio, Aqua, and Prius?',
                        'a' => 'Yes. We run full hybrid ECU diagnostics, EGR & intake manifold carbon cleaning, and inverter cooling system servicing.',
                    ],
                    [
                        'q' => 'Can you diagnose Check Engine lights while I wait?',
                        'a' => 'Yes, live OBD-II scanning and fault report generation takes 20–30 minutes at our Porabari Bazar bay.',
                    ],
                ],
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'slug' => 'gearbox',
                'title' => 'Gearbox',
                'subtitle' => 'CVT & ATF Flush',
                'service_key' => 'Gearbox & ATF',
                'icon_name' => 'cog',
                'icon_image' => '/images/services/gearbox.png',
                'headline_main' => 'Silky shifts.',
                'headline_accent' => 'Zero shudder.',
                'description' => 'Pressurized CVT & automatic transmission fluid dialysis, torque converter servicing, clutch plate replacement, and TCM calibration.',
                'hero_image' => 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1600&q=85',
                'gallery' => [
                    [
                        'url' => 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Automatic & CVT Transmission Bay',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Pressurized ATF Dialysis Exchange',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Drivetrain & Mount Inspection',
                    ],
                ],
                'turnaround' => '2 Hours – 2 Days',
                'warranty' => '6-Month Transmission Care',
                'bay_spec' => 'Hydraulic Lift & ATF Dialysis',
                'vehicle_scope' => 'Super CVT-i, Automatic & Manual',
                'included_checks' => [
                    'Transmission Control Module (TCM) pressure & solenoid scan',
                    '100% old fluid exchange via pressurized ATF/CVT dialysis machine',
                    'Transmission oil pan removal, magnet cleaning, and strainer change',
                    'CVT steel belt, pulley bearing, and valve body inspection',
                    'Manual clutch disc, pressure plate, and release bearing renewal',
                    'Road-test shift-point verification & adaptive memory reset',
                ],
                'equipment' => [
                    'Automated Pressurized ATF/CVT Dialysis Exchanger',
                    'TCM Electronic Solenoid & Line Pressure Tester',
                    '2-Post Heavy-Duty Hydraulic Transmission Lift',
                    'OEM Toyota CVT-FE / WS Fluid Dispensers',
                ],
                'faqs' => [
                    [
                        'q' => 'How often should I change CVT or ATF transmission fluid?',
                        'a' => 'In Gazipur & Dhaka stop-and-go traffic, we recommend a complete CVT/ATF fluid dialysis every 35,000–40,000 km.',
                    ],
                    [
                        'q' => 'Why does a dialysis exchange beat a normal drain-and-fill?',
                        'a' => 'A simple drain leaves 40–50% dirty fluid trapped inside the torque converter; dialysis replaces nearly 100% cleanly.',
                    ],
                ],
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'slug' => 'car-wash',
                'title' => 'Car Wash',
                'subtitle' => 'Foam & Detailing',
                'service_key' => 'Hydraulic Wash',
                'icon_name' => 'droplets',
                'icon_image' => '/images/services/car-wash.png',
                'headline_main' => 'Deep clean.',
                'headline_accent' => 'Inside out.',
                'description' => 'Hydraulic ramp under-chassis mud blasting, pH-neutral snow foam exterior bath, safe engine bay wash, and steam interior sanitization.',
                'hero_image' => 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1600&q=85',
                'gallery' => [
                    [
                        'url' => 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'pH-Neutral Thick Snow Foam Bath',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Scratch-Safe Microfiber Detailing',
                    ],
                    [
                        'url' => 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
                        'caption' => 'Showroom-Ready Gloss Finish',
                    ],
                ],
                'turnaround' => '45 – 90 Minutes',
                'warranty' => '100% Swirl-Safe Process',
                'bay_spec' => 'Hydraulic Under-Chassis Ramp',
                'vehicle_scope' => 'Private Cars, SUVs, Noah & HiAce',
                'included_checks' => [
                    'Full hydraulic lift under-chassis high-pressure mud & rust blast',
                    'Thick pH-neutral snow foam pre-soak to lift highway grit safely',
                    'Two-bucket microfiber mitt hand wash & alloy wheel deep clean',
                    'Waterproofed engine bay degreasing and matte plastic dressing',
                    'Deep vacuuming, fabric/leather seat extraction & dashboard care',
                    'AC vent steam sanitization and hydrophobic spray wax finish',
                ],
                'equipment' => [
                    'Full-Vehicle Hydraulic Underbody Wash Ramp',
                    'High-Pressure Rotary Foam Cannons',
                    'Interior Hot-Water Carpet & Seat Extractor',
                    'Plush 800-GSM Microfiber Drying Towels',
                ],
                'faqs' => [
                    [
                        'q' => 'Is under-chassis washing safe for hybrid cars?',
                        'a' => 'Yes. We protect sensitive orange high-voltage shielding and use controlled-angle nozzles to remove mud without forcing water into seals.',
                    ],
                    [
                        'q' => 'How long does a full interior + hydraulic wash take?',
                        'a' => 'Standard hydraulic wash & vacuum takes ~45 minutes; full interior steam extraction takes ~90 minutes.',
                    ],
                ],
                'sort_order' => 5,
                'is_active' => true,
            ],
        ];

        foreach ($services as $service) {
            WorkshopService::updateOrCreate(
                ['slug' => $service['slug']],
                $service
            );
        }
    }
}
