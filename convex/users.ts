import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

// Sync user from Clerk webhook
export const syncUser = internalMutation({
    args: {
        clerkId: v.string(),
        email: v.string(),
        name: v.string(),
        avatarUrl: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const existingUser = await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", args.email))
            .first();

        const now = Date.now();

        if (existingUser) {
            await ctx.db.patch(existingUser._id, {
                name: args.name,
                avatarUrl: args.avatarUrl,
                updatedAt: now,
                // We could also store clerkId if we add it to schema, but email is reliable for now
            });
            return existingUser._id;
        }

        const newUserId = await ctx.db.insert("users", {
            email: args.email,
            name: args.name,
            avatarUrl: args.avatarUrl,
            role: "user",
            kycStatus: "pending",
            onboardingCompleted: false,
            createdAt: now,
            updatedAt: now,
        });

        return newUserId;
    },
});

// Create a new user
export const createUser = mutation({
    args: {
        email: v.string(),
        name: v.string(),
        phone: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        // Check if user already exists
        const existing = await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", args.email))
            .first();

        if (existing) {
            return existing._id;
        }

        const userId = await ctx.db.insert("users", {
            email: args.email,
            name: args.name,
            phone: args.phone,
            role: "user",
            kycStatus: "pending",
            onboardingCompleted: false,
            createdAt: now,
            updatedAt: now,
        });

        return userId;
    },
});

// Get user by email
export const getUserByEmail = query({
    args: {
        email: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", args.email))
            .first();
    },
});

// Get current user identity
export const getUserIdentity = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return null;

        return await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", identity.email!))
            .first();
    },
});

// Get user by ID
export const getUser = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.userId);
    },
});

// Update user profile
export const updateUser = mutation({
    args: {
        userId: v.id("users"),
        name: v.optional(v.string()),
        phone: v.optional(v.string()),
        businessName: v.optional(v.string()),
        businessType: v.optional(v.string()),
        timezone: v.optional(v.string()),
        avatarUrl: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const { userId, ...updates } = args;

        const filteredUpdates: Record<string, unknown> = { updatedAt: Date.now() };
        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                filteredUpdates[key] = value;
            }
        }

        await ctx.db.patch(userId, filteredUpdates);

        return { success: true };
    },
});

// Update KYC status
export const updateKYC = mutation({
    args: {
        userId: v.id("users"),
        kycStatus: v.union(
            v.literal("pending"),
            v.literal("submitted"),
            v.literal("approved"),
            v.literal("rejected")
        ),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.userId, {
            kycStatus: args.kycStatus,
            updatedAt: Date.now(),
        });

        return { success: true };
    },
});

// Complete onboarding
export const completeOnboarding = mutation({
    args: {
        userId: v.id("users"),
        businessName: v.string(),
        businessType: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.userId, {
            businessName: args.businessName,
            businessType: args.businessType,
            onboardingCompleted: true,
            updatedAt: Date.now(),
        });

        return { success: true };
    },
});

// Store Daraja credentials
export const storeDarajaCredentials = mutation({
    args: {
        userId: v.id("users"),
        consumerKey: v.string(),
        consumerSecret: v.string(),
        shortcode: v.string(),
        passkey: v.string(),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        // Check if credentials already exist
        const existing = await ctx.db
            .query("darajaCredentials")
            .withIndex("by_user_environment", (q) =>
                q.eq("userId", args.userId).eq("environment", args.environment)
            )
            .first();

        if (existing) {
            // Update existing
            await ctx.db.patch(existing._id, {
                consumerKey: args.consumerKey,
                consumerSecret: args.consumerSecret,
                shortcode: args.shortcode,
                passkey: args.passkey,
                verified: false,
                updatedAt: now,
            });
        } else {
            // Create new
            await ctx.db.insert("darajaCredentials", {
                userId: args.userId,
                consumerKey: args.consumerKey,
                consumerSecret: args.consumerSecret,
                shortcode: args.shortcode,
                passkey: args.passkey,
                environment: args.environment,
                verified: false,
                createdAt: now,
                updatedAt: now,
            });
        }

        return { success: true };
    },
});

// Get user's Daraja credentials (masked)
export const getDarajaCredentials = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const credentials = await ctx.db
            .query("darajaCredentials")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        // Mask sensitive data
        return credentials.map((cred) => ({
            id: cred._id,
            shortcode: cred.shortcode,
            environment: cred.environment,
            verified: cred.verified,
            consumerKeyPrefix: cred.consumerKey.substring(0, 8) + "...",
            createdAt: cred.createdAt,
            updatedAt: cred.updatedAt,
        }));
    },
});

// Get user notifications
export const getNotifications = query({
    args: {
        userId: v.id("users"),
        unreadOnly: v.optional(v.boolean()),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 20;

        if (args.unreadOnly) {
            return await ctx.db
                .query("notifications")
                .withIndex("by_user_read", (q) =>
                    q.eq("userId", args.userId).eq("read", false)
                )
                .order("desc")
                .take(limit);
        }

        return await ctx.db
            .query("notifications")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .take(limit);
    },
});

// Mark notification as read
export const markNotificationRead = mutation({
    args: {
        notificationId: v.id("notifications"),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.notificationId, { read: true });
        return { success: true };
    },
});

// Mark all notifications as read
export const markAllNotificationsRead = mutation({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const unreadNotifications = await ctx.db
            .query("notifications")
            .withIndex("by_user_read", (q) =>
                q.eq("userId", args.userId).eq("read", false)
            )
            .collect();

        for (const notification of unreadNotifications) {
            await ctx.db.patch(notification._id, { read: true });
        }

        return { success: true, count: unreadNotifications.length };
    },
});
