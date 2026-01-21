import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // Users table
    users: defineTable({
        email: v.string(),
        name: v.string(),
        phone: v.optional(v.string()),
        avatarUrl: v.optional(v.string()),
        businessName: v.optional(v.string()),
        businessType: v.optional(v.string()),
        role: v.union(v.literal("user"), v.literal("admin")),
        kycStatus: v.union(
            v.literal("pending"),
            v.literal("submitted"),
            v.literal("approved"),
            v.literal("rejected")
        ),
        onboardingCompleted: v.boolean(),
        timezone: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_email", ["email"])
        .index("by_role", ["role"]),

    // Transactions table
    transactions: defineTable({
        userId: v.id("users"),
        checkoutId: v.string(),
        phone: v.string(),
        amount: v.number(), // Stored in cents (10000 = KES 100.00)
        reference: v.string(),
        status: v.union(
            v.literal("pending"),
            v.literal("success"),
            v.literal("failed"),
            v.literal("reversed")
        ),
        receiptNumber: v.optional(v.string()),
        merchantRequestId: v.optional(v.string()),
        checkoutRequestId: v.optional(v.string()),
        resultCode: v.optional(v.number()),
        resultDesc: v.optional(v.string()),
        callbackUrl: v.optional(v.string()),
        metadata: v.optional(v.any()),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
        // Enhanced M-Pesa fields
        idempotencyKey: v.optional(v.string()),
        customDisplayName: v.optional(v.string()),
        transactionFee: v.optional(v.number()), // QuickSTK 1% fee in cents
        mpesaConversationId: v.optional(v.string()),
        mpesaOriginatorConversationId: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_checkout_id", ["checkoutId"])
        .index("by_status", ["status"])
        .index("by_user_status", ["userId", "status"])
        .index("by_created_at", ["createdAt"])
        .index("by_idempotency_key", ["idempotencyKey"]),

    // Idempotency Cache table (24-hour cache for request deduplication)
    idempotencyCache: defineTable({
        idempotencyKey: v.string(),
        userId: v.id("users"),
        responsePayload: v.any(),
        createdAt: v.number(),
        expiresAt: v.number(), // Automatically clear after 24 hours
    })
        .index("by_key", ["idempotencyKey"])
        .index("by_expiry", ["expiresAt"])
        .index("by_user", ["userId"]),

    // Disbursements table (B2C, B2Pochi, B2B transactions)
    disbursements: defineTable({
        transactionId: v.optional(v.id("transactions")), // Optional for manual disbursements
        userId: v.id("users"),
        type: v.union(
            v.literal("b2c"),
            v.literal("b2pochi"),
            v.literal("b2b")
        ),
        phone: v.string(),
        amount: v.number(), // In cents
        commandId: v.string(), // "BusinessPayment", "BusinessPayToPochi", etc.
        status: v.union(
            v.literal("pending"),
            v.literal("completed"),
            v.literal("failed")
        ),
        remarks: v.string(),
        occasion: v.optional(v.string()),
        mpesaConversationId: v.optional(v.string()),
        mpesaOriginatorConversationId: v.string(), // Required unique ID
        mpesaTransactionId: v.optional(v.string()),
        resultCode: v.optional(v.number()),
        resultDesc: v.optional(v.string()),
        // B2B specific fields
        primaryShortCode: v.optional(v.string()),
        receiverShortCode: v.optional(v.string()),
        environment: v.union(v.literal("sandbox"), v.literal("live")),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_transaction", ["transactionId"])
        .index("by_user", ["userId"])
        .index("by_status", ["status"])
        .index("by_user_status", ["userId", "status"])
        .index("by_originator_conversation_id", ["mpesaOriginatorConversationId"]),

    // Standing Orders table (M-Pesa Ratiba)
    standingOrders: defineTable({
        userId: v.id("users"),
        name: v.string(),
        phoneNumber: v.string(),
        amount: v.number(), // In cents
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
        startDate: v.string(), // YYYYMMDD format
        endDate: v.string(), // YYYYMMDD format
        accountReference: v.string(),
        transactionDesc: v.string(),
        status: v.union(
            v.literal("active"),
            v.literal("paused"),
            v.literal("cancelled"),
            v.literal("completed")
        ),
        mpesaResponseRefId: v.optional(v.string()),
        mpesaTransactionId: v.optional(v.string()),
        lastExecutedAt: v.optional(v.number()),
        nextExecutionDate: v.optional(v.string()), // YYYYMMDD
        environment: v.union(v.literal("sandbox"), v.literal("live")),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_status", ["status"])
        .index("by_user_status", ["userId", "status"])
        .index("by_next_execution", ["nextExecutionDate"]),

    // API Keys table
    apiKeys: defineTable({
        userId: v.id("users"),
        publicKey: v.string(),
        secretKeyHash: v.string(), // Hashed for security
        secretKeyPrefix: v.string(), // First 8 chars for display
        environment: v.union(v.literal("sandbox"), v.literal("live")),
        active: v.boolean(),
        createdAt: v.number(),
        lastUsedAt: v.optional(v.number()),
        rotatedAt: v.optional(v.number()),
    })
        .index("by_user", ["userId"])
        .index("by_public_key", ["publicKey"])
        .index("by_user_environment", ["userId", "environment"]),

    // Webhooks table
    webhooks: defineTable({
        userId: v.id("users"),
        url: v.string(),
        secret: v.string(),
        events: v.array(v.string()),
        active: v.boolean(),
        description: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_active", ["userId", "active"]),

    // Webhook Deliveries table
    webhookDeliveries: defineTable({
        webhookId: v.id("webhooks"),
        transactionId: v.optional(v.id("transactions")),
        eventType: v.string(),
        payload: v.any(),
        responseStatus: v.optional(v.number()),
        responseBody: v.optional(v.string()),
        responseTime: v.optional(v.number()), // milliseconds
        attempt: v.number(),
        status: v.union(
            v.literal("pending"),
            v.literal("delivered"),
            v.literal("failed")
        ),
        error: v.optional(v.string()),
        createdAt: v.number(),
    })
        .index("by_webhook", ["webhookId"])
        .index("by_status", ["status"])
        .index("by_webhook_status", ["webhookId", "status"]),

    // Split Rules table
    splitRules: defineTable({
        userId: v.id("users"),
        name: v.string(),
        description: v.optional(v.string()),
        active: v.boolean(),
        recipients: v.array(
            v.object({
                phone: v.string(),
                percentage: v.number(),
                label: v.string(),
            })
        ),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_active", ["userId", "active"]),

    // Teams table
    teams: defineTable({
        ownerId: v.id("users"),
        name: v.string(),
        createdAt: v.number(),
    }).index("by_owner", ["ownerId"]),

    // Team Members table
    teamMembers: defineTable({
        teamId: v.id("teams"),
        userId: v.id("users"),
        role: v.union(v.literal("owner"), v.literal("admin"), v.literal("developer")),
        invitedBy: v.id("users"),
        status: v.union(v.literal("pending"), v.literal("active"), v.literal("removed")),
        createdAt: v.number(),
    })
        .index("by_team", ["teamId"])
        .index("by_user", ["userId"])
        .index("by_team_status", ["teamId", "status"]),

    // Notifications table
    notifications: defineTable({
        userId: v.id("users"),
        type: v.string(),
        title: v.string(),
        message: v.string(),
        read: v.boolean(),
        data: v.optional(v.any()),
        createdAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_user_read", ["userId", "read"]),

    // Daraja Credentials table (for user's M-Pesa integration)
    darajaCredentials: defineTable({
        userId: v.id("users"),
        consumerKey: v.string(), // Encrypted
        consumerSecret: v.string(), // Encrypted
        shortcode: v.string(),
        passkey: v.string(), // Encrypted
        environment: v.union(v.literal("sandbox"), v.literal("live")),
        verified: v.boolean(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_user_environment", ["userId", "environment"]),
    // Payout Methods table
    payouts: defineTable({
        userId: v.id("users"),
        type: v.union(
            v.literal("phone"),
            v.literal("till"),
            v.literal("paybill"),
            v.literal("pochi")
        ),
        label: v.string(), // e.g., "Main M-Pesa"

        // Dynamic fields based on type
        phoneNumber: v.optional(v.string()),
        tillNumber: v.optional(v.string()),
        storeName: v.optional(v.string()),
        paybillNumber: v.optional(v.string()),
        accountNumber: v.optional(v.string()),

        isDefault: v.boolean(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_user_default", ["userId", "isDefault"]),

    // KYC Documents table
    kycDocuments: defineTable({
        userId: v.id("users"),
        storageId: v.id("_storage"),
        fileType: v.union(
            v.literal("passport_photo"),
            v.literal("id_front"),
            v.literal("id_back"),
            v.literal("kra_pin"),
            v.literal("business_permit")
        ),
        status: v.union(
            v.literal("pending"),
            v.literal("approved"),
            v.literal("rejected")
        ),
        rejectionReason: v.optional(v.string()),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_user", ["userId"])
        .index("by_user_status", ["userId", "status"]),
});
