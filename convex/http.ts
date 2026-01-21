import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { Webhook } from "svix";
import { authenticateRequest, updateLastUsedAt } from "./lib/apiAuth";
import {
    parseJsonBody,
    validatePhone,
    validateAmount,
    validateReference,
    validateDescription,
    validateOptionalString,
    validateCallbackUrl,
    validateIdempotencyKey,
    validateB2CCommandId,
    validateFrequency,
    validateDateYYYYMMDD,
} from "./lib/apiValidation";
import { errorToResponse, validationError, notFoundError, serverError } from "./lib/apiErrors";
import { toCents } from "./lib/currency";

const http = httpRouter();

// ============================================================================
// CLERK WEBHOOK (existing)
// ============================================================================

http.route({
    path: "/clerk",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        const payloadString = await request.text();
        const headerPayload = request.headers;

        try {
            const svix_id = headerPayload.get("svix-id");
            const svix_timestamp = headerPayload.get("svix-timestamp");
            const svix_signature = headerPayload.get("svix-signature");

            if (!svix_id || !svix_timestamp || !svix_signature) {
                return new Response("Error occured -- no svix headers", {
                    status: 400,
                });
            }

            const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
            if (!webhookSecret) {
                console.error("CLERK_WEBHOOK_SECRET is not set");
                return new Response("Server configuration error", { status: 500 });
            }

            const wh = new Webhook(webhookSecret);
            const evt = wh.verify(payloadString, {
                "svix-id": svix_id,
                "svix-timestamp": svix_timestamp,
                "svix-signature": svix_signature,
            }) as any;

            const { id, first_name, last_name, email_addresses, image_url } = evt.data;
            const email = email_addresses ? email_addresses[0]?.email_address : null;
            const name = `${first_name || ""} ${last_name || ""}`.trim();

            const eventType = evt.type;

            if (eventType === "user.created" || eventType === "user.updated") {
                if (email) {
                    await ctx.runMutation(internal.users.syncUser, {
                        clerkId: id,
                        email,
                        name: name || email,
                        avatarUrl: image_url,
                    });
                }
            }

            return new Response("Webhook received", { status: 200 });
        } catch (err) {
            console.error("Error verifying webhook:", err);
            return new Response("Error occured", {
                status: 400,
            });
        }
    }),
});

// ============================================================================
// API V1 - PAYMENTS
// ============================================================================

/**
 * POST /api/v1/stkpush
 * Initiate STK Push payment
 */
http.route({
    path: "/api/v1/stkpush",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            // Authenticate
            const auth = await authenticateRequest(ctx, request);

            // Parse and validate request body
            const body = await parseJsonBody(request);

            const phone = validatePhone(body.phone);
            const amount = validateAmount(body.amount);
            const reference = validateReference(body.reference);
            const description = validateOptionalString(body.description, "description", 100) || reference;
            const callbackUrl = validateCallbackUrl(body.callback_url);
            const idempotencyKey = validateIdempotencyKey(
                body.idempotency_key || `${auth.userId}_${Date.now()}_${Math.random()}`
            );

            // Initiate STK Push
            const result = await ctx.runAction((internal.payments as any).initiateSTKPush, {
                userId: auth.userId,
                phone,
                amountKES: amount,
                reference,
                callbackUrl,
                customDisplayName: description,
                metadata: body.metadata,
                idempotencyKey,
                environment: auth.environment,
            });

            // Update API key last used
            await ctx.runMutation((internal.apiKeys as any).updateApiKeyUsage, {
                apiKeyId: auth.apiKeyId,
            });

            // Return response
            return new Response(
                JSON.stringify({
                    id: result.transactionId,
                    status: "pending",
                    checkout_request_id: result.checkoutRequestId,
                    phone,
                    amount,
                    reference,
                    created_at: new Date().toISOString(),
                }),
                {
                    status: 201,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            console.error("STK Push error:", error);
            return errorToResponse(error as any);
        }
    }),
});

/**
 * GET /api/v1/transactions/:id
 * Get transaction status
 */
