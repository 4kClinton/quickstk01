/**
 * API Request Validation for QuickSTK
 * Schema validation and sanitization
 */

import { validationError } from "./apiErrors";

/**
 * Validate phone number (Kenyan format)
 */
export function validatePhone(phone: unknown): string {
    if (typeof phone !== "string") {
        throw validationError("Phone number must be a string");
    }

    // Remove whitespace and special characters
    const cleaned = phone.replace(/[\s\-\(\)]/g, "");

    // Validate format: Must be 12 digits starting with 254
    if (!/^254\d{9}$/.test(cleaned)) {
        throw validationError(
            "Invalid phone number. Must be in format 254XXXXXXXXX",
            { provided: phone }
        );
    }

    return cleaned;
}

/**
 * Validate amount (must be positive number)
 */
export function validateAmount(amount: unknown): number {
    if (typeof amount !== "number" || isNaN(amount)) {
        throw validationError("Amount must be a valid number");
    }

    if (amount <= 0) {
        throw validationError("Amount must be greater than 0");
    }

    // Max 6 decimal places
    if (!Number.isInteger(amount * 1000000)) {
        throw validationError("Amount can have at most 6 decimal places");
    }

    return amount;
}

/**
 * Validate reference string
 */
export function validateReference(reference: unknown): string {
    if (typeof reference !== "string") {
        throw validationError("Reference must be a string");
    }

    const trimmed = reference.trim();

    if (trimmed.length === 0) {
        throw validationError("Reference cannot be empty");
    }

    if (trimmed.length > 50) {
        throw validationError("Reference must be 50 characters or less");
    }

    // Only alphanumeric, spaces, and common punctuation
    if (!/^[a-zA-Z0-9\s\-_\.]+$/.test(trimmed)) {
        throw validationError("Reference contains invalid characters");
    }

    return trimmed;
}

/**
 * Validate description/remarks
 */
export function validateDescription(description: unknown, maxLength: number = 100): string {
    if (typeof description !== "string") {
        throw validationError("Description must be a string");
    }

    const trimmed = description.trim();

    if (trimmed.length === 0) {
        throw validationError("Description cannot be empty");
    }

    if (trimmed.length > maxLength) {
        throw validationError(`Description must be ${maxLength} characters or less`);
    }

    return trimmed;
}

/**
 * Validate optional string field
 */
export function validateOptionalString(
    value: unknown,
    fieldName: string,
    maxLength: number = 100
): string | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }

    if (typeof value !== "string") {
        throw validationError(`${fieldName} must be a string`);
    }

    const trimmed = value.trim();

    if (trimmed.length > maxLength) {
        throw validationError(`${fieldName} must be ${maxLength} characters or less`);
    }

    return trimmed || undefined;
}

/**
 * Validate callback URL
 */
export function validateCallbackUrl(url: unknown): string | undefined {
    if (url === undefined || url === null) {
        return undefined;
    }

    if (typeof url !== "string") {
        throw validationError("Callback URL must be a string");
    }

    const trimmed = url.trim();

    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
            throw new Error("Invalid protocol");
        }
        return trimmed;
    } catch {
        throw validationError("Invalid callback URL format");
    }
}

/**
 * Validate idempotency key
 */
export function validateIdempotencyKey(key: unknown): string {
    if (typeof key !== "string") {
        throw validationError("Idempotency key must be a string");
    }

    const trimmed = key.trim();

    if (trimmed.length === 0) {
        throw validationError("Idempotency key cannot be empty");
    }

    if (trimmed.length > 255) {
        throw validationError("Idempotency key must be 255 characters or less");
    }

    // Only alphanumeric, hyphens, and underscores
    if (!/^[a-zA-Z0-9\-_]+$/.test(trimmed)) {
        throw validationError("Idempotency key contains invalid characters");
    }

    return trimmed;
}

/**
 * Validate B2C command ID
 */
export function validateB2CCommandId(commandId: unknown): string {
    if (typeof commandId !== "string") {
        throw validationError("Command ID must be a string");
    }

    const valid = [
        "SalaryPayment",
        "BusinessPayment",
        "PromotionPayment",
    ];

    if (!valid.includes(commandId)) {
        throw validationError(
            `Invalid command ID. Must be one of: ${valid.join(", ")}`,
            { provided: commandId }
        );
    }

    return commandId;
}

/**
 * Validate standing order frequency
 */
export function validateFrequency(frequency: unknown): string {
    if (typeof frequency !== "string") {
        throw validationError("Frequency must be a string");
    }

    const valid = [
        "oneOff",
        "daily",
        "weekly",
        "monthly",
        "biMonthly",
        "quarterly",
        "halfYear",
        "yearly",
    ];

    if (!valid.includes(frequency)) {
        throw validationError(
            `Invalid frequency. Must be one of: ${valid.join(", ")}`,
            { provided: frequency }
        );
    }

    return frequency;
}

/**
 * Validate date in YYYYMMDD format
 */
export function validateDateYYYYMMDD(date: unknown): string {
    if (typeof date !== "string") {
        throw validationError("Date must be a string in YYYYMMDD format");
    }

    if (!/^\d{8}$/.test(date)) {
        throw validationError(
            "Invalid date format. Must be YYYYMMDD",
            { provided: date }
        );
    }

    // Validate it's a real date
    const year = parseInt(date.substring(0, 4));
    const month = parseInt(date.substring(4, 6));
    const day = parseInt(date.substring(6, 8));

    if (month < 1 || month > 12) {
        throw validationError("Invalid month in date");
    }

    if (day < 1 || day > 31) {
        throw validationError("Invalid day in date");
    }

    return date;
}

/**
 * Parse and validate JSON request body
 */
export async function parseJsonBody(request: Request): Promise<any> {
    const contentType = request.headers.get("Content-Type");

    if (!contentType?.includes("application/json")) {
        throw validationError("Content-Type must be application/json");
    }

    try {
        const text = await request.text();
        return JSON.parse(text);
    } catch {
        throw validationError("Invalid JSON in request body");
    }
}
