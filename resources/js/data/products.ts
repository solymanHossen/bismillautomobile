export interface AutoProduct {
    id?: number;
    slug: string;
    name: string;
    itemType?: 'part' | 'car';
    condition?: 'new' | 'reconditioned' | 'used';
    category: string;
    brand: string;
    sku: string;
    price: string;
    priceNumeric?: number;
    costPrice?: string;
    costPriceNumeric?: number;
    stockQty?: number;
    stockStatus: 'In Stock' | 'Limited Stock' | 'Out of Stock';
    warranty: string;
    compatibility: string;
    shortDesc: string;
    description: string;
    image: string;
    gallery: string[];
    specs: {
        label: string;
        value: string;
    }[];
    highlights: string[];
    sortOrder?: number;
    isActive?: boolean;
}

export const AUTO_PRODUCTS: AutoProduct[] = [
    {
        slug: 'toyota-genuine-engine-oil-0w20',
        name: 'Toyota Genuine 0W-20 Synthetic Oil (4L)',
        category: 'Lubricants & Fluids',
        brand: 'Toyota Genuine',
        sku: 'BA-OIL-0W20',
        price: '৳4,200',
        stockStatus: 'In Stock',
        warranty: 'Factory-Sealed Authenticity',
        compatibility: 'Toyota Allion, Premio, Axio, Fielder, Aqua, Prius, Noah',
        shortDesc: 'Full synthetic low-viscosity motor oil engineered for modern Japanese VVT-i and Hybrid engines.',
        description:
            'Factory-sealed Toyota Genuine 0W-20 SP/GF-6A full synthetic motor oil formulated to maximize fuel economy, reduce cold-start friction, and protect high-RPM VVT-i and Hybrid powertrains in Bangladesh traffic.',
        image: 'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=900&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80',
        ],
        specs: [
            { label: 'Viscosity Grade', value: 'SAE 0W-20 API SP' },
            { label: 'Pack Volume', value: '4 Liters (Metal Can)' },
            { label: 'Origin', value: 'Japan / Thailand OEM' },
            { label: 'Drain Interval', value: '5,000 – 7,500 km' },
        ],
        highlights: [
            'Protects timing chain and VVT-i actuators from sludge buildup',
            'Formulated specifically for Hybrid start-stop thermal cycles',
            'Free workshop oil & filter installation available on-site',
            'Verified batch seal — zero counterfeit risk',
        ],
    },
    {
        slug: 'akebono-ceramic-brake-pads',
        name: 'Akebono ProACT Ceramic Brake Pads',
        category: 'Braking System',
        brand: 'Akebono Japan',
        sku: 'BA-BRK-AKB04',
        price: '৳3,850',
        stockStatus: 'In Stock',
        warranty: '6-Month Wear & Noise Warranty',
        compatibility: 'Toyota Premio, Allion, Axio, Corolla, Noah, Voxy, Honda Grace',
        shortDesc: 'Ultra-quiet, low-dust Japanese ceramic brake pads delivering confident highway stopping power.',
        description:
            'Genuine Akebono ceramic-compound front brake pads engineered for smooth pedal modulation, minimal rotor wear, and zero brake squeal under heavy Dhaka-Mymensingh highway braking.',
        image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
        ],
        specs: [
            { label: 'Friction Material', value: 'OEM Ceramic Compound' },
            { label: 'Set Contents', value: '4 Pads (Front Axle)' },
            { label: 'Origin', value: 'Made in Japan' },
            { label: 'Rotor Compatibility', value: 'Standard & Slotted Discs' },
        ],
        highlights: [
            'Zero black dust on alloy wheels',
            'Consistent bite in wet monsoon road conditions',
            'Includes stainless anti-squeal shims',
            'Optional caliper pin greasing & rotor resurfacing at our bay',
        ],
    },
    {
        slug: 'denso-iridium-spark-plugs',
        name: 'Denso Iridium TT Spark Plug Set (4x)',
        category: 'Ignition & Engine',
        brand: 'Denso Japan',
        sku: 'BA-IGN-DNS04',
        price: '৳3,400',
        stockStatus: 'In Stock',
        warranty: 'Genuine Denso Verified',
        compatibility: '1NZ-FE, 2ZR-FE, 1ZZ-FE, 3ZR-FE Toyota & Honda i-VTEC Engines',
        shortDesc: 'Twin-tip 0.4mm iridium center electrode plugs for faster ignition, smooth idle, and better mileage.',
        description:
            'Authentic Denso Iridium Twin-Tip (TT) spark plugs reduce misfires, sharpen throttle response, and boost combustion efficiency for both petrol and CNG/LPG-converted passenger cars.',
        image: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
        ],
        specs: [
            { label: 'Electrode', value: '0.4mm Iridium + Platinum' },
            { label: 'Quantity', value: 'Set of 4 Plugs' },
            { label: 'Origin', value: 'Denso Japan' },
            { label: 'Service Life', value: 'Up to 80,000 km' },
        ],
        highlights: [
            'Improves cold-start ignition and reduces fuel consumption',
            'High thermal durability for highway cruising',
            'Precision pre-gapped from factory',
            'Installed with digital torque wrench at Porabari Bazar bay',
        ],
    },
    {
        slug: 'kyb-excel-g-shock-absorber',
        name: 'KYB Excel-G Gas Shock Absorber Pair',
        category: 'Suspension & Steering',
        brand: 'KYB Japan',
        sku: 'BA-SUS-KYB02',
        price: '৳6,800',
        stockStatus: 'In Stock',
        warranty: '6-Month Oil-Seal Warranty',
        compatibility: 'Toyota Axio, Fielder, Allion, Premio, Noah, HiAce',
        shortDesc: 'Nitrogen-charged twin-tube gas struts built to absorb rough highway bumps without body roll.',
        description:
            'KYB Excel-G gas-charged shock absorbers restore original ride comfort, keep tires planted over uneven speed breakers, and eliminate suspension bottoming out.',
        image: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
        ],
        specs: [
            { label: 'Damping Type', value: 'Twin-Tube Nitrogen Gas' },
            { label: 'Set Contents', value: 'Left & Right Pair' },
            { label: 'Origin', value: 'KYB Corporation Japan' },
            { label: 'Piston Rod', value: 'Hard-Chromed Seamless' },
        ],
        highlights: [
            'Three-stage valving eliminates foaming and fade',
            'Restores factory ride height and steering stability',
            'Multi-lip Viton oil seal resists dust and mud',
            'Full hydraulic lift installation & alignment check available',
        ],
    },
    {
        slug: 'vic-oil-air-filter-kit',
        name: 'VIC Micro-Glass Oil, Air & Cabin Filter Kit',
        category: 'Filtration System',
        brand: 'VIC Japan',
        sku: 'BA-FLT-VIC03',
        price: '৳1,950',
        stockStatus: 'In Stock',
        warranty: 'OEM Spec Fitment Guarantee',
        compatibility: 'Toyota Premio, Allion, Axio, Aqua, Noah, Voxy, HiAce',
        shortDesc: 'Complete 3-filter maintenance bundle with anti-drainback oil filter and activated carbon AC filter.',
        description:
            'Genuine VIC Japan (Eiken Industries) 3-piece filtration bundle keeps abrasive highway dust out of your engine cylinders, oil galleries, and cabin AC evaporator.',
        image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=900&q=80',
        ],
        specs: [
            { label: 'Kit Includes', value: 'Oil + Air + Cabin AC Filter' },
            { label: 'Filtration Rating', value: '15-Micron Multi-Pleat' },
            { label: 'Origin', value: 'Eiken Industries Japan' },
            { label: 'Recommended Cycle', value: 'Every Oil Service' },
        ],
        highlights: [
            'Silicone anti-drainback valve prevents dry engine starts',
            'Activated charcoal cabin layer blocks exhaust odors',
            'High airflow media preserves engine pickup',
            'Matched by chassis number at our Porabari Bazar desk',
        ],
    },
    {
        slug: 'hamko-sealed-maintenance-free-battery',
        name: 'Hamko 12V 65Ah Sealed MF Car Battery',
        category: 'Electrical & Battery',
        brand: 'Hamko',
        sku: 'BA-BAT-HMK65',
        price: '৳9,500',
        stockStatus: 'In Stock',
        warranty: '18-Month Official Replacement Warranty',
        compatibility: 'All Sedans, SUVs, Noah & HiAce Microbuses',
        shortDesc: 'High-CCA maintenance-free automotive battery with instant cranking power and official warranty card.',
        description:
            'Heavy-duty sealed calcium-plate automotive battery designed for reliable morning cranking, dual-AC electrical loads, and tropical heat endurance.',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=900&q=80',
        ],
        specs: [
            { label: 'Voltage & Capacity', value: '12V 65Ah (JIS Standard)' },
            { label: 'Maintenance', value: '100% Sealed MF' },
            { label: 'Warranty', value: '18 Months Official' },
            { label: 'Terminal Type', value: 'Standard / Narrow Post' },
        ],
        highlights: [
            'Free alternator charging & parasitic drain test included',
            'Trade-in discount available for old battery cores',
            'Anti-vibration plates for rough highway driving',
            'Emergency jump-start & replacement in Gazipur',
        ],
    },
    {
        slug: 'toyota-super-cvt-fe-fluid',
        name: 'Toyota Genuine CVT-FE Transmission Fluid (4L)',
        category: 'Transmission & Gearbox',
        brand: 'Toyota Genuine',
        sku: 'BA-TRN-CVTFE',
        price: '৳5,600',
        stockStatus: 'In Stock',
        warranty: 'Factory-Sealed Authenticity',
        compatibility: 'Toyota Axio, Fielder, Allion, Premio, Noah, Voxy, Corolla',
        shortDesc: 'Original Toyota Super CVT-FE fluid engineered to protect steel CVT belts and prevent gearbox shudder.',
        description:
            'Genuine Toyota CVT-FE fluid formulated for low-viscosity hydraulic control, smooth pulley engagement, and thermal stability in stop-and-go city traffic.',
        image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80',
        gallery: [
            'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=900&q=80',
            'https://images.unsplash.com/photo-1635784063388-1ff609731d7d?auto=format&fit=crop&w=900&q=80',
        ],
        specs: [
            { label: 'Fluid Spec', value: 'Toyota Genuine CVT-FE' },
            { label: 'Pack Volume', value: '4 Liters (Metal Tin)' },
            { label: 'Origin', value: 'Made in Japan' },
            { label: 'Recommended Flush', value: 'Every 40,000 km' },
        ],
        highlights: [
            'Eliminates low-speed CVT hesitation and vibration',
            'Full pressurized dialysis machine exchange available',
            'Protects valve body solenoids from varnish deposits',
            'Never mix universal fluids — 100% Toyota spec',
        ],
    },
];

export function getProductBySlug(slug: string): AutoProduct {
    return AUTO_PRODUCTS.find((p) => p.slug === slug) ?? AUTO_PRODUCTS[0];
}
