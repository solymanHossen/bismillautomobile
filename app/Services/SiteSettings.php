<?php

namespace App\Services;

use App\Models\CustomerReview;
use App\Models\SystemSetting;

class SiteSettings
{
    public const DEFAULTS = [
        'footer_description' => 'Flagship dual-division automotive care in Porabari Bazar, Gazipur — master workshop servicing & Sky Net Rent A Car.',
        'footer_location' => 'Porabari Bazar, Gazipur',
        'footer_proprietors' => 'Md. Arif Billah & Md. Foysal Ahmed',
        'footer_workshop_phone' => '01723-955460',
        'footer_rental_phone' => '01946-949100',
        'footer_whatsapp_number' => '8801723955460',
        'footer_specialties' => "Dent & Chassis\nOven Bake Paint\nEngine Diagnostics\nGearbox Rebuild\nWash & Detailing",
        'footer_copyright' => 'Bismillah Automobile & Sky Net Rent A Car. All rights reserved.',
        'youtube_channel_url' => 'https://www.youtube.com',
        'brand_logo' => '/images/main-logo.jpg',
        'brand_logo_email' => '',
        'brand_logo_alt' => 'বিসমিল্লাহ অটোমোবাইল এন্ড সার্ভিসিং সেন্টার',
        'hero_eyebrow' => 'Automotive care, Gazipur',
        'hero_title_line1' => 'Expert care.',
        'hero_title_highlight' => 'Every mile.',
        'hero_description' => 'From everyday servicing to your next journey. Vehicle care, auto parts and car rentals in Porabari Bazar, Gazipur.',
        'hero_primary_cta_label' => 'Book a service',
        'hero_secondary_cta_label' => 'Explore rentals',
        'hero_location_label' => 'Porabari Bazar, Gazipur',
        'hero_image' => '/images/hero-car-care-v3-960.webp',
        'hero_image_alt' => 'Technician washing a crimson sedan at a bright modern workshop, with a service bay, parts shelves and passenger van in the background',
        'hero_badge_1_title' => 'Workshop & servicing',
        'hero_badge_1_subtitle' => 'Care for your vehicle',
        'hero_badge_2_title' => 'Sky Net Rent A Car',
        'hero_badge_2_subtitle' => 'A ride for your journey',
        'hero_services_heading' => 'What can we help with?',
    ];

    /**
     * @return list<array{question: string, answer: string}>
     */
    public static function defaultFaqs(): array
    {
        return [
            [
                'question' => 'What vehicle makes do you repair at Bismillah Automobile?',
                'answer' => 'We service all Japanese and international passenger cars, microbuses, and commercial vans including Toyota (Allion, Premio, Axio, Noah, HiAce, Prado), Honda, Nissan, Mitsubishi, Hyundai, and Kia.',
            ],
            [
                'question' => 'How do you guarantee color accuracy in paint restoration?',
                'answer' => 'We use computerized OEM paint-code matching and cure every coat inside our sealed, heated oven bake spray booth with multi-layer polyurethane clear-coat for a factory-grade gloss.',
            ],
            [
                'question' => 'Can I rent a car for outstation trips across Bangladesh?',
                'answer' => 'Yes. Sky Net Rent A Car provides chauffeur-driven Private Cars, Noah microbuses, and HiAce vans for Dhaka, airport transfers, corporate travel, and all districts across Bangladesh.',
            ],
            [
                'question' => 'Are your spare parts and engine oils 100% genuine?',
                'answer' => 'Yes. All lubricants, filters, brake pads, spark plugs, and suspension parts sold at our Porabari Bazar counter and online store are factory-sealed and verified before dispatch.',
            ],
            [
                'question' => 'Where is your workshop located and what are your hours?',
                'answer' => 'We are located at Porabari Bazar, Gazipur (Dhaka-Mymensingh Highway). Open daily from 8:00 AM to 9:00 PM with 24/7 hotline support for urgent breakdowns and rentals.',
            ],
        ];
    }

    /**
     * @return list<array{name: string, role: string, rating: int, comment: string}>
     */
    public static function defaultReviews(): array
    {
        return [
            [
                'name' => 'Tariqul Islam',
                'role' => 'Toyota Premio Owner · Gazipur',
                'rating' => 5,
                'comment' => 'Got full denting and oven bake painting done on my Premio. The pearl-white color match is completely indistinguishable from factory paint.',
            ],
            [
                'name' => 'Mahmudul Hasan',
                'role' => 'Corporate Fleet Manager · Tongi',
                'rating' => 5,
                'comment' => 'We regularly book HiAce and Noah vehicles from Sky Net Rent A Car for factory delegations. Clean interiors, ice-cold AC, and always punctual.',
            ],
            [
                'name' => 'Kamrul Ahsan',
                'role' => 'Toyota Noah Owner · Dhaka',
                'rating' => 5,
                'comment' => 'Their computerized engine diagnostics solved a misfire two other garages missed, and I picked up genuine Denso spark plugs right from their counter.',
            ],
        ];
    }

