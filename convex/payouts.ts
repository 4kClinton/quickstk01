import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createPayout = mutation({
    args: {
        userId: v.id("users"),
        type: v.union(v.literal("phone"), v.literal("till"), v.literal("paybill"), v.literal("pochi")),
        label: v.string(),
        phoneNumber: v.optional(v.string()),
        tillNumber: v.optional(v.string()),
        storeName: v.optional(v.string()),
        paybillNumber: v.optional(v.string()),
        accountNumber: v.optional(v.string()),
        isDefault: v.boolean(),
    },
    handler: async (ctx, args) => {
        // If this is default, unsettle other defaults
        if (args.isDefault) {
            const existingDefaults = await ctx.db
                .query("payouts")
                .withIndex("by_user_default", (q) =>
                    q.eq("userId", args.userId).eq("isDefault", true)
                )
                .collect();

            for (const payout of existingDefaults) {
                await ctx.db.patch(payout._id, { isDefault: false });
            }
        }

        const payoutId = await ctx.db.insert("payouts", {
            userId: args.userId,
            type: args.type,
            label: args.label,
            phoneNumber: args.phoneNumber,
            tillNumber: args.tillNumber,
            storeName: args.storeName,
            paybillNumber: args.paybillNumber,
            accountNumber: args.accountNumber,
            isDefault: args.isDefault,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        });

        return payoutId;
    },
});

export const getUserPayouts = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            return [];
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_email", (q) => q.eq("email", identity.email!))
            .first();

        if (!user) return [];

        return await ctx.db
            .query("payouts")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .collect();
    },
});

export const deletePayout = mutation({
    args: {
        payoutId: v.id("payouts"),
    },
    handler: async (ctx, args) => {
        await ctx.db.delete(args.payoutId);
    },
});

export const setDefaultPayout = mutation({
    args: {
        payoutId: v.id("payouts"),
    },
    handler: async (ctx, args) => {
        const payout = await ctx.db.get(args.payoutId);
        if (!payout) return;

        // Unset other defaults
        const existingDefaults = await ctx.db
            .query("payouts")
            .withIndex("by_user_default", (q) =>
                q.eq("userId", payout.userId).eq("isDefault", true)
            )
            .collect();

        for (const p of existingDefaults) {
            await ctx.db.patch(p._id, { isDefault: false });
        }

        await ctx.db.patch(args.payoutId, { isDefault: true });
    },
});


/**
 * Get user default payout method
 */
export const getDefaultPayout = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const defaultPayout = await ctx.db
            .query("payouts")
            .withIndex("by_user_default", (q) =>
                q.eq("userId", args.userId).eq("isDefault", true)
            )
            .first();

        return defaultPayout;
    },
});
