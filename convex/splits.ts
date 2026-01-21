import { v } from "convex/values";
import { mutation, query, action, internalAction, internalQuery } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { fromCents, calculateQuickSTKFee } from "./lib/currency";

/**
 * Execute split disbursements automatically on transaction success
 * This is called reactively when a transaction status changes to "success"
 * 
 * ⚠️ CURRENTLY DEACTIVATED - DO NOT UNCOMMENT WITHOUT USER EXPLICIT APPROVAL
 */
export const executeSplitDisbursements = internalAction({
    args: {
        transactionId: v.id("transactions"),
    },
    handler: async (ctx, args): Promise<{
        success: boolean;
        reason?: string;
        disbursements?: Array<any>;
        note?: string;
        quickstkFee?: number;
        splitRule?: string;
    }> => {
        // Get transaction
        const transaction = await ctx.runQuery(internal.splits.getTransactionForSplit, {
            transactionId: args.transactionId,
        });

        if (!transaction) {
            throw new Error("Transaction not found");
        }

        if (transaction.status !== "success") {
            console.log("Transaction not successful, skipping disbursements");
            return { success: false, reason: "transaction_not_successful" };
        }

        // Get active split rules for user
        const splitRules = await ctx.runQuery(internal.splits.getActiveSplitRules, {
            userId: transaction.userId,
        });

        if (splitRules.length === 0) {
            console.log("No active split rules for user");
            return { success: true, disbursements: [], note: "no_split_rules" };
        }

        // Use first active rule (could be enhanced to select specific rule)
        const rule = splitRules[0];

        // Calculate QuickSTK 1% fee (already stored in transaction)
        const quickstkFee = transaction.transactionFee || calculateQuickSTKFee(transaction.amount);

        // Calculate amounts for each recipient
        const disbursements = [];
        for (const recipient of rule.recipients) {
            const splitAmount = Math.floor((transaction.amount * recipient.percentage) / 100);

            if (splitAmount === 0) {
                continue; // Skip if amount rounds to 0
            }

            try {
                // Determine if recipient has Pochi wallet (simplified - in production, you'd check this properly)
                const usePochi = recipient.label?.toLowerCase().includes("pochi") || false;

                // Initiate disbursement
                const result = await ctx.runAction(
                    usePochi ? api.disbursements.initiateB2Pochi : api.disbursements.initiateB2C,
                    {
                        userId: transaction.userId,
                        phoneNumber: recipient.phone,
                        amountKES: fromCents(splitAmount),
                        remarks: `Split payment from transaction ${transaction.reference}`,
                        occasion: recipient.label,
                        transactionId: transaction._id,
                        environment: transaction.environment,
                    }
                );

                disbursements.push({
                    recipient: recipient.label,
                    phone: recipient.phone,
                    amount: splitAmount,
                    amountKES: fromCents(splitAmount),
                    disbursementId: result.disbursementId,
                    type: usePochi ? "b2pochi" : "b2c",
                });
            } catch (error) {
                console.error(`Failed to disburse to ${recipient.label}:`, error);
                // Continue with other disbursements even if one fails
                disbursements.push({
                    recipient: recipient.label,
                    phone: recipient.phone,
                    amount: splitAmount,
                    error: error instanceof Error ? error.message : "Unknown error",
                });
            }
        }

        return {
            success: true,
            quickstkFee: fromCents(quickstkFee),
            disbursements,
            splitRule: rule.name,
        };
    },
});

/**
 * Internal query to get transaction for split
 */
export const getTransactionForSplit = internalQuery({
    args: {
        transactionId: v.id("transactions"),
    },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.transactionId);
    },
});

/**
 * Internal query to get active split rules
 */
export const getActiveSplitRules = internalQuery({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("splitRules")
            .withIndex("by_active", (q) => q.eq("userId", args.userId).eq("active", true))
            .collect();
    },
});

// Create a new split rule
export const createSplitRule = mutation({
    args: {
        userId: v.id("users"),
        name: v.string(),
        description: v.optional(v.string()),
        recipients: v.array(
            v.object({
                phone: v.string(),
                percentage: v.number(),
                label: v.string(),
            })
        ),
    },
    handler: async (ctx, args) => {
        const now = Date.now();

        // Validate recipients
        if (args.recipients.length === 0) {
            throw new Error("At least one recipient is required");
        }

        const totalPercentage = args.recipients.reduce((sum, r) => sum + r.percentage, 0);

        // Total splits should not exceed 99% (1% is QuickSTK fee)
        if (totalPercentage > 99) {
            throw new Error("Total split percentage cannot exceed 99%");
        }

        // Validate phone numbers
        for (const recipient of args.recipients) {
            if (!/^254[17]\d{8}$/.test(recipient.phone)) {
                throw new Error(`Invalid phone number: ${recipient.phone}`);
            }
            if (recipient.percentage <= 0 || recipient.percentage > 100) {
                throw new Error(`Invalid percentage for ${recipient.label}`);
            }
        }

        const splitRuleId = await ctx.db.insert("splitRules", {
            userId: args.userId,
            name: args.name,
            description: args.description,
            active: true,
            recipients: args.recipients,
            createdAt: now,
            updatedAt: now,
        });

        return {
            splitRuleId,
            message: "Split rule created successfully",
        };
    },
});

