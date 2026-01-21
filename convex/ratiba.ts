/**
 * M-Pesa Ratiba (Standing Orders) service for QuickSTK
 * Creates and manages recurring payments
 */

import { v } from "convex/values";
import { action, internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { createMpesaClient, type MpesaCredentials } from "./lib/mpesa";
import {
    validateAndNormalizeMSISDN,
    validateAccountReference,
    validateDescription,
    validateDateYYYYMMDD,
    validateFrequency,
} from "./lib/validation";
import { toCents, fromCents, isWholeKES } from "./lib/currency";
import { Id } from "./_generated/dataModel";

/**
 * Get M-Pesa credentials
 */
const getMpesaCredentials = async (
    ctx: any,
    userId: Id<"users">,
    environment: "sandbox" | "live"
): Promise<MpesaCredentials> => {
    // Implementation similar to other files
    // This would normally query the database for credentials
    throw new Error("Not implemented - use actual credentials query");
};

/**
 * Create standing order
 */
export const createStandingOrder = action({
    args: {
        userId: v.id("users"),
        name: v.string(),
        phoneNumber: v.string(),
        amountKES: v.number(),
        frequency: v.union(
            v.literal("1"),
            v.literal("2"),
            v.literal("3"),
            v.literal("4"),
            v.literal("5"),
            v.literal("6"),
            v.literal("7"),
            v.literal("8")
        ),
        startDate: v.string(), // YYYYMMDD
        endDate: v.string(), // YYYYMMDD
        accountReference: v.string(),
        transactionDesc: v.string(),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args): Promise<any> => {
        // Validate inputs
        const phoneNumber = validateAndNormalizeMSISDN(args.phoneNumber);
        validateDateYYYYMMDD(args.startDate);
        validateDateYYYYMMDD(args.endDate);
        validateAccountReference(args.accountReference);
        validateDescription(args.transactionDesc);
        const frequencyName = validateFrequency(args.frequency);

        // Convert amount
        const amountCents = toCents(args.amountKES);
        if (!isWholeKES(amountCents)) {
            throw new Error("Amount must be a whole KES value");
        }

        // Get credentials
        const credentials = await getMpesaCredentials(ctx, args.userId, args.environment);
        const mpesaClient = createMpesaClient(args.environment, credentials);

        // Callback URL
        const callbackURL = `${process.env.NEXT_PUBLIC_CONVEX_URL}/mpesa/callback/ratiba`;

        try {
            // Call M-Pesa Ratiba API
            const mpesaResponse = await mpesaClient.createStandingOrder({
                standingOrderName: args.name,
                phoneNumber,
                amount: args.amountKES,
                frequency: args.frequency,
                startDate: args.startDate,
                endDate: args.endDate,
                accountReference: args.accountReference,
                transactionDesc: args.transactionDesc,
                callbackURL,
            });

            // Create standing order record
            const standingOrderId: Id<"standingOrders"> = await ctx.runMutation(internal.ratiba.createStandingOrderRecord as any, {
                userId: args.userId,
                name: args.name,
                phoneNumber,
                amount: amountCents,
                frequency: frequencyName as any,
                startDate: args.startDate,
                endDate: args.endDate,
                accountReference: args.accountReference,
                transactionDesc: args.transactionDesc,
                mpesaResponseRefId: mpesaResponse.ResponseHeader?.responseRefID,
                environment: args.environment,
            });

            return {
                success: true,
                standingOrderId,
                responseRefId: mpesaResponse.ResponseHeader?.responseRefID,
                responseDescription: mpesaResponse.ResponseHeader?.responseDescription,
            };
        } catch (error) {
            throw new Error(`Failed to create standing order: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    },
});

/**
 * Internal mutation to create standing order record
 */
export const createStandingOrderRecord = internalMutation({
    args: {
        userId: v.id("users"),
        name: v.string(),
        phoneNumber: v.string(),
        amount: v.number(),
        frequency: v.union(
            v.literal("oneOff"),
            v.literal("daily"),
            v.literal("weekly"),
            v.literal("monthly"),
            v.literal("biMonthly"),
            v.literal("quarterly"),
            v.literal("halfYear"),
            v.literal("yearly")
        ),
        startDate: v.string(),
        endDate: v.string(),
        accountReference: v.string(),
        transactionDesc: v.string(),
        mpesaResponseRefId: v.optional(v.string()),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        return await ctx.db.insert("standingOrders", {
            userId: args.userId,
            name: args.name,
            phoneNumber: args.phoneNumber,
            amount: args.amount,
            frequency: args.frequency,
            startDate: args.startDate,
            endDate: args.endDate,
            accountReference: args.accountReference,
            transactionDesc: args.transactionDesc,
            status: "active",
            mpesaResponseRefId: args.mpesaResponseRefId,
            nextExecutionDate: args.startDate,
            environment: args.environment,
            createdAt: now,
            updatedAt: now,
        });
    },
});

/**
 * Process Ratiba callback
 */
export const processRatibaCallback = mutation({
    args: {
        responseHeader: v.object({
            responseRefID: v.string(),
            responseCode: v.string(),
            responseDescription: v.string(),
        }),
        responseBody: v.object({
            responseData: v.array(
                v.object({
                    name: v.string(),
                    value: v.string(),
                })
            ),
        }),
    },
    handler: async (ctx, args) => {
        const { responseHeader, responseBody } = args;

        // Find standing order by response ref ID
        const standingOrder = await ctx.db
            .query("standingOrders")
            .filter((q) => q.eq(q.field("mpesaResponseRefId"), responseHeader.responseRefID))
            .first();

        if (!standingOrder) {
            console.error("Standing order not found:", responseHeader.responseRefID);
            throw new Error("Standing order not found");
        }

        // Extract transaction ID from response data
        const transactionIdData = responseBody.responseData.find((item) => item.name === "TransactionID");
        const mpesaTransactionId = transactionIdData?.value;

        // Extract status
        const statusData = responseBody.responseData.find((item) => item.name === "Status");
        const status = statusData?.value === "OKAY" ? "active" : "cancelled";

        // Update standing order
        await ctx.db.patch(standingOrder._id, {
            status: status as any,
            mpesaTransactionId,
            lastExecutedAt: Date.now(),
            updatedAt: Date.now(),
        });

        // Trigger webhook
        await ctx.scheduler.runAfter(0, internal.webhooks.triggerWebhooks, {
            userId: standingOrder.userId,
            eventType: "standing_order.executed",
            payload: {
                event: "standing_order.executed",
                data: {
                    standingOrderId: standingOrder._id,
                    name: standingOrder.name,
                    amount: fromCents(standingOrder.amount),
                    mpesaTransactionId,
                    status,
                    timestamp: new Date().toISOString(),
                },
            },
        });

        return {
            success: true,
            status,
            standingOrderId: standingOrder._id,
        };
    },
});

/**
 * Pause standing order
 */
export const pauseStandingOrder = mutation({
    args: {
        standingOrderId: v.id("standingOrders"),
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const standingOrder = await ctx.db.get(args.standingOrderId);

        if (!standingOrder) {
            throw new Error("Standing order not found");
        }

        if (standingOrder.userId !== args.userId) {
            throw new Error("Unauthorized");
        }

        await ctx.db.patch(args.standingOrderId, {
            status: "paused",
            updatedAt: Date.now(),
        });

        return { success: true };
    },
});

/**
 * Cancel standing order
 */
export const cancelStandingOrder = mutation({
    args: {
        standingOrderId: v.id("standingOrders"),
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const standingOrder = await ctx.db.get(args.standingOrderId);

        if (!standingOrder) {
            throw new Error("Standing order not found");
        }

        if (standingOrder.userId !== args.userId) {
            throw new Error("Unauthorized");
        }

        await ctx.db.patch(args.standingOrderId, {
            status: "cancelled",
            updatedAt: Date.now(),
        });

        return { success: true };
    },
});

/**
 * Get standing orders for user
 */
export const getStandingOrders = query({
    args: {
        userId: v.id("users"),
        status: v.optional(
            v.union(
                v.literal("active"),
                v.literal("paused"),
                v.literal("cancelled"),
                v.literal("completed")
            )
        ),
    },
    handler: async (ctx, args) => {
        let standingOrders;

        if (args.status) {
            const statusFilter = args.status as "completed" | "active" | "paused" | "cancelled";
            standingOrders = await ctx.db
                .query("standingOrders")
                .withIndex("by_user_status", (q) =>
                    q.eq("userId", args.userId).eq("status", statusFilter)
                )
                .collect();
        } else {
            standingOrders = await ctx.db
                .query("standingOrders")
                .withIndex("by_user", (q) => q.eq("userId", args.userId))
                .collect();
        }

        return standingOrders.map((so) => ({
            ...so,
            amountKES: fromCents(so.amount),
        }));
    },
});
