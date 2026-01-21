/**
 * Payment service functions for QuickSTK
 * Enhanced with idempotency, cent-based currency, and M-Pesa integration
 */

import { v } from "convex/values";
import { mutation, query, action, internalMutation } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { toCents, fromCents, isWholeKES, calculateQuickSTKFee } from "./lib/currency";
import {
    validateAndNormalizeMSISDN,
    validateMerchantReference,
    validateCustomDisplayName,
    validateIdempotencyKey,
} from "./lib/validation";
import { generateCheckoutId, generateTransactionReference } from "./lib/crypto";
import { createMpesaClient, type MpesaCredentials } from "./lib/mpesa";

/**
 * Check if idempotency key has been used before
 * Returns cached response if found
 */
const checkIdempotency = internalMutation({
    args: {
        idempotencyKey: v.string(),
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const cached = await ctx.db
            .query("idempotencyCache")
            .withIndex("by_key", (q) => q.eq("idempotencyKey", args.idempotencyKey))
            .first();

        if (cached) {
            // Check if expired (24 hours)
            if (cached.expiresAt < Date.now()) {
                // Delete expired entry
                await ctx.db.delete(cached._id);
                return null;
            }

            // Verify user owns this key
            if (cached.userId !== args.userId) {
                throw new Error("Idempotency key belongs to different user");
            }

            return cached.responsePayload;
        }

        return null;
    },
});

/**
 * Cache response for idempotency
 */
const cacheIdempotentResponse = internalMutation({
    args: {
        idempotencyKey: v.string(),
        userId: v.id("users"),
        responsePayload: v.any(),
    },
    handler: async (ctx, args) => {
        const now = Date.now();
        const expiresAt = now + 24 * 60 * 60 * 1000; // 24 hours

        await ctx.db.insert("idempotencyCache", {
            idempotencyKey: args.idempotencyKey,
            userId: args.userId,
            responsePayload: args.responsePayload,
            createdAt: now,
            expiresAt,
        });
    },
});

/**
 * Get M-Pesa credentials for user
 */