http.route({
    path: "/api/v1/transactions/:id",
    method: "GET",
    handler: httpAction(async (ctx, request) => {
        try {
            // Authenticate
            const auth = await authenticateRequest(ctx, request);

            // Extract transaction ID from URL
            const url = new URL(request.url);
            const transactionId = url.pathname.split("/").pop();

            if (!transactionId) {
                throw validationError("Transaction ID is required");
            }

            // Get transaction
            const transaction = await ctx.runQuery((internal.payments as any).getTransactionById, {
                transactionId: transactionId as any,
                userId: auth.userId,
            });

            if (!transaction) {
                throw notFoundError("Transaction");
            }

            // Format response
            return new Response(
                JSON.stringify({
                    id: transaction._id,
                    status: transaction.status,
                    phone: transaction.phone,
                    amount: transaction.amount / 100, // Convert from cents
                    fee: transaction.transactionFee ? transaction.transactionFee / 100 : 0,
                    reference: transaction.reference,
                    mpesa_receipt: transaction.receiptNumber,
                    created_at: new Date(transaction.createdAt).toISOString(),
                    completed_at: transaction.updatedAt
                        ? new Date(transaction.updatedAt).toISOString()
                        : null,
                }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

/**
 * GET /api/v1/transactions
 * List transactions with pagination
 */
http.route({
    path: "/api/v1/transactions",
    method: "GET",
    handler: httpAction(async (ctx, request) => {
        try {
            // Authenticate
            const auth = await authenticateRequest(ctx, request);

            // Parse query parameters
            const url = new URL(request.url);
            const status = url.searchParams.get("status") as any;
            const limit = Math.min(parseInt(url.searchParams.get("limit") || "20"), 100);

            // Get transactions
            const transactions = await ctx.runQuery((internal.payments as any).listTransactions, {
                userId: auth.userId,
                limit,
                status,
            });

            // Format response
            const formattedTransactions = transactions.map((t: any) => ({
                id: t._id,
                status: t.status,
                phone: t.phone,
                amount: t.amount / 100,
                reference: t.reference,
                mpesa_receipt: t.receiptNumber,
                created_at: new Date(t.createdAt).toISOString(),
            }));

            return new Response(
                JSON.stringify({
                    data: formattedTransactions,
                    has_more: formattedTransactions.length === limit,
                }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

// ============================================================================
// API V1 - DISBURSEMENTS
// ============================================================================

/**
 * POST /api/v1/b2c
 * Business to Customer transfer
 */
http.route({
    path: "/api/v1/b2c",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            const auth = await authenticateRequest(ctx, request);
            const body = await parseJsonBody(request);

            const phone = validatePhone(body.phone);
            const amount = validateAmount(body.amount);
            const commandId = validateB2CCommandId(body.command_id || "BusinessPayment");
            const remarks = validateDescription(body.remarks);
            const occasion = validateOptionalString(body.occasion, "occasion");

            const result = await ctx.runAction((internal.disbursements as any).initiateB2C, {
                userId: auth.userId,
                phoneNumber: phone,
                amountKES: amount,
                commandID: commandId as any,
                remarks,
                occasion,
                environment: auth.environment,
            });

            return new Response(
                JSON.stringify({
                    id: result.disbursementId,
                    status: "pending",
                    phone,
                    amount,
                    type: "b2c",
                    conversation_id: result.conversationId,
                    created_at: new Date().toISOString(),
                }),
                {
                    status: 201,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

/**
 * POST /api/v1/b2pochi
 * Business to Pochi la Biashara transfer
 */
http.route({
    path: "/api/v1/b2pochi",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            const auth = await authenticateRequest(ctx, request);
            const body = await parseJsonBody(request);

            const phone = validatePhone(body.phone);
            const amount = validateAmount(body.amount);
            const remarks = validateDescription(body.remarks);
            const occasion = validateOptionalString(body.occasion, "occasion");

            const result = await ctx.runAction((internal.disbursements as any).initiateB2Pochi, {
                userId: auth.userId,
                phoneNumber: phone,
                amountKES: amount,
                remarks,
                occasion,
                environment: auth.environment,
            });

            return new Response(
                JSON.stringify({
                    id: result.disbursementId,
                    status: "pending",
                    phone,
                    amount,
                    type: "b2pochi",
                    conversation_id: result.conversationId,
                    created_at: new Date().toISOString(),
                }),
                {
                    status: 201,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

/**
 * POST /api/v1/b2b
 * Business to Business transfer
 */
http.route({
    path: "/api/v1/b2b",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            const auth = await authenticateRequest(ctx, request);
            const body = await parseJsonBody(request);

            const fromShortcode = validateDescription(body.from_shortcode, 20);
            const toShortcode = validateDescription(body.to_shortcode, 20);
            const amount = validateAmount(body.amount);
            const paymentRef = validateReference(body.payment_ref);
            const partnerName = validateDescription(body.partner_name);

            const result = await ctx.runAction((internal.disbursements as any).initiateB2B, {
                userId: auth.userId,
                primaryShortCode: fromShortcode,
                receiverShortCode: toShortcode,
                amountKES: amount,
                paymentRef,
                partnerName,
                environment: auth.environment,
            });

            return new Response(
                JSON.stringify({
                    id: result.disbursementId,
                    status: "pending",
                    from_shortcode: fromShortcode,
                    to_shortcode: toShortcode,
                    amount,
                    type: "b2b",
                    created_at: new Date().toISOString(),
                }),
                {
                    status: 201,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

/**
 * GET /api/v1/disbursements
 * List disbursements
 */
http.route({
    path: "/api/v1/disbursements",
    method: "GET",
    handler: httpAction(async (ctx, request) => {
        try {
            const auth = await authenticateRequest(ctx, request);
            const url = new URL(request.url);
            const status = url.searchParams.get("status") as any;
            const limit = Math.min(parseInt(url.searchParams.get("limit") || "20"), 100);

            const disbursements = await ctx.runQuery((internal.disbursements as any).getDisbursements, {
                userId: auth.userId,
                status,
                limit,
            });

            const formatted = disbursements.map((d: any) => ({
                id: d._id,
                status: d.status,
                phone: d.phone,
                amount: d.amount / 100,
                type: d.type,
                created_at: new Date(d.createdAt).toISOString(),
            }));

            return new Response(
                JSON.stringify({
                    data: formatted,
                    has_more: formatted.length === limit,
                }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

// ============================================================================
// API V1 - STANDING ORDERS (RATIBA)
// ============================================================================

/**
 * POST /api/v1/ratiba/create
 * Create standing order
 */
http.route({
    path: "/api/v1/ratiba/create",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            const auth = await authenticateRequest(ctx, request);
            const body = await parseJsonBody(request);

            const name = validateDescription(body.name);
            const phone = validatePhone(body.phone);
            const amount = validateAmount(body.amount);
            const frequency = validateFrequency(body.frequency);
            const startDate = validateDateYYYYMMDD(body.start_date);
            const endDate = validateDateYYYYMMDD(body.end_date);
            const accountReference = validateReference(body.account_reference);
            const description = validateDescription(body.description);

            const result = await ctx.runAction((internal.ratiba as any).createStandingOrder, {
                userId: auth.userId,
                name,
                phoneNumber: phone,
                amountKES: amount,
                frequency: frequency as any,
                startDate,
                endDate,
                accountReference,
                transactionDesc: description,
                environment: auth.environment,
            });

            return new Response(
                JSON.stringify({
                    id: result.standingOrderId,
                    status: "active",
                    mpesa_ref: result.mpesaResponseRefId,
                    created_at: new Date().toISOString(),
                }),
                {
                    status: 201,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

/**
 * GET /api/v1/ratiba
 * List standing orders
 */
http.route({
    path: "/api/v1/ratiba",
    method: "GET",
    handler: httpAction(async (ctx, request) => {
        try {
            const auth = await authenticateRequest(ctx, request);
            const url = new URL(request.url);
            const status = url.searchParams.get("status") as any;

            const orders = await ctx.runQuery((internal.ratiba as any).getStandingOrders, {
                userId: auth.userId,
                status,
            });

            const formatted = orders.map((o: any) => ({
                id: o._id,
                name: o.name,
                phone: o.phoneNumber,
                amount: o.amount / 100,
                frequency: o.frequency,
                status: o.status,
                created_at: new Date(o.createdAt).toISOString(),
            }));

            return new Response(
                JSON.stringify({ data: formatted }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            return errorToResponse(error as any);
        }
    }),
});

// ============================================================================
// WEBHOOK CALLBACKS (M-Pesa)
// ============================================================================

/**
 * POST /callbacks/mpesa/stkpush
 * M-Pesa STK Push callback
 */
http.route({
    path: "/callbacks/mpesa/stkpush",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            const body = await parseJsonBody(request);

            await ctx.runMutation((internal.payments as any).processCallback, {
                Body: body,
            });

            return new Response(
                JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            console.error("STK Push callback error:", error);
            return new Response(
                JSON.stringify({ ResultCode: 1, ResultDesc: "Failed" }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }
    }),
});

/**
 * POST /callbacks/mpesa/b2c
 * M-Pesa B2C callback
 */
http.route({
    path: "/callbacks/mpesa/b2c",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            const body = await parseJsonBody(request);

            await ctx.runMutation((internal.disbursements as any).processB2CCallback, {
                Result: body.Result,
            });

            return new Response(
                JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            console.error("B2C callback error:", error);
            return new Response(
                JSON.stringify({ ResultCode: 1, ResultDesc: "Failed" }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }
    }),
});

/**
 * POST /callbacks/mpesa/ratiba
 * M-Pesa Ratiba callback
 */
http.route({
    path: "/callbacks/mpesa/ratiba",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        try {
            const body = await parseJsonBody(request);

            await ctx.runMutation((internal.ratiba as any).processRatibaCallback, {
                responseHeader: body.responseHeader,
                responseBody: body.responseBody,
            });

            return new Response(
                JSON.stringify({ ResultCode: 0, ResultDesc: "Accepted" }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            console.error("Ratiba callback error:", error);
            return new Response(
                JSON.stringify({ ResultCode: 1, ResultDesc: "Failed" }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }
    }),
});

export default http;

