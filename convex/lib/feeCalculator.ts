import { toCents, fromCents } from "./currency";

/**
 * QuickSTK Fee Calculator
 * Calculates fees for QuickSTK platform (1% fee)
 */

export const QUICKSTK_FEE_PERCENTAGE = parseFloat(process.env.QUICKSTK_FEE_PERCENTAGE || "1");

/**
 * M-Pesa Transaction Costs (Approximations based on typical M-Pesa charges)
 * These are rough estimates and should be updated based on actual M-Pesa pricing
 */
export function estimateMpesaTransactionCost(amountCents: number): number {
    const amountKES = fromCents(amountCents);

    // M-Pesa B2C transaction costs (approximate)
    // These are estimated and should be verified with actual M-Pesa pricing
    if (amountKES <= 49) return toCents(11);
    if (amountKES <= 100) return toCents(11);
    if (amountKES <= 500) return toCents(13);
    if (amountKES <= 1000) return toCents(15);
    if (amountKES <= 1500) return toCents(26);
    if (amountKES <= 2500) return toCents(30);
    if (amountKES <= 3500) return toCents(38);
    if (amountKES <= 5000) return toCents(55);
    if (amountKES <= 7500) return toCents(60);
    if (amountKES <= 10000) return toCents(78);
    if (amountKES <= 15000) return toCents(80);
    if (amountKES <= 20000) return toCents(82);
    if (amountKES <= 35000) return toCents(84);
    if (amountKES <= 50000) return toCents(87);
    if (amountKES <= 70000) return toCents(100);

    return toCents(105); // For amounts above 70000
}

/**
 * Calculate the total amount to charge the customer
 * This includes: merchant's requested amount + M-Pesa cost + QuickSTK fee
 * 
 * @param merchantAmountCents - The amount the merchant wants to receive (in cents)
 * @returns Object with breakdown of costs
 */
export function calculateTotalCustomerCharge(merchantAmountCents: number): {
    merchantAmount: number;
    mpesaCost: number;
    quickstkFee: number;
    totalCharge: number;
} {
    // Calculate M-Pesa transaction cost
    const mpesaCost = estimateMpesaTransactionCost(merchantAmountCents);

    // Calculate QuickSTK fee (1% of merchant amount)
    const quickstkFee = Math.floor((merchantAmountCents * QUICKSTK_FEE_PERCENTAGE) / 100);

    // Total charge to customer
    const totalCharge = merchantAmountCents + mpesaCost + quickstkFee;

    return {
        merchantAmount: merchantAmountCents,
        mpesaCost,
        quickstkFee,
        totalCharge,
    };
}

/**
 * Check if amount meets minimum payout threshold
 */
export const MINIMUM_PAYOUT_THRESHOLD_KES = 150;
export const MINIMUM_PAYOUT_THRESHOLD_CENTS = toCents(MINIMUM_PAYOUT_THRESHOLD_KES);

export function meetsPayoutThreshold(amountCents: number): boolean {
    return amountCents >= MINIMUM_PAYOUT_THRESHOLD_CENTS;
}

/**
 * Get QuickSTK payout configuration from environment
 */
export function getQuickSTKPayoutConfig(): {
    phone: string;
    type: "phone" | "till" | "paybill" | "pochi";
    feePercentage: number;
} {
    return {
        phone: process.env.QUICKSTK_MPESA_PHONE || "",
        type: (process.env.QUICKSTK_MPESA_TYPE as any) || "pochi",
        feePercentage: QUICKSTK_FEE_PERCENTAGE,
    };
}
