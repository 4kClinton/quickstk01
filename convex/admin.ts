import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Admin: Get all users with pagination
export const getAllUsers = query({
    args: {
        limit: v.optional(v.number()),
        cursor: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 50;

        const users = await ctx.db
            .query("users")
            .order("desc")
            .take(limit + 1);

        const hasMore = users.length > limit;
        const results = hasMore ? users.slice(0, limit) : users;

        return {
            users: results,
            hasMore,
        };
    },
});

// Admin: Get all transactions across the platform
export const getAllTransactions = query({
    args: {
        limit: v.optional(v.number()),
        status: v.optional(v.union(v.literal("pending"), v.literal("success"), v.literal("failed"))),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 100;

        const transactions = await ctx.db
            .query("transactions")
            .order("desc")
            .take(limit);

        return args.status
            ? transactions.filter((t) => t.status === args.status)
            : transactions;
    },
});

// Admin: Get platform-wide statistics
export const getPlatformStats = query({
    args: {
        days: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const days = args.days ?? 30;
        const startTime = Date.now() - days * 24 * 60 * 60 * 1000;

        // Get all users
        const users = await ctx.db.query("users").collect();
        const recentUsers = users.filter((u) => u.createdAt >= startTime);

        // Get all transactions
        const transactions = await ctx.db.query("transactions").collect();
        const recentTransactions = transactions.filter(
            (t) => t.createdAt >= startTime
        );

        // Calculate totals
        const totalUsers = users.length;
        const newUsers = recentUsers.length;
        const totalTransactions = transactions.length;
        const recentTransactionCount = recentTransactions.length;

        const successfulTransactions = recentTransactions.filter(
            (t) => t.status === "success"
        );
        const totalVolume = successfulTransactions.reduce(
            (sum, t) => sum + t.amount,
            0
        );

        const platformEarnings = totalVolume * 0.01; // 1% fee

        // KYC stats
        const kycStats = {
            pending: users.filter((u) => u.kycStatus === "pending").length,
            submitted: users.filter((u) => u.kycStatus === "submitted").length,
            approved: users.filter((u) => u.kycStatus === "approved").length,
            rejected: users.filter((u) => u.kycStatus === "rejected").length,
        };

        // Calculate success rate
        const successRate =
            recentTransactionCount > 0
                ? (successfulTransactions.length / recentTransactionCount) * 100
                : 0;

        // Volume by day (last 7 days)
        const volumeByDay: Record<string, number> = {};
        for (let i = 0; i < 7; i++) {
            const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
            const dayKey = date.toISOString().split("T")[0];
            volumeByDay[dayKey] = 0;
        }

        successfulTransactions.forEach((t) => {
            const date = new Date(t.createdAt);
            const dayKey = date.toISOString().split("T")[0];
            if (volumeByDay[dayKey] !== undefined) {
                volumeByDay[dayKey] += t.amount;
            }
        });

        return {
            users: {
                total: totalUsers,
                new: newUsers,
                kyc: kycStats,
            },
            transactions: {
                total: totalTransactions,
                recent: recentTransactionCount,
                successRate: Math.round(successRate * 10) / 10,
            },
            volume: {
                total: totalVolume,
                byDay: Object.entries(volumeByDay)
                    .map(([date, amount]) => ({ date, amount }))
                    .reverse(),
            },
            earnings: {
                total: platformEarnings,
            },
        };
    },
});

// Admin: Suspend user
export const suspendUser = mutation({
    args: {
        userId: v.id("users"),
        reason: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await ctx.db.get(args.userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Deactivate all API keys
        const apiKeys = await ctx.db
            .query("apiKeys")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const key of apiKeys) {
            await ctx.db.patch(key._id, { active: false });
        }

        // Create notification for user
        await ctx.db.insert("notifications", {
            userId: args.userId,
            type: "account.suspended",
            title: "Account Suspended",
            message: args.reason || "Your account has been suspended. Please contact support.",
            read: false,
            createdAt: Date.now(),
        });

        return { success: true };
    },
});

// Admin: Unsuspend user
export const unsuspendUser = mutation({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const user = await ctx.db.get(args.userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Reactivate API keys
        const apiKeys = await ctx.db
            .query("apiKeys")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const key of apiKeys) {
            await ctx.db.patch(key._id, { active: true });
        }

        // Create notification
        await ctx.db.insert("notifications", {
            userId: args.userId,
            type: "account.reactivated",
            title: "Account Reactivated",
            message: "Your account has been reactivated. You can now use QuickSTK services.",
            read: false,
            createdAt: Date.now(),
        });

        return { success: true };
    },
});

// Admin: Approve KYC
export const approveKYC = mutation({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.userId, {
            kycStatus: "approved",
            updatedAt: Date.now(),
        });

        await ctx.db.insert("notifications", {
            userId: args.userId,
            type: "kyc.approved",
            title: "KYC Approved",
            message: "Your KYC verification has been approved. You can now access live API keys.",
            read: false,
            createdAt: Date.now(),
        });

        return { success: true };
    },
});

// Admin: Reject KYC
export const rejectKYC = mutation({
    args: {
        userId: v.id("users"),
        reason: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.userId, {
            kycStatus: "rejected",
            updatedAt: Date.now(),
        });

        await ctx.db.insert("notifications", {
            userId: args.userId,
            type: "kyc.rejected",
            title: "KYC Rejected",
            message: `Your KYC verification was rejected: ${args.reason}`,
            read: false,
            createdAt: Date.now(),
        });

        return { success: true };
    },
});

// Admin: Get pending KYC submissions
export const getPendingKYC = query({
    args: {},
    handler: async (ctx) => {
        const users = await ctx.db
            .query("users")
            .filter((q) => q.eq(q.field("kycStatus"), "submitted"))
            .collect();

        return users;
    },
});
