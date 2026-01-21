/**
 * Validation utilities for QuickSTK
 * Implements strict validation rules to prevent Safaricom Daraja rejections
 */

/**
 * Validate and normalize Kenyan phone number (MSISDN)
 * Accepts formats: +254712345678, 254712345678, 0712345678
 * Returns normalized format: 254712345678
 * 
 * @param phone - Phone number in any format
 * @returns Normalized phone number (254XXXXXXXXX)
 * @throws Error if phone number is invalid
 */
export function validateAndNormalizeMSISDN(phone: string): string {
    // Remove all whitespace
    const cleaned = phone.replace(/\s+/g, '');

    // Regex: ^(?:\+254|254|0)(?:7|1)\d{8}$
    // Allows: +254, 254, or 0 prefix
    // Followed by: 7 (mobile) or 1 (Safaricom alternative)
    // Followed by: 8 more digits
    const regex = /^(?:\+254|254|0)(?:7|1)\d{8}$/;

    if (!regex.test(cleaned)) {
        throw new Error(
            'Invalid phone number. Expected format: +254712345678, 254712345678, or 0712345678'
        );
    }

    // Normalize to 254XXXXXXXXX format
    if (cleaned.startsWith('+254')) {
        return cleaned.substring(1); // Remove +
    } else if (cleaned.startsWith('0')) {
        return '254' + cleaned.substring(1); // Replace 0 with 254
    }

    return cleaned; // Already in 254XXXXXXXXX format
}

/**
 * Validate merchant transaction reference
 * Must be 1-64 characters: alphanumeric, dots, underscores, hyphens
 * 
 * @param reference - Merchant reference ID
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateMerchantReference(reference: string): boolean {
    const regex = /^[A-Za-z0-9._-]{1,64}$/;

    if (!regex.test(reference)) {
        throw new Error(
            'Invalid merchant reference. Must be 1-64 characters: alphanumeric, dots, underscores, or hyphens only'
        );
    }

    return true;
}

/**
 * Validate custom display name for STK Push
 * Maximum 20 characters for M-Pesa branding
 * 
 * @param name - Custom display name
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateCustomDisplayName(name: string): boolean {
    if (!name || name.trim().length === 0) {
        throw new Error('Custom display name cannot be empty');
    }

    if (name.length > 20) {
        throw new Error('Custom display name must be 20 characters or less');
    }

    // Only allow alphanumeric and spaces
    const regex = /^[A-Za-z0-9\s]+$/;
    if (!regex.test(name)) {
        throw new Error('Custom display name can only contain letters, numbers, and spaces');
    }

    return true;
}

/**
 * Validate account reference for M-Pesa
 * Used in STK Push and Standing Orders
 * Maximum 12 characters
 * 
 * @param reference - Account reference
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateAccountReference(reference: string): boolean {
    if (!reference || reference.trim().length === 0) {
        throw new Error('Account reference cannot be empty');
    }

    if (reference.length > 12) {
        throw new Error('Account reference must be 12 characters or less');
    }

    return true;
}

/**
 * Validate transaction description/remarks
 * 2-100 characters for M-Pesa
 * 
 * @param description - Transaction description
 * @param minLength - Minimum length (default 2)
 * @param maxLength - Maximum length (default 100)
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateDescription(
    description: string,
    minLength: number = 2,
    maxLength: number = 100
): boolean {
    if (!description || description.trim().length < minLength) {
        throw new Error(`Description must be at least ${minLength} characters`);
    }

    if (description.length > maxLength) {
        throw new Error(`Description must be ${maxLength} characters or less`);
    }

    return true;
}

/**
 * Validate callback URL
 * Must be a valid HTTPS URL (HTTP allowed for localhost/sandbox)
 * 
 * @param url - Callback URL
 * @param allowHttp - Allow HTTP (for development)
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateCallbackURL(url: string, allowHttp: boolean = false): boolean {
    try {
        const parsed = new URL(url);

        if (!allowHttp && parsed.protocol !== 'https:') {
            throw new Error('Callback URL must use HTTPS protocol');
        }

        if (!['http:', 'https:'].includes(parsed.protocol)) {
            throw new Error('Callback URL must use HTTP or HTTPS protocol');
        }

        return true;
    } catch (error) {
        throw new Error(`Invalid callback URL: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Validate idempotency key
 * Should be a UUID v4 format
 * 
 * @param key - Idempotency key
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateIdempotencyKey(key: string): boolean {
    if (!key || key.trim().length === 0) {
        throw new Error('Idempotency key is required');
    }

    // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(key)) {
        throw new Error('Idempotency key must be a valid UUID v4');
    }

    return true;
}

/**
 * Validate environment
 * Must be either 'sandbox' or 'live'
 * 
 * @param env - Environment string
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateEnvironment(env: string): env is 'sandbox' | 'live' {
    if (env !== 'sandbox' && env !== 'live') {
        throw new Error('Environment must be either "sandbox" or "live"');
    }

    return true;
}

/**
 * Validate standing order frequency
 * 
 * @param frequency - Frequency code (1-8)
 * @returns Frequency name
 * @throws Error if invalid
 */
export function validateFrequency(frequency: string): string {
    const frequencyMap: Record<string, string> = {
        '1': 'oneOff',
        '2': 'daily',
        '3': 'weekly',
        '4': 'monthly',
        '5': 'biMonthly',
        '6': 'quarterly',
        '7': 'halfYear',
        '8': 'yearly',
    };

    if (!frequencyMap[frequency]) {
        throw new Error('Invalid frequency. Must be 1-8 (1=One Off, 2=Daily, 3=Weekly, etc.)');
    }

    return frequencyMap[frequency];
}

/**
 * Validate date in YYYYMMDD format
 * 
 * @param date - Date string
 * @returns true if valid
 * @throws Error if invalid
 */
export function validateDateYYYYMMDD(date: string): boolean {
    const regex = /^\d{8}$/;

    if (!regex.test(date)) {
        throw new Error('Date must be in YYYYMMDD format (e.g., 20240905)');
    }

    const year = parseInt(date.substring(0, 4));
    const month = parseInt(date.substring(4, 6));
    const day = parseInt(date.substring(6, 8));

    if (month < 1 || month > 12) {
        throw new Error('Invalid month in date');
    }

    if (day < 1 || day > 31) {
        throw new Error('Invalid day in date');
    }

    if (year < 2020 || year > 2100) {
        throw new Error('Invalid year in date');
    }

    return true;
}
