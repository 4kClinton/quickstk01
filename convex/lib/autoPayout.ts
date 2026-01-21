/**
 * Auto-Payout System for QuickSTK
 * Handles immediate payouts to QuickSTK and merchants after successful transactions
 */

import { api } from "../_generated/api";
import { Id } from "../_generated/dataModel";
import { fromCents } from "./currency";
import { getQuickSTKPayoutConfig, meetsPayoutThreshold } from "./feeCalculator";

/**
 * Process automatic payouts after a successful transaction
 * 
 * This function:
 * 1. Sends QuickSTK fee (1%) to QuickSTK's Pochi account
 * 2. Sends merchant amount to merchant's default payout method (if >= KES 150)
 */
export async function processAutoPayouts(
    ctx: any,
    params: {
        transactionId: Id<"transactions">;
        merchantAmount: number; // in cents
        quickstkFee: number; // in cents
        userId: Id<"users">;
        environment: "sandbox" | "live";
        transactionReference: string;
    }
): Promise<{
    success: boolean;
    quickstkDisbursement?: Id<"disbursements">;
    merchantDisbursement?: Id<"disbursements">;
    skippedReason?: string;
}> {
    const { transactionId, merchantAmount, quickstkFee, userId, environment, transactionReference } = params;

    const results: any = {
        success: true,
    };

    // 1. Send QuickSTK fee to QuickSTK Pochi account
    const quickstkConfig = getQuickSTKPayoutConfig();

    if (!quickstkConfig.phone) {
        console.error("QuickSTK payout phone not configured");
        return {
            success: false,
            skippedReason: "quickstk_config_missing",
        };
    }

    try {
        // Send to QuickSTK Pochi
        const quickstkResult = await ctx.runAction(api.disbursements.initiateB2Pochi, {
            userId, // Note: This might need to be a system user ID in production
            phoneNumber: quickstkConfig.phone,
            amountKES: fromCents(quickstkFee),
            remarks: `QuickSTK fee for ${transactionReference}`,
            occasion: "QuickSTK Fee",
            transactionId,
            environment,
        });

        results.quickstkDisbursement = quickstkResult.disbursementId;
    } catch (error) {
        console.error("Failed to send QuickSTK fee:", error);
        results.success = false;
        results.skippedReason = "quickstk_payment_failed";
        return results;
    }

    // 2. Send merchant amount to merchant's default payout method
    // Only if amount meets minimum threshold (KES 150)
    if (!meetsPayoutThreshold(merchantAmount)) {
        console.log(`Merchant amount ${fromCents(merchantAmount)} KES below threshold`);
        results.skippedReason = "below_minimum_threshold";
        return results;
    }

    try {
        // Get merchant's default payout method
        const defaultPayout = await ctx.runQuery(api.payouts.getDefaultPayout, {
            userId,
        });

        if (!defaultPayout) {
            console.error("No default payout method found for user");
            results.skippedReason = "no_payout_method";
            return results;
        }

        // Determine disbursement type based on payout method
        let disbursementResult;

        switch (defaultPayout.type) {
            case "phone":
                disbursementResult = await ctx.runAction(api.disbursements.initiateB2C, {
                    userId,
                    phoneNumber: defaultPayout.phoneNumber!,
                    amountKES: fromCents(merchantAmount),
                    commandID: "BusinessPayment",
                    remarks: `Payout for ${transactionReference}`,
                    occasion: "Merchant Payout",
                    transactionId,
                    environment,
                });
                break;

            case "pochi":
                disbursementResult = await ctx.runAction(api.disbursements.initiateB2Pochi, {
                    userId,
                    phoneNumber: defaultPayout.phoneNumber!,
                    amountKES: fromCents(merchantAmount),
                    remarks: `Payout for ${transactionReference}`,
                    occasion: "Merchant Payout",
                    transactionId,
                    environment,
                });
                break;

            case "till":
                // B2B for Till
                disbursementResult = await ctx.runAction(api.disbursements.initiateB2B, {
                    userId,
                    primaryShortCode: process.env.MPESA_SHORTCODE_PRODUCTION || "", // User's shortcode
                    receiverShortCode: defaultPayout.tillNumber!,
                    amountKES: fromCents(merchantAmount),
                    paymentRef: transactionReference,
                    partnerName: defaultPayout.storeName || "Merchant",
                    environment,
                });
                break;

            case "paybill":
                // B2B for Paybill
                disbursementResult = await ctx.runAction(api.disbursements.initiateB2B, {
                    userId,
                    primaryShortCode: process.env.MPESA_SHORTCODE_PRODUCTION || "", // User's shortcode
                    receiverShortCode: defaultPayout.paybillNumber!,
                    amountKES: fromCents(merchantAmount),
                    paymentRef: defaultPayout.accountNumber || transactionReference,
                    partnerName: "Merchant",
                    environment,
                });
                break;

            default:
                console.error("Unknown payout type:", defaultPayout.type);
                results.skippedReason = "unknown_payout_type";
                return { ...results, success: false };
        }

        results.merchantDisbursement = disbursementResult.disbursementId;
    } catch (error) {
        console.error("Failed to send merchant payout:", error);
        results.success = false;
        results.skippedReason = "merchant_payment_failed";
    }

    return results;
}
