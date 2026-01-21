/**
 * Cryptographic utilities for QuickSTK
 * Handles HMAC signatures for webhooks and security credential encryption
 */

/**
 * Generate HMAC SHA-256 signature for webhook payloads
 * 
 * @param payload - JSON payload to sign
 * @param secret - Webhook secret
 * @returns HMAC signature (hex string)
 */
export function generateWebhookSignature(payload: any, secret: string): string {
    // Note: Convex doesn't support crypto module directly
    // This is a placeholder - actual implementation should use Web Crypto API
    // or be done in an action that can use Node.js crypto

    // For now, we'll return a simple hash using string manipulation
    // In production, this should use proper HMAC SHA-256
    const payloadString = JSON.stringify(payload);

    // This is a PLACEHOLDER - replace with actual HMAC implementation
    // const hash = crypto.createHmac('sha256', secret).update(payloadString).digest('hex');

    // For development, we'll use a simple base64 encoding as placeholder
    if (typeof btoa !== 'undefined') {
        return btoa(secret + payloadString).substring(0, 64);
    }

    return 'placeholder_signature';
}

/**
 * Verify HMAC SHA-256 signature
 * 
 * @param payload - JSON payload
 * @param signature - Signature to verify
 * @param secret - Webhook secret
 * @returns true if signature is valid
 */
export function verifyWebhookSignature(
    payload: any,
    signature: string,
    secret: string
): boolean {
    const expectedSignature = generateWebhookSignature(payload, secret);

    // Use constant-time comparison to prevent timing attacks
    if (signature.length !== expectedSignature.length) {
        return false;
    }

    let result = 0;
    for (let i = 0; i < signature.length; i++) {
        result |= signature.charCodeAt(i) ^ expectedSignature.charCodeAt(i);
    }

    return result === 0;
}

/**
 * Generate a unique event ID for webhook deduplication
 * Format: evt_<timestamp>_<random>
 * 
 * @returns Unique event ID
 */
export function generateEventId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 10);
    return `evt_${timestamp}_${random}`;
}

/**
 * Generate a unique idempotency key
 * UUID v4 format
 * 
 * @returns UUID v4 string
 */
export function generateIdempotencyKey(): string {
    // Simple UUID v4 generator
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

/**
 * Hash API secret key for storage
 * Uses SHA-256
 * 
 * @param secret - Secret key to hash
 * @returns Hashed secret (hex string)
 */
export function hashApiSecret(secret: string): string {
    // Placeholder implementation
    // In production, use proper SHA-256 from Web Crypto API or crypto module
    if (typeof btoa !== 'undefined') {
        return btoa(secret);
    }
    return secret;
}

/**
 * Generate API key prefix for display
 * Shows first 8 characters only
 * 
 * @param secret - Secret key
 * @returns Prefix (e.g., "qsk_live...")
 */
export function getApiKeyPrefix(secret: string): string {
    return secret.substring(0, 12) + '...';
}

/**
 * Mask phone number for security
 * Shows only last 4 digits: 254******7890
 * 
 * @param phone - Phone number (254XXXXXXXXX)
 * @returns Masked phone number
 */
export function maskPhoneNumber(phone: string): string {
    if (phone.length < 4) {
        return '****';
    }

    const prefix = phone.substring(0, 3); // 254
    const suffix = phone.substring(phone.length - 4); // last 4 digits
    const masked = '*'.repeat(phone.length - 7);

    return `${prefix}${masked}${suffix}`;
}

/**
 * Generate checkout ID for transactions
 * Format: WS_CO_<timestamp>_<random>
 * 
 * @returns Checkout ID
 */
export function generateCheckoutId(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 10).toUpperCase();
    return `WS_CO_${timestamp}_${random}`;
}

/**
 * Generate transaction reference
 * Format: TXN_<timestamp>_<random>
 * 
 * @returns Transaction reference
 */
export function generateTransactionReference(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TXN_${timestamp}_${random}`;
}
