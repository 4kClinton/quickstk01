/**
 * API Authentication for QuickSTK
 * Validates API keys and manages authentication
 */

import { QueryCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";
import { authenticationError } from "./apiErrors";

// Simple hash function (same as in apiKeys.ts)
function simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
}

export interface AuthResult {
    userId: Id<"users">;
    environment: "sandbox" | "live";
    apiKeyId: Id<"apiKeys">;
}

/**
 * Extract API key from Authorization header
 */
export function extractApiKey(request: Request): string | null {
    const authHeader = request.headers.get("Authorization");

    if (!authHeader) {
        return null;
    }

    // Support both "Bearer sk_..." and "sk_..." formats
    const match = authHeader.match(/^(?:Bearer\s+)?(.+)$/i);
    return match ? match[1] : null;
}

/**
 * Authenticate API request
 */
export async function authenticateRequest(
    ctx: any,
    request: Request
): Promise<AuthResult> {
    const secretKey = extractApiKey(request);

    if (!secretKey) {
        throw authenticationError("Missing API key. Include 'Authorization: Bearer sk_...' header");
    }

    // Validate key format
    if (!secretKey.startsWith("sk_sandbox_") && !secretKey.startsWith("sk_live_")) {
        throw authenticationError("Invalid API key format");
    }

    // Hash the secret key
    const hash = simpleHash(secretKey);

    // Find matching active API key
    const allKeys = await ctx.db
        .query("apiKeys")
        .filter((q: any) => q.eq(q.field("active"), true))
        .collect();

    const matchingKey = allKeys.find((k: any) => k.secretKeyHash === hash);

    if (!matchingKey) {
        throw authenticationError("Invalid API key");
    }

    return {
        userId: matchingKey.userId,
        environment: matchingKey.environment,
        apiKeyId: matchingKey._id,
    };
}

/**
 * Update last used timestamp for API key
 * This should be called after successful authentication
 */
export async function updateLastUsedAt(
    ctx: any,
    apiKeyId: Id<"apiKeys">
): Promise<void> {
    await ctx.db.patch(apiKeyId, {
        lastUsedAt: Date.now(),
    });
}
