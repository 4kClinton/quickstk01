/**
 * Rate Limiting for QuickSTK API
 * Tracks and enforces rate limits per API key
 */

import { mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { Id } from "../_generated/dataModel";
import { rateLimitError } from "./apiErrors";

// Rate limit: 100 requests per minute by default
const DEFAULT_RATE_LIMIT = 100;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

/**
 * Check if request should be rate limited
 */
export const checkRateLimit = query({
    args: {
        apiKeyId: v.id("apiKeys"),
    },
    handler: async (ctx, args) => {
        const now = Date.now();
        const windowStart = now - RATE_LIMIT_WINDOW_MS;

        // Count requests in the last minute
        // Note: In production, you'd want a dedicated rateLimits table
        // For now, we'll use a simple in-memory approach or track in apiKeys

        // This is a simplified version - you'd want to track actual requests
        // For now, we'll return allowed: true and implement proper tracking later

        return {
            allowed: true,
            limit: DEFAULT_RATE_LIMIT,
            remaining: DEFAULT_RATE_LIMIT,
            resetAt: now + RATE_LIMIT_WINDOW_MS,
        };
    },
});

/**
 * Record an API request for rate limiting
 */
export const recordRequest = mutation({
    args: {
        apiKeyId: v.id("apiKeys"),
        endpoint: v.string(),
        method: v.string(),
    },
    handler: async (ctx, args) => {
        // In production, insert into a rateLimitRequests table
        // For now, we just update the lastUsedAt timestamp
        await ctx.db.patch(args.apiKeyId, {
            lastUsedAt: Date.now(),
        });
    },
});

/**
 * Enforce rate limit (throws error if exceeded)
 */
export async function enforceRateLimit(
    ctx: any,
    apiKeyId: Id<"apiKeys">
): Promise<void> {
    const result = await ctx.runQuery(checkRateLimit, { apiKeyId });

    if (!result.allowed) {
        throw rateLimitError(
            `Rate limit exceeded. Try again in ${Math.ceil((result.resetAt - Date.now()) / 1000)} seconds`
        );
    }
}