    /**
     * @return list<array{title: string, url: string, category: string}>
     */
    public static function defaultYoutubeVideos(): array
    {
        return [
            [
                'title' => 'Oven Bake Paint & Full Body Restoration Walkthrough',
                'url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'category' => 'Workshop',
            ],
            [
                'title' => 'Computerized Engine Diagnostics & Tuning Process',
                'url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
                'category' => 'Diagnostics',
            ],
            [
                'title' => 'Sky Net Rent A Car — Executive Fleet Inspection',
                'url' => 'https://www.youtube.com/watch?v=LXb3EKWsInQ',
                'category' => 'Rent A Car',
            ],
        ];
    }

    /**
     * @return list<array{platform: string, label: string, url: string}>
     */
    public static function defaultSocialLinks(): array
    {
        return [
            [
                'platform' => 'facebook',
                'label' => 'Facebook',
                'url' => 'https://www.facebook.com',
            ],
            [
                'platform' => 'youtube',
                'label' => 'YouTube',
                'url' => 'https://www.youtube.com',
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function getFooterConfig(): array
    {
        $specialtiesRaw = (string) SystemSetting::getValue('footer_specialties', self::DEFAULTS['footer_specialties']);
        $specialties = array_values(array_filter(
            array_map('trim', preg_split('/\r\n|\r|\n/', $specialtiesRaw) ?: []),
            fn (string $item): bool => $item !== ''
        ));

        $socialRaw = SystemSetting::getValue('footer_social_links');
        $socialLinks = $socialRaw !== null ? json_decode($socialRaw, true) : null;
        if (! is_array($socialLinks)) {
            $socialLinks = self::defaultSocialLinks();
        }

        return [
            'brandLogo' => self::getNonEmptySetting('brand_logo'),
            'brandLogoEmail' => trim((string) SystemSetting::getValue('brand_logo_email', '')),
            'brandLogoAlt' => self::getNonEmptySetting('brand_logo_alt'),
            'description' => (string) SystemSetting::getValue('footer_description', self::DEFAULTS['footer_description']),
            'location' => (string) SystemSetting::getValue('footer_location', self::DEFAULTS['footer_location']),
            'proprietors' => (string) SystemSetting::getValue('footer_proprietors', self::DEFAULTS['footer_proprietors']),
            'workshopPhone' => (string) SystemSetting::getValue('footer_workshop_phone', self::DEFAULTS['footer_workshop_phone']),
            'rentalPhone' => (string) SystemSetting::getValue('footer_rental_phone', self::DEFAULTS['footer_rental_phone']),
            'whatsappNumber' => (string) SystemSetting::getValue('footer_whatsapp_number', self::DEFAULTS['footer_whatsapp_number']),
            'specialties' => $specialties,
            'specialtiesText' => $specialtiesRaw,
            'copyright' => (string) SystemSetting::getValue('footer_copyright', self::DEFAULTS['footer_copyright']),
            'youtubeChannelUrl' => (string) SystemSetting::getValue('youtube_channel_url', self::DEFAULTS['youtube_channel_url']),
            'socialLinks' => array_values($socialLinks),
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function getHeroConfig(): array
    {
        return [
            'eyebrow' => self::getNonEmptySetting('hero_eyebrow'),
            'titleLine1' => self::getNonEmptySetting('hero_title_line1'),
            'titleHighlight' => self::getNonEmptySetting('hero_title_highlight'),
            'description' => self::getNonEmptySetting('hero_description'),
            'primaryCtaLabel' => self::getNonEmptySetting('hero_primary_cta_label'),
            'secondaryCtaLabel' => self::getNonEmptySetting('hero_secondary_cta_label'),
            'locationLabel' => self::getNonEmptySetting('hero_location_label'),
            'image' => self::getNonEmptySetting('hero_image'),
            'imageAlt' => self::getNonEmptySetting('hero_image_alt'),
            'badge1Title' => self::getNonEmptySetting('hero_badge_1_title'),
            'badge1Subtitle' => self::getNonEmptySetting('hero_badge_1_subtitle'),
            'badge2Title' => self::getNonEmptySetting('hero_badge_2_title'),
            'badge2Subtitle' => self::getNonEmptySetting('hero_badge_2_subtitle'),
            'servicesHeading' => self::getNonEmptySetting('hero_services_heading'),
        ];
    }

    private static function getNonEmptySetting(string $key): string
    {
        $val = trim((string) SystemSetting::getValue($key, self::DEFAULTS[$key]));

        return $val !== '' ? $val : self::DEFAULTS[$key];
    }

    /**
     * @return array<int, array{question: string, answer: string, isActive: bool}>
     */
    public static function getAllFaqs(): array
    {
        $faqsRaw = SystemSetting::getValue('landing_faqs');
        $faqs = $faqsRaw ? json_decode($faqsRaw, true) : null;
        if (! is_array($faqs) || $faqs === []) {
            $faqs = self::defaultFaqs();
        }

        return array_values(array_map(fn (array $item): array => [
            'question' => (string) ($item['question'] ?? ''),
            'answer' => (string) ($item['answer'] ?? ''),
            'isActive' => array_key_exists('isActive', $item) ? (bool) $item['isActive'] : true,
        ], $faqs));
    }

    /**
     * @param  array<int, array<string, mixed>>  $faqs
     */
    public static function saveFaqs(array $faqs): void
    {
        $normalized = array_values(array_map(fn (array $item): array => [
            'question' => (string) ($item['question'] ?? ''),
            'answer' => (string) ($item['answer'] ?? ''),
            'isActive' => array_key_exists('isActive', $item) ? (bool) $item['isActive'] : true,
        ], $faqs));

        SystemSetting::setValue('landing_faqs', json_encode($normalized, JSON_UNESCAPED_UNICODE));
    }

    /**
     * @return array<string, mixed>
     */
    public static function getLandingContent(): array
    {
        $faqs = array_values(array_filter(
            self::getAllFaqs(),
            fn (array $item): bool => $item['isActive'] === true,
        ));

        $reviews = CustomerReview::query()
            ->approved()
            ->latest()
            ->limit(9)
            ->get()
            ->map
            ->toFrontendArray()
            ->values()
            ->all();

        if ($reviews === []) {
            $reviews = self::defaultReviews();
        }

        $videosRaw = SystemSetting::getValue('landing_youtube_videos');
        $videos = $videosRaw ? json_decode($videosRaw, true) : null;
        if (! is_array($videos) || $videos === []) {
            $videos = self::defaultYoutubeVideos();
        }

        return [
            'hero' => self::getHeroConfig(),
            'faqs' => array_values($faqs),
            'reviews' => array_values($reviews),
            'youtubeChannelUrl' => (string) SystemSetting::getValue('youtube_channel_url', self::DEFAULTS['youtube_channel_url']),
            'youtubeVideos' => array_values($videos),
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public static function saveFromValidated(array $data): void
    {
        SystemSetting::setValue('footer_description', (string) ($data['description'] ?? self::DEFAULTS['footer_description']));
        SystemSetting::setValue('footer_location', (string) ($data['location'] ?? self::DEFAULTS['footer_location']));
        SystemSetting::setValue('footer_proprietors', (string) ($data['proprietors'] ?? ''));
        SystemSetting::setValue('footer_workshop_phone', (string) ($data['workshop_phone'] ?? self::DEFAULTS['footer_workshop_phone']));
        SystemSetting::setValue('footer_rental_phone', (string) ($data['rental_phone'] ?? self::DEFAULTS['footer_rental_phone']));
        SystemSetting::setValue('footer_whatsapp_number', (string) ($data['whatsapp_number'] ?? self::DEFAULTS['footer_whatsapp_number']));
        SystemSetting::setValue('footer_specialties', (string) ($data['specialties_text'] ?? self::DEFAULTS['footer_specialties']));
        SystemSetting::setValue('footer_copyright', (string) ($data['copyright'] ?? self::DEFAULTS['footer_copyright']));

        if (array_key_exists('youtube_channel_url', $data)) {
            SystemSetting::setValue('youtube_channel_url', (string) ($data['youtube_channel_url'] ?? ''));
        }
        if (isset($data['faqs']) && is_array($data['faqs'])) {
            SystemSetting::setValue('landing_faqs', json_encode(array_values($data['faqs']), JSON_UNESCAPED_UNICODE));
        }
        if (isset($data['reviews']) && is_array($data['reviews'])) {
            SystemSetting::setValue('landing_reviews', json_encode(array_values($data['reviews']), JSON_UNESCAPED_UNICODE));
        }
        if (array_key_exists('social_links', $data) && is_array($data['social_links'])) {
            SystemSetting::setValue('footer_social_links', json_encode(array_values($data['social_links']), JSON_UNESCAPED_UNICODE));
        }
        if (isset($data['youtube_videos']) && is_array($data['youtube_videos'])) {
            SystemSetting::setValue('landing_youtube_videos', json_encode(array_values($data['youtube_videos']), JSON_UNESCAPED_UNICODE));
        }

        if (array_key_exists('brand_logo_email', $data)) {
            SystemSetting::setValue('brand_logo_email', trim((string) ($data['brand_logo_email'] ?? '')));
        }

        $optionalBrandingAndHeroKeys = [
            'brand_logo',
            'brand_logo_alt',
            'hero_eyebrow',
            'hero_title_line1',
            'hero_title_highlight',
            'hero_description',
            'hero_primary_cta_label',
            'hero_secondary_cta_label',
            'hero_location_label',
            'hero_image',
            'hero_image_alt',
            'hero_badge_1_title',
            'hero_badge_1_subtitle',
            'hero_badge_2_title',
            'hero_badge_2_subtitle',
            'hero_services_heading',
        ];

        foreach ($optionalBrandingAndHeroKeys as $key) {
            if (array_key_exists($key, $data)) {
                $value = trim((string) ($data[$key] ?? ''));
                SystemSetting::setValue($key, $value !== '' ? $value : self::DEFAULTS[$key]);
            }
        }
    }
}