// Update a split rule
export const updateSplitRule = mutation({
    args: {
        splitRuleId: v.id("splitRules"),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
        active: v.optional(v.boolean()),
        recipients: v.optional(
            v.array(
                v.object({
                    phone: v.string(),
                    percentage: v.number(),
                    label: v.string(),
                })
            )
        ),
    },
    handler: async (ctx, args) => {
        const splitRule = await ctx.db.get(args.splitRuleId);
        if (!splitRule) {
            throw new Error("Split rule not found");
        }

        const updates: Record<string, unknown> = { updatedAt: Date.now() };

        if (args.name !== undefined) {
            updates.name = args.name;
        }

        if (args.description !== undefined) {
            updates.description = args.description;
        }

        if (args.active !== undefined) {
            updates.active = args.active;
        }

        if (args.recipients !== undefined) {
            // Validate recipients
            if (args.recipients.length === 0) {
                throw new Error("At least one recipient is required");
            }

            const totalPercentage = args.recipients.reduce((sum, r) => sum + r.percentage, 0);
            if (totalPercentage > 99) {
                throw new Error("Total split percentage cannot exceed 99%");
            }

            for (const recipient of args.recipients) {
                if (!/^254[17]\d{8}$/.test(recipient.phone)) {
                    throw new Error(`Invalid phone number: ${recipient.phone}`);
                }
            }

            updates.recipients = args.recipients;
        }

        await ctx.db.patch(args.splitRuleId, updates);

        return { success: true };
    },
});

// Delete a split rule
export const deleteSplitRule = mutation({
    args: {
        splitRuleId: v.id("splitRules"),
    },
    handler: async (ctx, args) => {
        const splitRule = await ctx.db.get(args.splitRuleId);
        if (!splitRule) {
            throw new Error("Split rule not found");
        }

        await ctx.db.delete(args.splitRuleId);

        return { success: true };
    },
});

// List user's split rules
export const getSplitRules = query({
    args: {
        userId: v.id("users"),
    },
    handler: async (ctx, args) => {
        const splitRules = await ctx.db
            .query("splitRules")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        return splitRules;
    },
});

// Get a single split rule
export const getSplitRule = query({
    args: {
        splitRuleId: v.id("splitRules"),
    },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.splitRuleId);
    },
});

// Duplicate a split rule
export const duplicateSplitRule = mutation({
    args: {
        splitRuleId: v.id("splitRules"),
    },
    handler: async (ctx, args) => {
        const splitRule = await ctx.db.get(args.splitRuleId);
        if (!splitRule) {
            throw new Error("Split rule not found");
        }

        const now = Date.now();

        const newSplitRuleId = await ctx.db.insert("splitRules", {
            userId: splitRule.userId,
            name: `${splitRule.name} (Copy)`,
            description: splitRule.description,
            active: false, // Start as inactive
            recipients: splitRule.recipients,
            createdAt: now,
            updatedAt: now,
        });

        return {
            splitRuleId: newSplitRuleId,
            message: "Split rule duplicated successfully",
        };
    },
});

// Get split analytics
export const getSplitAnalytics = query({
    args: {
        userId: v.id("users"),
        days: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const days = args.days ?? 30;
        const startTime = Date.now() - days * 24 * 60 * 60 * 1000;

        // Get split rules
        const splitRules = await ctx.db
            .query("splitRules")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        // Get successful transactions
        const transactions = await ctx.db
            .query("transactions")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        const recentTransactions = transactions.filter(
            (t) => t.status === "success" && t.createdAt >= startTime
        );

        // Calculate total distributed based on active rules
        const activeRules = splitRules.filter((r) => r.active);
        let totalDistributed = 0;
        const recipientTotals: Record<string, number> = {};

        for (const transaction of recentTransactions) {
            for (const rule of activeRules) {
                for (const recipient of rule.recipients) {
                    const amount = (transaction.amount * recipient.percentage) / 100;
                    totalDistributed += amount;

                    const key = `${recipient.phone}-${recipient.label}`;
                    recipientTotals[key] = (recipientTotals[key] || 0) + amount;
                }
            }
        }

        // Get unique recipients count
        const allRecipients = new Set<string>();
        for (const rule of splitRules) {
            for (const recipient of rule.recipients) {
                allRecipients.add(recipient.phone);
            }
        }

        // Calculate average split percentage
        let totalPercentage = 0;
        let recipientCount = 0;
        for (const rule of splitRules) {
            for (const recipient of rule.recipients) {
                totalPercentage += recipient.percentage;
                recipientCount++;
            }
        }
        const averageSplitPercentage = recipientCount > 0 ? totalPercentage / recipientCount : 0;

        return {
            totalDistributed,
            numberOfRecipients: allRecipients.size,
            averageSplitPercentage: Math.round(averageSplitPercentage * 10) / 10,
            recipientBreakdown: Object.entries(recipientTotals).map(([key, amount]) => {
                const [phone, label] = key.split("-");
                return { phone, label, amount };
            }),
        };
    },
});
