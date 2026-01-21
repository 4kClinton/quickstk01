# QuickSTK Backend & Business Logic Specification

This document defines the high-performance middleware architecture for QuickSTK. It incorporates industry standards for idempotency, strict data validation, and automated revenue distribution to serve as a robust payment engine for the QuickSTK ecosystem (Swyft, Zydii, Munchez, etc.).

---

## 1. Core Architectural Principles

### A. High-Precision Currency Handling

To eliminate floating-point rounding errors common in financial systems, QuickSTK adopts **cent-based (unit-based) currency handling**.

- **Rule:** All amount values in the database and API requests are integers representing the smallest currency unit (e.g., `10000` = KES 100.00).
- **Validation:** Requests must be whole KES values (divisible by 100) to satisfy M-Pesa requirements.

### B. Header-Based Idempotency

QuickSTK implements industry-standard `Idempotency-Key` headers for all POST operations.

- **Mechanism:** Clients must provide a unique UUID in the `Idempotency-Key` header.
- **Behavior:** If a request with an existing key is received within 24 hours, the backend returns the cached response instead of re-initiating the transaction.

### C. Strict Data Integrity

To prevent Safaricom Daraja rejections, QuickSTK enforces strict regex validation at the entry point (Convex Mutations).

- **MSISDN:** Must match `^(?:\+254|254|0)(?:7|1)\d{8}$`.
- **Merchant References:** Limited to 1–64 characters: `^[A-Za-z0-9._-]{1,64}$`.

---

## 2. Technical Layer & Logic Flow

### A. M-Pesa Express (STK Push) with Custom Branding

QuickSTK utilizes the `customDisplayName` property to allow sub-brands to appear on the user's handset.

**Internal Request Structure:**

```json
{
  "phoneNumber": "254712345678",
  "amount": 150000, // KES 1,500.00
  "merchantTransactionId": "order_swyft_789",
  "customDisplayName": "Swyft Ride", // High-value branding win
  "metadata": { "riderId": "RD_001" }
}
```

### B. B2B & Payout Logic

QuickSTK supports Merchant-to-Merchant (B2B) transfers and Business-to-Customer (B2C) disbursements.

- **B2B Transfers:** Allows merchants to pay vendors directly (e.g., Munchez paying a restaurant supplier).
- **Pochi Disbursements:** Specialized B2C logic for sending funds to "Pochi la Biashara" wallets.

---

## 3. The "Split" Engine & Profitability

Unlike generic gateways that require custom code for revenue distribution, QuickSTK's **Split Engine** is natively integrated into the schema.

### A. Reactive Revenue Distribution

The moment a transaction status moves to `success`, Convex's reactive engine triggers the following:

1. **Fee Extraction:** A 1% transaction fee is recorded in the `transactions` object.
2. **Rule Execution:** The system fetches `splitRules` associated with the `userId`.
3. **Instant Disbursement:** QuickSTK automatically initiates B2C or B2B requests to distribute funds to recipients (e.g., the Driver in Swyft or the Teacher in Zydii).

---

## 4. Transaction State Machine (Standardized)

QuickSTK flattens complex M-Pesa response codes into a standardized state machine for internal apps.

| State | Internal Logic | Safaricom Mapping |
|-------|---------------|-------------------|
| `pending` | Initial request accepted; STK Push sent. | ResponseCode: 0 |
| `completed` | Transaction successful; funds received. | ResultCode: 0 |
| `failed` | User cancelled or insufficient funds. | ResultCode: 1032, 1, etc. |
| `reversed` | Reversal initiated and confirmed. | Reversal API Success |

---

## 5. Reliability & Webhook Logic

QuickSTK ensures 100% delivery of payment notifications through a persistent webhook queue.

- **Signature Verification:** All webhooks include an `X-QuickSTK-Signature` (HMAC SHA-256) for the merchant to verify the sender.
- **Exponential Backoff:** If the merchant server does not return `2xx` within 10 seconds, QuickSTK retries for up to 24 hours.
- **Deduplication:** The `X-QuickSTK-Event-Id` header allows merchants to safely handle retries without double-processing.

---

## Summary

QuickSTK provides a comprehensive, production-ready payment middleware that handles:

- ✅ High-precision currency operations (cent-based)
- ✅ Idempotent API requests with automatic deduplication
- ✅ Strict validation to prevent Daraja rejections
- ✅ Custom branding on STK Push prompts
- ✅ Automated revenue splitting and disbursements
- ✅ Standardized transaction state machine
- ✅ Reliable webhook delivery with retry logic

This architecture positions QuickSTK as a scalable, enterprise-grade payment engine for the entire ecosystem.