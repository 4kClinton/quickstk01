import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// List transactions with pagination and filters
export const listTransactions = query({
    args: {
        userId: v.id("users"),
        status: v.optional(v.union(v.literal("pending"), v.literal("success"), v.literal("failed"))),
        limit: v.optional(v.number()),
        cursor: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 20;

        let query = ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc");

        const transactions = await query.take(limit + 1);

        // Filter by status if provided
        const filtered = args.status
            ? transactions.filter((t) => t.status === args.status)
            : transactions;

        const hasMore = filtered.length > limit;
        const results = hasMore ? filtered.slice(0, limit) : filtered;

        return {
            transactions: results,
            hasMore,
            nextCursor: hasMore ? results[results.length - 1]._id : null,
        };
    },
});

// Get single transaction by ID or checkoutId
export const getTransaction = query({
    args: {
        transactionId: v.optional(v.id("transactions")),
        checkoutId: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        if (args.transactionId) {
            return await ctx.db.get(args.transactionId);
        }

        if (args.checkoutId) {
            return await ctx.db
                .query("transactions")
                .withIndex("by_checkout_id", (q) => q.eq("checkoutId", args.checkoutId!))
                .first();
        }

        return null;
    },
});

// Get dashboard statistics
export const getStats = query({
    args: {
        userId: v.id("users"),
        days: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const days = args.days ?? 30;
        const startTime = Date.now() - days * 24 * 60 * 60 * 1000;

        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        const recentTransactions = transactions.filter(
            (t) => t.createdAt >= startTime
        );

        // Calculate stats
        const totalVolume = recentTransactions
            .filter((t) => t.status === "success")
            .reduce((sum, t) => sum + t.amount, 0);

        const successCount = recentTransactions.filter(
            (t) => t.status === "success"
        ).length;
        const totalCount = recentTransactions.length;
        const successRate = totalCount > 0 ? (successCount / totalCount) * 100 : 0;

        // Calculate earnings (1% fee)
        const earnings = totalVolume * 0.01;

        // Calculate volume by day for chart
        const volumeByDay: Record<string, number> = {};
        for (let i = 0; i < 7; i++) {
            const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
            const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
            volumeByDay[dayName] = 0;
        }

        recentTransactions
            .filter((t) => t.status === "success")
            .forEach((t) => {
                const date = new Date(t.createdAt);
                const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
                if (volumeByDay[dayName] !== undefined) {
                    volumeByDay[dayName] += t.amount;
                }
            });

        const chartData = Object.entries(volumeByDay)
            .map(([day, amount]) => ({ day, amount }))
            .reverse();

        // Get active webhooks count
        const webhooks = await ctx.db
            .query("webhooks")
            .withIndex("by_active", (q) =>
                q.eq("userId", args.userId).eq("active", true)
            )
            .collect();

        return {
            totalVolume,
            successRate: Math.round(successRate * 10) / 10,
            earnings,
            activeWebhooks: webhooks.length,
            totalTransactions: totalCount,
            successfulTransactions: successCount,
            chartData,
        };
    },
});

// Get recent transactions for dashboard preview
export const getRecentTransactions = query({
    args: {
        userId: v.id("users"),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 5;

        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .take(limit);

        return transactions;
    },
});

// Export transactions data for CSV
export const exportTransactions = query({
    args: {
        userId: v.id("users"),
        startDate: v.optional(v.number()),
        endDate: v.optional(v.number()),
        status: v.optional(v.union(v.literal("pending"), v.literal("success"), v.literal("failed"))),
    },
    handler: async (ctx, args) => {
        let transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .collect();

        // Apply filters
        if (args.startDate) {
            transactions = transactions.filter((t) => t.createdAt >= args.startDate!);
        }
        if (args.endDate) {
            transactions = transactions.filter((t) => t.createdAt <= args.endDate!);
        }
        if (args.status) {
            transactions = transactions.filter((t) => t.status === args.status);
        }

        // Format for CSV export
        return transactions.map((t) => ({
            checkoutId: t.checkoutId,
            phone: t.phone,
            amount: t.amount,
            reference: t.reference,
            status: t.status,
            receiptNumber: t.receiptNumber || "",
            createdAt: new Date(t.createdAt).toISOString(),
        }));
    },
});

// Search transactions
export const searchTransactions = query({
    args: {
        userId: v.id("users"),
        query: v.string(),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 20;
        const searchQuery = args.query.toLowerCase();

        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        // Search in checkoutId, phone, reference
        const filtered = transactions.filter(
            (t) =>
                t.checkoutId.toLowerCase().includes(searchQuery) ||
                t.phone.includes(searchQuery) ||
                t.reference.toLowerCase().includes(searchQuery)
        );

        return filtered.slice(0, limit);
    },
});
