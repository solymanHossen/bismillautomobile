<?php

namespace App\Services;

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
    ];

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

        return [
            'description' => (string) SystemSetting::getValue('footer_description', self::DEFAULTS['footer_description']),
            'location' => (string) SystemSetting::getValue('footer_location', self::DEFAULTS['footer_location']),
            'proprietors' => (string) SystemSetting::getValue('footer_proprietors', self::DEFAULTS['footer_proprietors']),
            'workshopPhone' => (string) SystemSetting::getValue('footer_workshop_phone', self::DEFAULTS['footer_workshop_phone']),
            'rentalPhone' => (string) SystemSetting::getValue('footer_rental_phone', self::DEFAULTS['footer_rental_phone']),
            'whatsappNumber' => (string) SystemSetting::getValue('footer_whatsapp_number', self::DEFAULTS['footer_whatsapp_number']),
            'specialties' => $specialties,
            'specialtiesText' => $specialtiesRaw,
            'copyright' => (string) SystemSetting::getValue('footer_copyright', self::DEFAULTS['footer_copyright']),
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
    }
}
