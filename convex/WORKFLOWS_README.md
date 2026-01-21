# Convex Workflows - Usage Guide

## Overview

Convex Workflows have been integrated into QuickSTK to provide reliable, durable execution of long-running M-Pesa payment processes. Workflows handle:

- **Automatic retries** on failure
- **Durability** - workflows resume from the last completed step after server restarts
- **Idempotency** - steps are never executed twice
- **Load balancing** - configurable parallelism limits

## Installation

To complete the setup, install the workflow package:

```bash
npm install @convex-dev/workflow
```

Then run Convex development server to generate types:

```bash
npx convex dev
```

## Available Workflows

### 1. Payment Processing Workflow

**Path:** `internal.workflows.processPayment`

Handles the complete M-Pesa payment flow:
1. ✅ Creates transaction record
2. 📱 Initiates STK Push
3. ⏳ Waits for M-Pesa callback (2min timeout)
4. 💸 Processes disbursements based on split rules
5. 🔔 Sends webhook notifications

**Usage:**

```typescript
import { workflow } from "./workflows";
import { internal } from "./_generated/api";

// Start the workflow from a mutation or action
export const initiatePayment = mutation({
  args: {
    userId: v.id("users"),
    phone: v.string(),
    amount: v.number(),
    reference: v.string(),
  },
  handler: async (ctx, args) => {
    const workflowId = await workflow.start(
      ctx,
      internal.workflows.processPayment,
      {
        userId: args.userId,
        phone: args.phone,
        amount: args.amount,
        reference: args.reference,
      },
      {
        // Optional: handle completion
        onComplete: internal.payments.handlePaymentComplete,
        context: { userId: args.userId },
      }
    );
    
    return { workflowId };
  },
});
```

**Returns:**
```typescript
{
  transactionId: Id<"transactions">,
  status: "success" | "failed" | "pending"
}
```

---

### 2. Disbursement Workflow

**Path:** `internal.workflows.processDisbursement`

Handles B2C/B2B/B2Pochi disbursements with automatic retries:
1. ✅ Creates disbursement record
2. 📤 Calls M-Pesa API (3 retries)
3. ⏳ Waits for result callback
4. 💾 Updates records
5. 🔔 Notifies user

**Usage:**

```typescript
export const sendDisbursement = mutation({
  args: {
    userId: v.id("users"),
    type: v.union(v.literal("b2c"), v.literal("b2pochi"), v.literal("b2b")),
    phone: v.string(),
    amount: v.number(),
    remarks: v.string(),
  },
  handler: async (ctx, args) => {
    const workflowId = await workflow.start(
      ctx,
      internal.workflows.processDisbursement,
      args
    );
    
    return { workflowId };
  },
});
```

**Returns:**
```typescript
{
  disbursementId: Id<"disbursements">,
  status: "completed" | "failed" | "pending"
}
```

---

### 3. Standing Order Workflow

**Path:** `internal.workflows.processStandingOrder`

Long-lived workflow for recurring M-Pesa Ratiba payments:
1. ✅ Creates standing order record
2. 📝 Registers with M-Pesa Ratiba (3 retries)
3. ✅ Activates standing order
4. 🔔 Notifies user

**Usage:**

```typescript
export const createStandingOrder = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    phoneNumber: v.string(),
    amount: v.number(),
    frequency: v.string(),
    startDate: v.string(),
    endDate: v.string(),
    accountReference: v.string(),
    transactionDesc: v.string(),
  },
  handler: async (ctx, args) => {
    const workflowId = await workflow.start(
      ctx,
      internal.workflows.processStandingOrder,
      args
    );
    
    return { workflowId };
  },
});
```

**Returns:**
```typescript
{
  standingOrderId: Id<"standingOrders">,
  status: "active" | "failed"
}
```

---

## Advanced Usage

### Running Steps in Parallel

```typescript
const [result1, result2] = await Promise.all([
  step.runAction(internal.example.action1, args),
  step.runAction(internal.example.action2, args),
]);
```

### Custom Retry Behavior

```typescript
await step.runAction(
  internal.example.unreliableAction,
  args,
  { retries: 5 } // Retry up to 5 times
);
```

### Handling Workflow Completion

```typescript
export const handleOnComplete = mutation({
  args: {
    workflowId: vWorkflowId,
    result: vResultValidator,
    context: v.any(),
  },
  handler: async (ctx, args) => {
    if (args.result.kind === "success") {
      console.log("Workflow succeeded:", args.result.returnValue);
    } else if (args.result.kind === "error") {
      console.error("Workflow failed:", args.result.error);
    } else if (args.result.kind === "canceled") {
      console.log("Workflow canceled");
    }
  },
});
```

### Checking Workflow Status

```typescript
import { vWorkflowId } from "@convex-dev/workflow";

export const checkStatus = query({
  args: { workflowId: vWorkflowId },
  handler: async (ctx, args) => {
    const status = await workflow.status(ctx, args.workflowId);
    return status;
  },
});
```

### Canceling a Workflow

```typescript
export const cancelWorkflow = mutation({
  args: { workflowId: vWorkflowId },
  handler: async (ctx, args) => {
    await workflow.cancel(ctx, args.workflowId);
  },
});
```

---

## Next Steps

The workflow definitions include placeholder functions for M-Pesa API integration. To make workflows fully functional:

1. **Implement STK Push**: Replace `initiateStkPush` placeholder with actual M-Pesa STK Push logic from `payments.ts`

2. **Implement Callback Polling**: Replace `waitForCallback` with actual polling logic or event-based system

3. **Implement Disbursement Logic**: Connect `processDisbursements` to existing disbursement functions in `disbursements.ts`

4. **Implement Webhook Notifications**: Connect `sendWebhookNotifications` to webhook delivery system in `webhooks.ts`

5. **Add Error Handling**: Enhance error handling and logging for production use

6. **Testing**: Test workflows with M-Pesa sandbox environment

---

## Resources

- [Convex Workflows Documentation](https://docs.convex.dev/agents/workflows)
- [Workflow Component Reference](https://convex.dev/components/workflow)
- [Durable Workflows Blog Post](https://stack.convex.dev/durable-workflows-and-strong-guarantees)
