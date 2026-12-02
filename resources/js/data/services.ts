export interface ServiceDetail {
    id?: number;
    slug: string;
    title: string;
    subtitle: string;
    serviceKey: string;
    iconName: string;
    iconImage?: string | null;
    headlineMain: string;
    headlineAccent: string;
    description: string;
    heroImage: string;
    gallery: {
        url: string;
        caption: string;
    }[];
    turnaround: string;
    warranty: string;
    baySpec: string;
    vehicleScope: string;
    includedChecks: string[];
    equipment: string[];
    faqs: {
        q: string;
        a: string;
    }[];
    sortOrder?: number;
    isActive?: boolean;
}

export const WORKSHOP_SERVICES: ServiceDetail[] = [
    {
        slug: 'dent-repair',
        title: 'Dent Repair',
        subtitle: 'Chassis & Body',
        serviceKey: 'Dent Repair',
        iconName: 'hammer',
        headlineMain: 'Precision dent.',
        headlineAccent: 'Factory alignment.',
        description:
            'Hydraulic chassis bench straightening, laser body-frame measurement, and paintless dent removal at our Porabari Bazar workshop bay.',
        heroImage: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=1600&q=85',
        gallery: [
            {
                url: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
                caption: 'Hydraulic Panel & Fender Restoration',
            },
            {
                url: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80',
                caption: 'Door & Hood Gap Symmetry Check',
            },
            {
                url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
                caption: 'Post-Collision Final Body Finish',
            },
        ],
        turnaround: 'Same Day – 48 Hours',
        warranty: '2-Year Structural Integrity',
        baySpec: 'Hydraulic Frame Puller',
        vehicleScope: 'All Sedans, SUVs, Noah & HiAce',
        includedChecks: [
            'Laser chassis & suspension mounting point alignment check',
            'Paintless Dent Repair (PDR) for minor door & fender dings',
            'Precision sheet-metal panel beating with minimal body filler',
            'Anti-corrosion zinc-rich primer sealing on bare metal',
            'Door latch, trunk seal, and hood panel gap verification',
            'Pre-paint surface leveling and block-sanding inspection',
        ],
        equipment: [
            'Hydraulic 10-Ton Chassis Bench Puller',
            'Digital Ultrasonic Dent & Spot Welder',
            'LED PDR Line-Board Reflection Scanners',
            'OEM Body Dimension Reference Gauges',
        ],
        faqs: [
            {
                q: 'Can minor door dents be fixed without repainting?',
                a: 'Yes. If the factory clear coat is unbroken, our Paintless Dent Repair (PDR) rods massage the panel back to original contour without disturbing the OEM paint.',
            },
            {
                q: 'Do you repair accident-damaged chassis rails?',
                a: 'Yes, our hydraulic frame bench pulls bent front aprons, radiator supports, and side rails back to factory millimeter tolerances.',
            },
        ],
    },
    {
        slug: 'paint',
        title: 'Paint',
        subtitle: 'Oven Bake Gloss',
        serviceKey: 'Oven Bake Paint',
        iconName: 'spray-can',
        headlineMain: 'Showroom gloss.',
        headlineAccent: 'Zero dust.',
        description:
            'Temperature-controlled sealed bake-oven spray booth with computerized OEM color matching and multi-layer 2K polyurethane clear coat.',
        heroImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=85',
        gallery: [
            {
                url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
                caption: 'Mirror-Finish 2K Clear Coat Curing',
            },
            {
                url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
                caption: 'Pearl & Metallic Shade Matching',
            },
            {
                url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=900&q=80',
                caption: 'Full-Body & Bumper Refinishing',
            },
        ],
        turnaround: '24 – 72 Hours',
        warranty: '3-Year Color & Gloss',
        baySpec: 'Sealed Heated Oven Booth',
        vehicleScope: 'Pearl White, Metallic & Solid OEM',
        includedChecks: [
            'Computerized OEM paint-code spectrometry shade matching',
            'Full masking of glass, trim, emblems, and rubber weatherstrips',
            'High-build 2K epoxy primer and infrared panel curing',
            'Dust-free heated bake booth basecoat + 2K clear-coat application',
            'Multi-stage wet sanding (1500–3000 grit) for glass-flat reflection',
            'Final rotary & dual-action ceramic glaze polishing',
        ],
        equipment: [
            'Pressurized Downdraft Heated Paint Booth',
            'HVLP Precision Gravity Spray Guns',
            'Digital Color Spectrophotometer',
            'Dual-Action Orbital & Rotary Polishers',
        ],
        faqs: [
            {
                q: 'Will Pearl White or Metallic Silver match my old panels?',
                a: 'Yes. We mix exact OEM codes and verify under daylight-balanced lamps before spraying, blending adjacent edges seamlessly.',
            },
            {
                q: 'Why is an oven bake booth better than open-air spraying?',
                a: 'Filtered positive air pressure keeps dust out while controlled heat cures the polyurethane clear coat harder and glossier.',
            },
        ],
    },
    {
        slug: 'engine',
        title: 'Engine',
        subtitle: 'ECU & Overhaul',
        serviceKey: 'Engine Overhaul',
        iconName: 'cpu',
        headlineMain: 'Peak power.',
        headlineAccent: 'Smooth idle.',
        description:
            'Live OBD-II ECU fault scanning, hybrid battery & inverter diagnostics, fuel injector cleaning, and complete engine block rebuilding.',
        heroImage: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1600&q=85',
        gallery: [
            {
                url: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
                caption: 'Precision Engine Bay Diagnostics',
            },
            {
                url: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
                caption: 'Timing Chain & Valve Cover Service',
            },
            {
                url: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80',
                caption: 'OEM Spark Plug & Injector Calibration',
            },
        ],
        turnaround: '2 Hours – 3 Days',
        warranty: '6-Month Overhaul Coverage',
        baySpec: 'OBD-II Live Telemetry Lab',
        vehicleScope: 'Petrol, Hybrid (HEV) & Diesel',
        includedChecks: [
            'Full-system OBD-II ECU fault code & live sensor telemetry scan',
            'Cylinder compression & cooling system pressure leak-down test',
            'Throttle body, MAF sensor, and ultrasonic fuel injector cleaning',
            'Timing chain/belt, water pump, and thermostat synchronization',
            'Cylinder head resurfacing, valve seal, and gasket replacement',
            'Genuine synthetic oil, Denso/Vic filter, and coolant flush',
        ],
        equipment: [
            'Multi-Brand Bi-Directional ECU Diagnostic Scanners',
            'Ultrasonic Fuel Injector Flow Bench',
            'Digital Cylinder Compression & Leak Tester',
            'Precision Torque Wrenches & Bore Gauges',
        ],
        faqs: [
            {
                q: 'Do you service Toyota Hybrid engines like Axio, Aqua, and Prius?',
                a: 'Yes. We run full hybrid ECU diagnostics, EGR & intake manifold carbon cleaning, and inverter cooling system servicing.',
            },
            {
                q: 'Can you diagnose Check Engine lights while I wait?',
                a: 'Yes, live OBD-II scanning and fault report generation takes 20–30 minutes at our Porabari Bazar bay.',
            },
        ],
    },
    {
        slug: 'gearbox',
        title: 'Gearbox',
        subtitle: 'CVT & ATF Flush',
        serviceKey: 'Gearbox & ATF',
        iconName: 'cog',
        headlineMain: 'Silky shifts.',
        headlineAccent: 'Zero shudder.',
        description:
            'Pressurized CVT & automatic transmission fluid dialysis, torque converter servicing, clutch plate replacement, and TCM calibration.',
        heroImage: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1600&q=85',
        gallery: [
            {
                url: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
                caption: 'Automatic & CVT Transmission Bay',
            },
            {
                url: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
                caption: 'Pressurized ATF Dialysis Exchange',
            },
            {
                url: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
                caption: 'Drivetrain & Mount Inspection',
            },
        ],
        turnaround: '2 Hours – 2 Days',
        warranty: '6-Month Transmission Care',
        baySpec: 'Hydraulic Lift & ATF Dialysis',
        vehicleScope: 'Super CVT-i, Automatic & Manual',
        includedChecks: [
            'Transmission Control Module (TCM) pressure & solenoid scan',
            '100% old fluid exchange via pressurized ATF/CVT dialysis machine',
            'Transmission oil pan removal, magnet cleaning, and strainer change',
            'CVT steel belt, pulley bearing, and valve body inspection',
            'Manual clutch disc, pressure plate, and release bearing renewal',
            'Road-test shift-point verification & adaptive memory reset',
        ],
        equipment: [
            'Automated Pressurized ATF/CVT Dialysis Exchanger',
            'TCM Electronic Solenoid & Line Pressure Tester',
            '2-Post Heavy-Duty Hydraulic Transmission Lift',
            'OEM Toyota CVT-FE / WS Fluid Dispensers',
        ],
        faqs: [
            {
                q: 'How often should I change CVT or ATF transmission fluid?',
                a: 'In Gazipur & Dhaka stop-and-go traffic, we recommend a complete CVT/ATF fluid dialysis every 35,000–40,000 km.',
            },
            {
                q: 'Why does a dialysis exchange beat a normal drain-and-fill?',
                a: 'A simple drain leaves 40–50% dirty fluid trapped inside the torque converter; dialysis replaces nearly 100% cleanly.',
            },
        ],
    },
    {
        slug: 'car-wash',
        title: 'Car Wash',
        subtitle: 'Foam & Detailing',
        serviceKey: 'Hydraulic Wash',
        iconName: 'droplets',
        headlineMain: 'Deep clean.',
        headlineAccent: 'Inside out.',
        description:
            'Hydraulic ramp under-chassis mud blasting, pH-neutral snow foam exterior bath, safe engine bay wash, and steam interior sanitization.',
        heroImage: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1600&q=85',
        gallery: [
            {
                url: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=900&q=80',
                caption: 'pH-Neutral Thick Snow Foam Bath',
            },
            {
                url: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=900&q=80',
                caption: 'Scratch-Safe Microfiber Detailing',
            },
            {
                url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
                caption: 'Showroom-Ready Gloss Finish',
            },
        ],
        turnaround: '45 – 90 Minutes',
        warranty: '100% Swirl-Safe Process',
        baySpec: 'Hydraulic Under-Chassis Ramp',
        vehicleScope: 'Private Cars, SUVs, Noah & HiAce',
        includedChecks: [
            'Full hydraulic lift under-chassis high-pressure mud & rust blast',
            'Thick pH-neutral snow foam pre-soak to lift highway grit safely',
            'Two-bucket microfiber mitt hand wash & alloy wheel deep clean',
            'Waterproofed engine bay degreasing and matte plastic dressing',
            'Deep vacuuming, fabric/leather seat extraction & dashboard care',
            'AC vent steam sanitization and hydrophobic spray wax finish',
        ],
        equipment: [
            'Full-Vehicle Hydraulic Underbody Wash Ramp',
            'High-Pressure Rotary Foam Cannons',
            'Interior Hot-Water Carpet & Seat Extractor',
            'Plush 800-GSM Microfiber Drying Towels',
        ],
        faqs: [
            {
                q: 'Is under-chassis washing safe for hybrid cars?',
                a: 'Yes. We protect sensitive orange high-voltage shielding and use controlled-angle nozzles to remove mud without forcing water into seals.',
            },
            {
                q: 'How long does a full interior + hydraulic wash take?',
                a: 'Standard hydraulic wash & vacuum takes ~45 minutes; full interior steam extraction takes ~90 minutes.',
            },
        ],
    },
];

export function getServiceBySlug(slug: string): ServiceDetail {
    return WORKSHOP_SERVICES.find((s) => s.slug === slug) ?? WORKSHOP_SERVICES[0];
}