const getMpesaCredentials = async (
    ctx: any,
    userId: Id<"users">,
    environment: "sandbox" | "live"
): Promise<MpesaCredentials> => {
    const credentials = await ctx.db
        .query("darajaCredentials")
        .withIndex("by_user_environment", (q: any) =>
            q.eq("userId", userId).eq("environment", environment)
        )
        .first();

    if (!credentials) {
        throw new Error(`No ${environment} M-Pesa credentials found. Please configure in settings.`);
    }

    if (!credentials.verified) {
        throw new Error("M-Pesa credentials not verified. Please verify in settings.");
    }

    // Get security credential from env
    const securityCredential =
        environment === "sandbox"
            ? process.env.SECURITY_CREDENTIAL_SANDBOX
            : process.env.SECURITY_CREDENTIAL_PRODUCTION;

    if (!securityCredential) {
        throw new Error("Security credential not configured in environment");
    }

    // Get initiator name from env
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
 * Initiate STK Push payment with idempotency support
 */
export const initiateSTKPush = action({
    args: {
        userId: v.id("users"),
        phone: v.string(),
        amountKES: v.number(), // Amount in KES (e.g., 100.00)
        reference: v.string(),
        callbackUrl: v.optional(v.string()),
        customDisplayName: v.optional(v.string()),
        metadata: v.optional(v.any()),
        idempotencyKey: v.string(),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args): Promise<{
        success: boolean;
        checkoutId: string;
        transactionId: Id<"transactions">;
        merchantRequestId: string;
        checkoutRequestId: string;
        customerMessage: string;
        message: string;
    }> => {
        // Validate idempotency key
        validateIdempotencyKey(args.idempotencyKey);

        // Check if request already processed
        const cachedResponse = await ctx.runMutation(internal.payments.checkIdempotency, {
            idempotencyKey: args.idempotencyKey,
            userId: args.userId,
        });

        if (cachedResponse) {
            return cachedResponse; // Return cached response
        }

        // Validate inputs
        const phoneNumber = validateAndNormalizeMSISDN(args.phone);
        validateMerchantReference(args.reference);

        if (args.customDisplayName) {
            validateCustomDisplayName(args.customDisplayName);
        }

        // Convert to cents and validate
        const amountCents = toCents(args.amountKES);
        if (!isWholeKES(amountCents)) {
            throw new Error("Amount must be a whole KES value (no cents)");
        }

        // Get M-Pesa credentials
        const credentials = await getMpesaCredentials(ctx, args.userId, args.environment);

        // Create M-Pesa client
        const mpesaClient = createMpesaClient(args.environment, credentials);

        // Generate checkout ID
        const checkoutId = generateCheckoutId();
        const now = Date.now();

        // Determine callback URL
        const callbackUrl =
            args.callbackUrl ||
            `${process.env.NEXT_PUBLIC_CONVEX_URL}/mpesa/callback/stkpush`;

        try {
            // Initiate STK Push
            const mpesaResponse = await mpesaClient.stkPush({
                phoneNumber,
                amount: args.amountKES, // Send whole KES to M-Pesa
                accountReference: args.reference,
                transactionDesc: args.metadata?.description || "Payment",
                callbackURL: callbackUrl,
                customDisplayName: args.customDisplayName,
            });

            // Calculate fees
            const transactionFee = calculateQuickSTKFee(amountCents);

            // Create transaction record
            const transactionId = await ctx.runMutation(internal.payments.createTransaction, {
                userId: args.userId,
                checkoutId,
                phone: phoneNumber,
                amount: amountCents,
                reference: args.reference,
                merchantRequestId: mpesaResponse.MerchantRequestID,
                checkoutRequestId: mpesaResponse.CheckoutRequestID,
                callbackUrl,
                customDisplayName: args.customDisplayName,
                transactionFee,
                metadata: args.metadata,
                environment: args.environment,
                idempotencyKey: args.idempotencyKey,
            });

            const response = {
                success: true,
                checkoutId,
                transactionId,
                merchantRequestId: mpesaResponse.MerchantRequestID,
                checkoutRequestId: mpesaResponse.CheckoutRequestID,
                customerMessage: mpesaResponse.CustomerMessage,
                message: "STK Push initiated successfully",
            };

            // Cache response for idempotency
            await ctx.runMutation(internal.payments.cacheIdempotentResponse, {
                idempotencyKey: args.idempotencyKey,
                userId: args.userId,
                responsePayload: response,
            });

            return response;
        } catch (error) {
            throw new Error(`Failed to initiate STK Push: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
    },
});

/**
 * Internal mutation to create transaction
 */
export const createTransaction = internalMutation({
    args: {
        userId: v.id("users"),
        checkoutId: v.string(),
        phone: v.string(),
        amount: v.number(),
        reference: v.string(),
        merchantRequestId: v.string(),
        checkoutRequestId: v.string(),
        callbackUrl: v.string(),
        customDisplayName: v.optional(v.string()),
        transactionFee: v.number(),
        metadata: v.optional(v.any()),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
        idempotencyKey: v.string(),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        return await ctx.db.insert("transactions", {
            userId: args.userId,
            checkoutId: args.checkoutId,
            phone: args.phone,
            amount: args.amount,
            reference: args.reference,
            status: "pending",
            merchantRequestId: args.merchantRequestId,
            checkoutRequestId: args.checkoutRequestId,
            callbackUrl: args.callbackUrl,
            customDisplayName: args.customDisplayName,
            transactionFee: args.transactionFee,
            metadata: args.metadata,
            environment: args.environment,
            idempotencyKey: args.idempotencyKey,
            createdAt: now,
            updatedAt: now,
        });
    },
});

/**
 * Process M-Pesa callback (STK Push result)
 */
export const processCallback = mutation({
    args: {
        Body: v.object({
            stkCallback: v.object({
                MerchantRequestID: v.string(),
                CheckoutRequestID: v.string(),
                ResultCode: v.number(),
                ResultDesc: v.string(),
                CallbackMetadata: v.optional(
                    v.object({
                        Item: v.array(
                            v.object({
                                Name: v.string(),
                                Value: v.optional(v.union(v.string(), v.number())),
                            })
                        ),
                    })
                ),
            }),
        }),
    },
    handler: async (ctx, args) => {
        const callback = args.Body.stkCallback;

        // Find the transaction by checkoutRequestId
        const transaction = await ctx.db
            .query("transactions")
            .filter((q) => q.eq(q.field("checkoutRequestId"), callback.CheckoutRequestID))
            .first();

        if (!transaction) {
            console.error("Transaction not found for CheckoutRequestID:", callback.CheckoutRequestID);
            throw new Error("Transaction not found");
        }

        // Determine status
        const status = callback.ResultCode === 0 ? "success" : "failed";

        // Extract receipt number from callback metadata
        let receiptNumber: string | undefined;
        let mpesaReceiptValue: string | undefined;

        if (callback.CallbackMetadata) {
            const receiptItem = callback.CallbackMetadata.Item.find(
                (item) => item.Name === "MpesaReceiptNumber"
            );
            if (receiptItem && receiptItem.Value) {
                receiptNumber = String(receiptItem.Value);
                mpesaReceiptValue = receiptNumber;
            }
        }

        // Update transaction
        await ctx.db.patch(transaction._id, {
            status,
            resultCode: callback.ResultCode,
            resultDesc: callback.ResultDesc,
            receiptNumber,
            mpesaConversationId: callback.CheckoutRequestID,
            mpesaOriginatorConversationId: callback.MerchantRequestID,
            updatedAt: Date.now(),
        });

        // If successful, trigger split engine
        // ⚠️ SPLIT RULES DEACTIVATED - DO NOT UNCOMMENT WITHOUT USER APPROVAL
        if (status === "success") {
            // await ctx.scheduler.runAfter(0, internal.splits.executeSplitDisbursements, {
            //     transactionId: transaction._id,
            // });

            // Trigger webhooks
            await ctx.scheduler.runAfter(0, internal.webhooks.triggerWebhooks, {
                userId: transaction.userId,
                eventType: "payment.success",
                payload: {
                    event: "payment.success",
                    data: {
                        transactionId: transaction._id,
                        checkoutId: transaction.checkoutId,
                        amount: fromCents(transaction.amount),
                        phone: transaction.phone,
                        reference: transaction.reference,
                        receiptNumber,
                        timestamp: new Date().toISOString(),
                    },
                },
            });
        }

        return {
            success: true,
            status,
            transactionId: transaction._id,
        };
    },
});

/**
 * Get transaction status
 */
export const getTransactionStatus = query({
    args: {
        checkoutId: v.string(),
    },
    handler: async (ctx, args) => {
        const transaction = await ctx.db
            .query("transactions")
            .withIndex("by_checkout_id", (q) => q.eq("checkoutId", args.checkoutId))
            .first();

        if (!transaction) {
            return null;
        }

        return {
            checkoutId: transaction.checkoutId,
            status: transaction.status,
            amount: fromCents(transaction.amount),
            amountCents: transaction.amount,
            phone: transaction.phone,
            reference: transaction.reference,
            receiptNumber: transaction.receiptNumber,
            resultDesc: transaction.resultDesc,
            createdAt: transaction.createdAt,
            updatedAt: transaction.updatedAt,
        };
    },
});

/**
 * Query M-Pesa for transaction status (action)
 */
export const queryMpesaStatus = action({
    args: {
        userId: v.id("users"),
        checkoutRequestId: v.string(),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
    },
    handler: async (ctx, args) => {
        // Get M-Pesa credentials
        const credentials = await getMpesaCredentials(ctx, args.userId, args.environment);

        // Create M-Pesa client
        const mpesaClient = createMpesaClient(args.environment, credentials);

        // Query status
        const statusResponse = await mpesaClient.stkQuery({
            checkoutRequestID: args.checkoutRequestId,
        });

        return statusResponse;
    },
});

/**
 * List user transactions with pagination
 */
export const listTransactions = query({
    args: {
        userId: v.id("users"),
        limit: v.optional(v.number()),
        status: v.optional(v.union(v.literal("pending"), v.literal("success"), v.literal("failed"), v.literal("reversed"))),
    },
    handler: async (ctx, args) => {
        const limit = args.limit || 50;

        if (args.status) {
            const statusFilter = args.status as "pending" | "success" | "failed" | "reversed";
            const transactions = await ctx.db
                .query("transactions")
                .withIndex("by_user_status", (q) =>
                    q.eq("userId", args.userId).eq("status", statusFilter)
                )
                .order("desc")
                .take(limit);

            return transactions.map((tx) => ({
                ...tx,
                amountKES: fromCents(tx.amount),
                feeKES: tx.transactionFee ? fromCents(tx.transactionFee) : 0,
            }));
        }

        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .order("desc")
            .take(limit);

        return transactions.map((tx) => ({
            ...tx,
            amountKES: fromCents(tx.amount),
            feeKES: tx.transactionFee ? fromCents(tx.transactionFee) : 0,
        }));
    },
});

/**
 * Get transaction by ID (for API)
 */
export const getTransactionById = query({
    args: {
        transactionId: v.id("transactions"),
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const transaction = await ctx.db.get(args.transactionId);

        if (!transaction) {
            return null;
        }

        // Ensure transaction belongs to the user
        if (transaction.userId !== args.userId) {
            return null;
        }

        return transaction;
    },
});

// Export internal functions
export { checkIdempotency, cacheIdempotentResponse };
