/**
 * Currency utility functions for QuickSTK
 * All amounts are stored as integers (cents) to eliminate floating-point errors
 * Rule: 10000 cents = KES 100.00
 */

/**
 * Convert KES amount to cents
 * @param amount - Amount in KES (e.g., 100.50)
 * @returns Amount in cents (e.g., 10050)
 */
export function toCents(amount: number): number {
    // Round to avoid floating point issues
    return Math.round(amount * 100);
}

/**
 * Convert cents to KES amount
 * @param cents - Amount in cents (e.g., 10050)
 * @returns Amount in KES (e.g., 100.50)
 */
export function fromCents(cents: number): number {
    return cents / 100;
}

/**
 * Format cents as KES currency string
 * @param cents - Amount in cents
 * @returns Formatted string (e.g., "KES 1,500.00")
 */
export function formatKES(cents: number): string {
    const amount = fromCents(cents);
    return `KES ${amount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Validate that amount is whole KES (divisible by 100)
 * M-Pesa requires whole shilling amounts (no cents)
 * @param cents - Amount in cents
 * @returns true if amount is whole KES
 */
export function isWholeKES(cents: number): boolean {
    return cents % 100 === 0;
}

/**
 * Validate and convert KES amount to cents
 * Throws error if amount is invalid
 * @param amount - Amount in KES
 * @returns Amount in cents
 */
export function validateAndConvert(amount: number): number {
    if (amount <= 0) {
        throw new Error('Amount must be greater than 0');
    }

    if (amount < 1) {
        throw new Error('Amount must be at least KES 1');
    }

    const cents = toCents(amount);

    if (!isWholeKES(cents)) {
        throw new Error('Amount must be a whole KES value (no cents). For example: 10, 100.00, not 100.50');
    }

    return cents;
}

/**
 * Calculate QuickSTK 1% transaction fee
 * @param amount - Transaction amount in cents
 * @returns Fee amount in cents
 */
export function calculateQuickSTKFee(amount: number): number {
    // 1% fee, rounded to nearest whole KES
    const fee = Math.round(amount * 0.01);
    // Ensure fee is at least whole KES
    return Math.ceil(fee / 100) * 100;
}

/**
 * Calculate net amount after QuickSTK fee
 * @param amount - Transaction amount in cents
 * @returns Net amount in cents after deducting 1% fee
 */
export function calculateNetAmount(amount: number): number {
    const fee = calculateQuickSTKFee(amount);
    return amount - fee;
}
