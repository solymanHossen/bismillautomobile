export type PosDiscountType = 'fixed' | 'percentage';

/** POS amounts are stored in whole taka; percentage calculations use basis points. */
export function calculatePosDiscount(subtotal: number, type: PosDiscountType, raw: string) {
    const value = raw.trim() === '' ? 0 : Number(raw);
    let error = '';
    if (!Number.isFinite(value) || value < 0) error = 'Enter a valid discount of zero or more.';
    else if (type === 'percentage' && value > 100) error = 'Percentage must be between 0 and 100.';
    else if (type === 'percentage' && Math.abs(value * 100 - Math.round(value * 100)) > 0.000001) error = 'Use up to two decimal places.';
    else if (type === 'fixed' && !Number.isInteger(value)) error = 'Enter the discount in whole taka.';
    const unrounded = error ? 0 : type === 'percentage' ? (subtotal * Math.round(value * 100)) / 10000 : value;
    const amount = Math.min(subtotal, Math.max(0, Math.round(unrounded)));
    return { value, amount, error, rounded: !error && type === 'percentage' && Math.abs(unrounded - amount) > 0.000001 };
}
