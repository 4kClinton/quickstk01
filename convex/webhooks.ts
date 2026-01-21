import { v } from "convex/values";
import { mutation, query, action, internalMutation } from "./_generated/server";
import { Id } from "./_generated/dataModel";

/**
 * Trigger webhooks for an event (called internally)
 */
export const triggerWebhooks = internalMutation({
    args: {
        userId: v.id("users"),
        eventType: v.string(),
        payload: v.any(),
    },
    handler: async (ctx, args) => {
        // Get active webhooks for user that subscribe to this event
        const webhooks = await ctx.db
            .query("webhooks")
            .withIndex("by_active", (q: any) =>
                q.eq("userId", args.userId).eq("active", true)
            )
            .collect();

        const matchingWebhooks = webhooks.filter((w: any) =>
            w.events.includes(args.eventType)
        );

        if (matchingWebhooks.length === 0) {
            return { success: true, webhooksTriggered: 0 };
        }

        // Create webhook delivery records
        for (const webhook of matchingWebhooks) {
            await ctx.db.insert("webhookDeliveries", {
                webhookId: webhook._id,
                eventType: args.eventType,
                payload: args.payload,
                attempt: 1,
                status: "pending",
                createdAt: Date.now(),
            });
        }

        return {
            success: true,
            webhooksTriggered: matchingWebhooks.length,
        };
    },
});

// Generate webhook secret
function generateWebhookSecret(): string {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let secret = "whsec_";
    for (let i = 0; i < 24; i++) {
        secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return secret;
}

// Create a new webhook endpoint
export const createWebhook = mutation({
    args: {
        userId: v.id("users"),
        url: v.string(),
        events: v.array(v.string()),
        description: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        // Validate URL
        try {
            const url = new URL(args.url);
            if (url.protocol !== "https:") {
                throw new Error("Webhook URL must use HTTPS");
            }
        } catch {
            throw new Error("Invalid webhook URL");
        }

        // Validate events
        const validEvents = ["payment.success", "payment.failed", "payment.pending", "refund.completed"];
        for (const event of args.events) {
            if (!validEvents.includes(event)) {
                throw new Error(`Invalid event type: ${event}`);
            }
        }

        const secret = generateWebhookSecret();

        const webhookId = await ctx.db.insert("webhooks", {
            userId: args.userId,
            url: args.url,
            secret,
            events: args.events,
            active: true,
            description: args.description,
            createdAt: now,
            updatedAt: now,
        });

        return {
            webhookId,
            secret,
            message: "Webhook created successfully. Store the secret for signature verification.",
        };
    },
});

// Update webhook endpoint
export const updateWebhook = mutation({
    args: {
        webhookId: v.id("webhooks"),
        url: v.optional(v.string()),
        events: v.optional(v.array(v.string())),
        active: v.optional(v.boolean()),
        description: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const webhook = await ctx.db.get(args.webhookId);
        if (!webhook) {
            throw new Error("Webhook not found");
        }

        const updates: Record<string, unknown> = { updatedAt: Date.now() };

        if (args.url !== undefined) {
            // Validate URL
            try {
                const url = new URL(args.url);
                if (url.protocol !== "https:") {
                    throw new Error("Webhook URL must use HTTPS");
                }
            } catch {
                throw new Error("Invalid webhook URL");
            }
            updates.url = args.url;
        }

        if (args.events !== undefined) {
            const validEvents = ["payment.success", "payment.failed", "payment.pending", "refund.completed"];
            for (const event of args.events) {
                if (!validEvents.includes(event)) {
                    throw new Error(`Invalid event type: ${event}`);
                }
            }
            updates.events = args.events;
        }

        if (args.active !== undefined) {
            updates.active = args.active;
        }

        if (args.description !== undefined) {
            updates.description = args.description;
        }

        await ctx.db.patch(args.webhookId, updates);

        return { success: true };
    },
});

// Delete webhook endpoint
export const deleteWebhook = mutation({
    args: {
        webhookId: v.id("webhooks"),
    },
    handler: async (ctx, args) => {
        const webhook = await ctx.db.get(args.webhookId);
        if (!webhook) {
            throw new Error("Webhook not found");
        }

        // Delete all deliveries associated with this webhook
        const deliveries = await ctx.db
            .query("webhookDeliveries")
            .withIndex("by_webhook", (q) => q.eq("webhookId", args.webhookId))
            .collect();

        for (const delivery of deliveries) {
            await ctx.db.delete(delivery._id);
        }

        // Delete the webhook
        await ctx.db.delete(args.webhookId);

        return { success: true };
    },
});

// List user's webhooks
export const listWebhooks = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const webhooks = await ctx.db
            .query("webhooks")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        // Get last delivery for each webhook
        const webhooksWithDelivery = await Promise.all(
            webhooks.map(async (webhook) => {
                const lastDelivery = await ctx.db
                    .query("webhookDeliveries")
                    .withIndex("by_webhook", (q) => q.eq("webhookId", webhook._id))
                    .order("desc")
                    .first();

                return {
                    ...webhook,
                    lastDelivery: lastDelivery
                        ? {
                            timestamp: lastDelivery.createdAt,
                            status: lastDelivery.status,
                            responseStatus: lastDelivery.responseStatus,
                        }
                        : null,
                };
            })
        );

        return webhooksWithDelivery;
    },
});

