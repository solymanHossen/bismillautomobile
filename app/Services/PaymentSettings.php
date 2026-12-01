<?php

namespace App\Services;

use App\Models\SystemSetting;

class PaymentSettings
{
    public const DEFAULTS = [
        'payment_cod_enabled' => '1',
        'payment_cod_label' => 'Cash on Delivery',
        'payment_cod_instructions' => 'Pay in cash when our rider delivers or when you pick up at our Porabari Bazar workshop.',
        'payment_bkash_enabled' => '1',
        'payment_bkash_number' => '01723-955460',
        'payment_bkash_account_type' => 'Merchant',
        'payment_bkash_instructions' => 'Send Money or Make Payment to our bKash number, then enter your bKash number and TrxID below.',
        'payment_nagad_enabled' => '0',
        'payment_nagad_number' => '01723-955460',
        'payment_nagad_account_type' => 'Personal',
        'payment_nagad_instructions' => 'Send Money to our Nagad number, then enter your Nagad number and TrxID below.',
        'payment_delivery_fee' => '0',
    ];

    /**
     * Public-safe configuration passed to checkout pages.
     *
     * @return array<string, mixed>
     */
    public static function getPublicConfig(): array
    {
        return [
            'codEnabled' => SystemSetting::getValue('payment_cod_enabled', self::DEFAULTS['payment_cod_enabled']) === '1',
            'codLabel' => (string) SystemSetting::getValue('payment_cod_label', self::DEFAULTS['payment_cod_label']),
            'codInstructions' => (string) SystemSetting::getValue('payment_cod_instructions', self::DEFAULTS['payment_cod_instructions']),
            'bkashEnabled' => SystemSetting::getValue('payment_bkash_enabled', self::DEFAULTS['payment_bkash_enabled']) === '1',
            'bkashNumber' => (string) SystemSetting::getValue('payment_bkash_number', self::DEFAULTS['payment_bkash_number']),
            'bkashAccountType' => (string) SystemSetting::getValue('payment_bkash_account_type', self::DEFAULTS['payment_bkash_account_type']),
            'bkashInstructions' => (string) SystemSetting::getValue('payment_bkash_instructions', self::DEFAULTS['payment_bkash_instructions']),
            'nagadEnabled' => SystemSetting::getValue('payment_nagad_enabled', self::DEFAULTS['payment_nagad_enabled']) === '1',
            'nagadNumber' => (string) SystemSetting::getValue('payment_nagad_number', self::DEFAULTS['payment_nagad_number']),
            'nagadAccountType' => (string) SystemSetting::getValue('payment_nagad_account_type', self::DEFAULTS['payment_nagad_account_type']),
            'nagadInstructions' => (string) SystemSetting::getValue('payment_nagad_instructions', self::DEFAULTS['payment_nagad_instructions']),
            'deliveryFee' => max(0, (int) SystemSetting::getValue('payment_delivery_fee', self::DEFAULTS['payment_delivery_fee'])),
        ];
    }

    /**
     * @return list<string>
     */
    public static function enabledMethods(): array
    {
        $config = self::getPublicConfig();
        $methods = [];

        if ($config['codEnabled']) {
            $methods[] = 'cod';
        }
        if ($config['bkashEnabled']) {
            $methods[] = 'bkash';
        }
        if ($config['nagadEnabled']) {
            $methods[] = 'nagad';
        }

        return $methods !== [] ? $methods : ['cod'];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public static function saveFromValidated(array $data): void
    {
        SystemSetting::setValue('payment_cod_enabled', ! empty($data['cod_enabled']) ? '1' : '0');
        SystemSetting::setValue('payment_cod_label', (string) ($data['cod_label'] ?? self::DEFAULTS['payment_cod_label']));
        SystemSetting::setValue('payment_cod_instructions', (string) ($data['cod_instructions'] ?? ''));

        SystemSetting::setValue('payment_bkash_enabled', ! empty($data['bkash_enabled']) ? '1' : '0');
        SystemSetting::setValue('payment_bkash_number', (string) ($data['bkash_number'] ?? ''));
        SystemSetting::setValue('payment_bkash_account_type', (string) ($data['bkash_account_type'] ?? 'Merchant'));
        SystemSetting::setValue('payment_bkash_instructions', (string) ($data['bkash_instructions'] ?? ''));

        SystemSetting::setValue('payment_nagad_enabled', ! empty($data['nagad_enabled']) ? '1' : '0');
        SystemSetting::setValue('payment_nagad_number', (string) ($data['nagad_number'] ?? ''));
        SystemSetting::setValue('payment_nagad_account_type', (string) ($data['nagad_account_type'] ?? 'Personal'));
        SystemSetting::setValue('payment_nagad_instructions', (string) ($data['nagad_instructions'] ?? ''));

        SystemSetting::setValue('payment_delivery_fee', (string) max(0, (int) ($data['delivery_fee'] ?? 0)));
    }
}
