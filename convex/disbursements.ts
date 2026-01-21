/**
 * Disbursement service for QuickSTK
 * Handles B2C, B2Pochi, and B2B transfers
 */

import { v } from "convex/values";
import { action, internalMutation, mutation, query } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { createMpesaClient, type MpesaCredentials } from "./lib/mpesa";
import { validateAndNormalizeMSISDN, validateDescription } from "./lib/validation";
import { toCents, fromCents, isWholeKES } from "./lib/currency";
import { generateTransactionReference } from "./lib/crypto";
import { Id } from "./_generated/dataModel";

/**
 * Get M-Pesa credentials (same as in payments.ts)
 */
const getMpesaCredentials = async (
    ctx: any,
    userId: Id<"users">,
    environment: "sandbox" | "live"
): Promise<MpesaCredentials> => {
    const credentials = await ctx.runQuery(api.apiKeys.getDarajaCredentials, {
        userId,
        environment,
    });

    if (!credentials) {
        throw new Error(`No ${environment} M-Pesa credentials found`);
    }

    const securityCredential =
        environment === "sandbox"
            ? process.env.SECURITY_CREDENTIAL_SANDBOX
            : process.env.SECURITY_CREDENTIAL_PRODUCTION;

    const initiatorName =
        environment === "sandbox"
            ? process.env.MPESA_INITIATOR_NAME_SANDBOX
            : process.env.MPESA_INITIATOR_NAME_PRODUCTION;

    return {
        consumerKey: credentials.consumerKey,
        consumerSecret: credentials.consumerSecret,
        shortcode: credentials.shortcode,
        passkey: credentials.passkey,
        initiatorName,
        securityCredential,
    };
};

/**
 * Initiate B2C payment (Business to Customer)
 */
