import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";

// Generate a random API key
function generateApiKey(prefix: string): string {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let key = prefix;
    for (let i = 0; i < 32; i++) {
        key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return key;
}

// Simple hash function (in production, use proper crypto)
function simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
}

// Generate new API keys for a user
export const generateKeys = mutation({
    args: {
        userId: v.id("users"),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        // Check if keys already exist for this environment
        const existing = await ctx.db
            .query("apiKeys")
            .withIndex("by_user_environment", (q) =>
                q.eq("userId", args.userId).eq("environment", args.environment)
            )
            .first();

        if (existing) {
            throw new Error(`API keys already exist for ${args.environment} environment`);
        }

        // Generate keys
        const publicKey = generateApiKey(`pk_${args.environment}_`);
        const secretKey = generateApiKey(`sk_${args.environment}_`);

        // Store keys (hash secret key for security)
        await ctx.db.insert("apiKeys", {
            userId: args.userId,
            publicKey,
            secretKeyHash: simpleHash(secretKey),
            secretKeyPrefix: secretKey.substring(0, 12),
            environment: args.environment,
            active: true,
            createdAt: now,
        });

        // Return the full keys (only shown once)
        return {
            publicKey,
            secretKey,
            environment: args.environment,
            message: "Store your secret key securely. It will not be shown again.",
        };
    },
});

// Rotate (regenerate) secret key
export const rotateKey = mutation({
    args: {
        userId: v.id("users"),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        // Find existing key
        const existing = await ctx.db
            .query("apiKeys")
            .withIndex("by_user_environment", (q) =>
                q.eq("userId", args.userId).eq("environment", args.environment)
            )
            .first();

        if (!existing) {
            throw new Error(`No API keys found for ${args.environment} environment`);
        }

        // Generate new secret key
        const newSecretKey = generateApiKey(`sk_${args.environment}_`);

        // Update the key record
        await ctx.db.patch(existing._id, {
            secretKeyHash: simpleHash(newSecretKey),
            secretKeyPrefix: newSecretKey.substring(0, 12),
            rotatedAt: now,
        });

        return {
            secretKey: newSecretKey,
            environment: args.environment,
            message: "Secret key has been rotated. Store the new key securely.",
        };
    },
});

// Get user's API keys (without full secret)
export const listKeys = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const keys = await ctx.db
            .query("apiKeys")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        return keys.map((key) => ({
            id: key._id,
            publicKey: key.publicKey,
            secretKeyPrefix: key.secretKeyPrefix,
            environment: key.environment,
            active: key.active,
            createdAt: key.createdAt,
            lastUsedAt: key.lastUsedAt,
            rotatedAt: key.rotatedAt,
        }));
    },
});

// Validate API key (for API authentication)
export const validateKey = query({
    args: {
        publicKey: v.optional(v.string()),
        secretKey: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        if (args.publicKey) {
            const key = await ctx.db
                .query("apiKeys")
                .withIndex("by_public_key", (q) => q.eq("publicKey", args.publicKey!))
                .first();

            if (key && key.active) {
                return {
                    valid: true,
                    userId: key.userId,
                    environment: key.environment,
                };
            }
        }

        if (args.secretKey) {
            // Check all active keys (would need better implementation for production)
            const allKeys = await ctx.db
                .query("apiKeys")
                .filter((q) => q.eq(q.field("active"), true))
                .collect();

            const hash = simpleHash(args.secretKey);
            const matchingKey = allKeys.find((k) => k.secretKeyHash === hash);

            if (matchingKey) {
                return {
                    valid: true,
                    userId: matchingKey.userId,
                    environment: matchingKey.environment,
                };
            }
        }

        return { valid: false };
    },
});

// Deactivate API key
export const deactivateKey = mutation({
    args: {
        userId: v.id("users"),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const key = await ctx.db
            .query("apiKeys")
            .withIndex("by_user_environment", (q) =>
                q.eq("userId", args.userId).eq("environment", args.environment)
            )
            .first();

        if (!key) {
            throw new Error("API key not found");
        }

        await ctx.db.patch(key._id, { active: false });

        return { success: true };
    },
});

// Reactivate API key
export const reactivateKey = mutation({
    args: {
        userId: v.id("users"),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const key = await ctx.db
            .query("apiKeys")
            .withIndex("by_user_environment", (q) =>
                q.eq("userId", args.userId).eq("environment", args.environment)
            )
            .first();

        if (!key) {
            throw new Error("API key not found");
        }

        await ctx.db.patch(key._id, { active: true });

        return { success: true };
    },
});

// Get Daraja credentials for M-Pesa integration
export const getDarajaCredentials = query({
    args: {
        userId: v.id("users"),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const credentials = await ctx.db
            .query("darajaCredentials")
            .withIndex("by_user_environment", (q) =>
                q.eq("userId", args.userId).eq("environment", args.environment)
            )
            .first();

        return credentials;
    },
});

// Update API key last used timestamp
export const updateApiKeyUsage = internalMutation({
    args: {
        apiKeyId: v.id("apiKeys"),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.apiKeyId, {
            lastUsedAt: Date.now(),
        });
    },
});