// Get webhook delivery logs
export const getDeliveryLogs = query({
    args: {
        webhookId: v.optional(v.id("webhooks")),
        userId: v.optional(v.id("users")),
        status: v.optional(v.union(v.literal("pending"), v.literal("delivered"), v.literal("failed"))),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const limit = args.limit ?? 100;

        if (args.webhookId) {
            let query = ctx.db
                .query("webhookDeliveries")
                .withIndex("by_webhook", (q) => q.eq("webhookId", args.webhookId!))
                .order("desc");

            const deliveries = await query.take(limit);

            return args.status
                ? deliveries.filter((d) => d.status === args.status)
                : deliveries;
        }

        if (args.userId) {
            // Get all webhooks for user first
            const webhooks = await ctx.db
                .query("webhooks")
                .withIndex("by_user", (q) => q.eq("userId", args.userId!))
                .collect();

            const webhookIds = webhooks.map((w) => w._id);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const allDeliveries: any[] = [];

            for (const webhookId of webhookIds) {
                const deliveries = await ctx.db
                    .query("webhookDeliveries")
                    .withIndex("by_webhook", (q) => q.eq("webhookId", webhookId))
                    .order("desc")
                    .take(limit);

                allDeliveries.push(...deliveries);
            }

            // Sort by createdAt and limit
            allDeliveries.sort((a, b) => b.createdAt - a.createdAt);
            const limited = allDeliveries.slice(0, limit);

            return args.status
                ? limited.filter((d: { status: string }) => d.status === args.status)
                : limited;
        }

        return [];
    },
});

// Redeliver a webhook
export const redeliverWebhook = mutation({
    args: {
        deliveryId: v.id("webhookDeliveries"),
    },
    handler: async (ctx, args) => {
        const delivery = await ctx.db.get(args.deliveryId);
        if (!delivery) {
            throw new Error("Delivery not found");
        }

        // Create a new delivery attempt
        const newDeliveryId = await ctx.db.insert("webhookDeliveries", {
            webhookId: delivery.webhookId,
            transactionId: delivery.transactionId,
            eventType: delivery.eventType,
            payload: delivery.payload,
            attempt: delivery.attempt + 1,
            status: "pending",
            createdAt: Date.now(),
        });

        return {
            deliveryId: newDeliveryId,
            message: "Webhook redelivery scheduled",
        };
    },
});

// Test webhook (send sample payload)
export const testWebhook = mutation({
    args: {
        webhookId: v.id("webhooks"),
    },
    handler: async (ctx, args) => {
        const webhook = await ctx.db.get(args.webhookId);
        if (!webhook) {
            throw new Error("Webhook not found");
        }

        // Create a test delivery
        const deliveryId = await ctx.db.insert("webhookDeliveries", {
            webhookId: args.webhookId,
            eventType: "test.webhook",
            payload: {
                event: "test.webhook",
                data: {
                    message: "This is a test webhook from QuickSTK",
                    timestamp: new Date().toISOString(),
                },
            },
            attempt: 1,
            status: "pending",
            createdAt: Date.now(),
        });

        return {
            deliveryId,
            message: "Test webhook scheduled",
        };
    },
});