export const initiateB2C = action({
    args: {
        userId: v.id("users"),
        phoneNumber: v.string(),
        amountKES: v.number(),
        commandID: v.union(
            v.literal("SalaryPayment"),
            v.literal("BusinessPayment"),
            v.literal("PromotionPayment")
        ),
        remarks: v.string(),
        occasion: v.optional(v.string()),
        transactionId: v.optional(v.id("transactions")),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args): Promise<{
        success: boolean;
        disbursementId: Id<"disbursements">;
        conversationId: string;
        originatorConversationId: string;
        responseDescription: string;
    }> => {
        // Validate inputs
        const phoneNumber = validateAndNormalizeMSISDN(args.phoneNumber);
        validateDescription(args.remarks);

        // Convert to cents
        const amountCents = toCents(args.amountKES);
        if (!isWholeKES(amountCents)) {
            throw new Error("Amount must be a whole KES value");
        }

        // Get credentials
        const credentials = await getMpesaCredentials(ctx, args.userId, args.environment);
        const mpesaClient = createMpesaClient(args.environment, credentials);

        // Generate originator conversation ID
        const originatorConversationID = generateTransactionReference();

        // Determine callback URLs
        const resultURL = `${process.env.NEXT_PUBLIC_CONVEX_URL}/mpesa/callback/b2c`;
        const queueTimeOutURL = `${process.env.NEXT_PUBLIC_CONVEX_URL}/mpesa/callback/b2c/timeout`;

        try {
            // Call M-Pesa B2C API
            const mpesaResponse = await mpesaClient.b2cPayment({
                phoneNumber,
                amount: args.amountKES,
                commandID: args.commandID,
                remarks: args.remarks,
                occasion: args.occasion,
                resultURL,
                queueTimeOutURL,
                originatorConversationID,
            });

            // Create disbursement record
            const disbursementId = await ctx.runMutation(internal.disbursements.createDisbursement, {
                transactionId: args.transactionId,
                userId: args.userId,
                type: "b2c",
                phone: phoneNumber,
                amount: amountCents,
                commandId: args.commandID,
                remarks: args.remarks,
                occasion: args.occasion,
                mpesaConversationId: mpesaResponse.ConversationID,
                mpesaOriginatorConversationId: originatorConversationID,
                environment: args.environment,
            });

            return {
                success: true,
                disbursementId,
                conversationId: mpesaResponse.ConversationID,
                originatorConversationId: originatorConversationID,
                responseDescription: mpesaResponse.ResponseDescription,
            };
        } catch (error) {
            throw new Error(`B2C disbursement failed: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    },
});

/**
 * Initiate B2Pochi payment (Business to Pochi la Biashara)
 */
export const initiateB2Pochi = action({
    args: {
        userId: v.id("users"),
        phoneNumber: v.string(),
        amountKES: v.number(),
        remarks: v.string(),
        occasion: v.optional(v.string()),
        transactionId: v.optional(v.id("transactions")),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args): Promise<{
        success: boolean;
        disbursementId: Id<"disbursements">;
        conversationId: string;
        originatorConversationId: string;
        responseDescription: string;
    }> => {
        // Validate inputs
        const phoneNumber = validateAndNormalizeMSISDN(args.phoneNumber);
        validateDescription(args.remarks);

        // Convert to cents
        const amountCents = toCents(args.amountKES);
        if (!isWholeKES(amountCents)) {
            throw new Error("Amount must be a whole KES value");
        }

        // Get credentials
        const credentials = await getMpesaCredentials(ctx, args.userId, args.environment);
        const mpesaClient = createMpesaClient(args.environment, credentials);

        // Generate originator conversation ID
        const originatorConversationID = generateTransactionReference();

        // Determine callback URLs
        const resultURL = `${process.env.NEXT_PUBLIC_CONVEX_URL}/mpesa/callback/b2pochi`;
        const queueTimeOutURL = `${process.env.NEXT_PUBLIC_CONVEX_URL}/mpesa/callback/b2pochi/timeout`;

        try {
            // Call M-Pesa B2Pochi API
            const mpesaResponse = await mpesaClient.b2PochiPayment({
                phoneNumber,
                amount: args.amountKES,
                commandID: "BusinessPayToPochi",
                remarks: args.remarks,
                occasion: args.occasion,
                resultURL,
                queueTimeOutURL,
                originatorConversationID,
            });

            // Create disbursement record
            const disbursementId = await ctx.runMutation(internal.disbursements.createDisbursement, {
                transactionId: args.transactionId,
                userId: args.userId,
                type: "b2pochi",
                phone: phoneNumber,
                amount: amountCents,
                commandId: "BusinessPayToPochi",
                remarks: args.remarks,
                occasion: args.occasion,
                mpesaConversationId: mpesaResponse.ConversationID,
                mpesaOriginatorConversationId: originatorConversationID,
                environment: args.environment,
            });

            return {
                success: true,
                disbursementId,
                conversationId: mpesaResponse.ConversationID,
                originatorConversationId: originatorConversationID,
                responseDescription: mpesaResponse.ResponseDescription,
            };
        } catch (error) {
            throw new Error(`B2Pochi disbursement failed: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    },
});

/**
 * Initiate B2B Express Checkout (Till to Paybill)
 */
export const initiateB2B = action({
    args: {
        userId: v.id("users"),
        primaryShortCode: v.string(), // Till number (debit)
        receiverShortCode: v.string(), // Paybill (credit)
        amountKES: v.number(),
        paymentRef: v.string(),
        partnerName: v.string(),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args): Promise<{
        success: boolean;
        disbursementId: Id<"disbursements">;
        requestRefID: string;
        responseCode: string;
        status: string;
    }> => {
        // Validate
        const amountCents = toCents(args.amountKES);
        if (!isWholeKES(amountCents)) {
            throw new Error("Amount must be a whole KES value");
        }

        // Get credentials
        const credentials = await getMpesaCredentials(ctx, args.userId, args.environment);
        const mpesaClient = createMpesaClient(args.environment, credentials);

        // Generate request ref ID
        const requestRefID = generateTransactionReference();

        // Callback URL
        const callbackURL = `${process.env.NEXT_PUBLIC_CONVEX_URL}/mpesa/callback/b2b`;

        try {
            // Call M-Pesa B2B API
            const mpesaResponse = await mpesaClient.b2bExpressCheckout({
                primaryShortCode: args.primaryShortCode,
                receiverShortCode: args.receiverShortCode,
                amount: args.amountKES,
                paymentRef: args.paymentRef,
                partnerName: args.partnerName,
                callbackURL,
                requestRefID,
            });

            // Create disbursement record
            const disbursementId = await ctx.runMutation(internal.disbursements.createB2BDisbursement, {
                userId: args.userId,
                primaryShortCode: args.primaryShortCode,
                receiverShortCode: args.receiverShortCode,
                amount: amountCents,
                paymentRef: args.paymentRef,
                requestRefID,
                environment: args.environment,
            });

            return {
                success: true,
                disbursementId,
                requestRefID,
                responseCode: mpesaResponse.code,
                status: mpesaResponse.status,
            };
        } catch (error) {
            throw new Error(`B2B transfer failed: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    },
});

/**
 * Internal mutation to create disbursement record
 */
export const createDisbursement = internalMutation({
    args: {
        transactionId: v.optional(v.id("transactions")),
        userId: v.id("users"),
        type: v.union(v.literal("b2c"), v.literal("b2pochi")),
        phone: v.string(),
        amount: v.number(),
        commandId: v.string(),
        remarks: v.string(),
        occasion: v.optional(v.string()),
        mpesaConversationId: v.string(),
        mpesaOriginatorConversationId: v.string(),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        return await ctx.db.insert("disbursements", {
            transactionId: args.transactionId,
            userId: args.userId,
            type: args.type,
            phone: args.phone,
            amount: args.amount,
            commandId: args.commandId,
            status: "pending",
            remarks: args.remarks,
            occasion: args.occasion,
            mpesaConversationId: args.mpesaConversationId,
            mpesaOriginatorConversationId: args.mpesaOriginatorConversationId,
            environment: args.environment,
            createdAt: now,
            updatedAt: now,
        });
    },
});

/**
 * Internal mutation to create B2B disbursement record
 */
export const createB2BDisbursement = internalMutation({
    args: {
        userId: v.id("users"),
        primaryShortCode: v.string(),
        receiverShortCode: v.string(),
        amount: v.number(),
        paymentRef: v.string(),
        requestRefID: v.string(),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        return await ctx.db.insert("disbursements", {
            userId: args.userId,
            type: "b2b",
            phone: "", // Not applicable for B2B
            amount: args.amount,
            commandId: "B2B",
            status: "pending",
            remarks: args.paymentRef,
            primaryShortCode: args.primaryShortCode,
            receiverShortCode: args.receiverShortCode,
            mpesaOriginatorConversationId: args.requestRefID,
            environment: args.environment,
            createdAt: now,
            updatedAt: now,
        });
    },
});

/**
 * Process B2C/B2Pochi callback
 */
export const processB2CCallback = mutation({
    args: {
        Result: v.object({
            ResultType: v.number(),
            ResultCode: v.number(),
            ResultDesc: v.string(),
            OriginatorConversationID: v.string(),
            ConversationID: v.string(),
            TransactionID: v.optional(v.string()),
            ResultParameters: v.optional(v.any()),
        }),
    },
    handler: async (ctx, args) => {
        const result = args.Result;

        // Find disbursement by originator conversation ID
        const disbursement = await ctx.db
            .query("disbursements")
            .withIndex("by_originator_conversation_id", (q) =>
                q.eq("mpesaOriginatorConversationId", result.OriginatorConversationID)
            )
            .first();

        if (!disbursement) {
            console.error("Disbursement not found:", result.OriginatorConversationID);
            throw new Error("Disbursement not found");
        }

        // Determine status
        const status = result.ResultCode === 0 ? "completed" : "failed";

        // Update disbursement
        await ctx.db.patch(disbursement._id, {
            status,
            resultCode: result.ResultCode,
            resultDesc: result.ResultDesc,
            mpesaTransactionId: result.TransactionID,
            updatedAt: Date.now(),
        });

        // Trigger webhook
        await ctx.scheduler.runAfter(0, internal.webhooks.triggerWebhooks, {
            userId: disbursement.userId,
            eventType: status === "completed" ? "disbursement.completed" : "disbursement.failed",
            payload: {
                event: status === "completed" ? "disbursement.completed" : "disbursement.failed",
                data: {
                    disbursementId: disbursement._id,
                    type: disbursement.type,
                    amount: fromCents(disbursement.amount),
                    phone: disbursement.phone,
                    mpesaTransactionId: result.TransactionID,
                    resultDesc: result.ResultDesc,
                    timestamp: new Date().toISOString(),
                },
            },
        });

        return {
            success: true,
            status,
            disbursementId: disbursement._id,
        };
    },
});

/**
 * Get disbursements for user
 */
export const getDisbursements = query({
    args: {
        userId: v.id("users"),
        status: v.optional(v.union(v.literal("pending"), v.literal("completed"), v.literal("failed"))),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit || 50;

        let disbursements;

        if (args.status) {
            const statusFilter = args.status as "pending" | "failed" | "completed";
            disbursements = await ctx.db
                .query("disbursements")
                .withIndex("by_user_status", (q) =>
                    q.eq("userId", args.userId).eq("status", statusFilter)
                )
                .order("desc")
                .take(limit);
        } else {
            disbursements = await ctx.db
                .query("disbursements")
                .withIndex("by_user", (q) => q.eq("userId", args.userId))
                .order("desc")
                .take(limit);
        }

        return disbursements.map((d) => ({
            ...d,
            amountKES: fromCents(d.amount),
        }));
    },
});
