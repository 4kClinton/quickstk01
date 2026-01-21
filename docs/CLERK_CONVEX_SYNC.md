# Clerk → Convex User Sync Setup Guide

This guide explains how to set up automatic user synchronization from Clerk to your Convex database.

## Overview

When users sign up or update their profiles in Clerk, their data is automatically synced to your Convex database. This ensures your application has consistent user data across both platforms.

## Setup Instructions

### 1. Add Environment Variables

Add the following to your `.env.local` file:

```env
# Clerk Webhook Secret (get this from Clerk Dashboard)
CLERK_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Convex URL (should already be set)
NEXT_PUBLIC_CONVEX_URL=https://your-convex-deployment.convex.cloud
```

### 2. Configure Clerk Webhook

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Select your application
3. Navigate to **Webhooks** in the left sidebar
4. Click **+ Add Endpoint**
5. Set the endpoint URL:
   ```
   https://your-domain.com/api/webhooks/clerk
   ```
   (For local development, use ngrok or similar tunnel service)

6. Subscribe to the following events:
   - `user.created`
   - `user.updated`
   - (Optional) `user.deleted`

7. Copy the **Signing Secret** and add it to your `.env.local` as `CLERK_WEBHOOK_SECRET`

### 3. Start Convex Dev Server

Make sure Convex is running to generate TypeScript types:

```bash
npx convex dev
```

Keep this running in a separate terminal.

### 4. Sync Existing Users

You have two options to sync existing Clerk users to Convex:

#### Option A: Using the Scripts (Recommended for first-time setup)

```bash
# Install tsx if you haven't
npm install -D tsx

# Run the migration script
npx tsx scripts/sync-clerk-users.ts
```

#### Option B: Using the Dashboard UI

1. Add the `SyncClerkUsers` component to your dashboard:

```tsx
import { SyncClerkUsers } from "@/components/sync-clerk-users";

// In your dashboard page
<SyncClerkUsers />
```

2. Click the "Sync Users" button to trigger the sync

## How It Works

### Automatic Sync (Going Forward)

- When a user signs up → Clerk webhook triggers → User data saved to Convex
- When a user updates profile → Clerk webhook triggers → User data updated in Convex
- All happens automatically in the background

### Manual Sync (For Existing Users)

- The migration script/API fetches all users from Clerk
- For each user, it calls the `syncUser` internal mutation
- Existing users are updated, new users are created

## Database Schema

Users are stored in Convex with the following fields:

```typescript
{
  email: string;
  name: string;
  avatarUrl?: string;
  role: "user" | "admin";
  kycStatus: "pending" | "submitted" | "approved" | "rejected";
  onboardingCompleted: boolean;
  phone?: string;
  businessName?: string;
  businessType?: string;
  timezone?: string;
  createdAt: number;
  updatedAt: number;
}
```

## Troubleshooting

### TypeScript Errors: "Property 'users' does not exist"

**Solution**: Make sure Convex dev server is running:
```bash
npx convex dev
```

This generates the TypeScript types for your Convex functions.

### Webhook Not Receiving Events

1. Check that `CLERK_WEBHOOK_SECRET` is set correctly
2. Verify the webhook URL is accessible (use ngrok for local dev)
3. Check the Clerk Dashboard → Webhooks → Attempts for error logs

### Users Not Syncing

1. Check the console logs in your Next.js dev server
2. Verify Convex is running and connected
3. Check that `NEXT_PUBLIC_CONVEX_URL` is set correctly

## Testing

### Test the Webhook Locally

1. Start ngrok: `ngrok http 3000`
2. Copy the ngrok URL (e.g., `https://abc123.ngrok.io`)
3. In Clerk Dashboard, set webhook endpoint to: `https://abc123.ngrok.io/api/webhooks/clerk`
4. Create a new user in Clerk
5. Check your Convex dashboard to see if the user was created

### Verify Sync

Check your Convex dashboard at https://dashboard.convex.dev to see if users are appearing in the `users` table.

## Files Created

- `/app/api/webhooks/clerk/route.ts` - Webhook handler for Clerk events
- `/app/api/sync-users/route.ts` - API endpoint for manual sync
- `/components/sync-clerk-users.tsx` - UI component for manual sync
- `/scripts/sync-clerk-users.ts` - One-time migration script

## Security Notes

- The webhook uses Svix to verify that requests are genuinely from Clerk
- Never expose your `CLERK_WEBHOOK_SECRET`
- The `syncUser` mutation is marked as `internalMutation` to prevent direct client calls
- Always use HTTPS in production for webhook endpoints

## Next Steps

After setup is complete:

1. ✅ Users will automatically sync from Clerk to Convex
2. ✅ You can query user data using `api.users.getUserByEmail`
3. ✅ Onboarding status is tracked in Convex
4. ✅ All user-related features will work with the Convex database

---

Need help? Check the Clerk and Convex documentation:
- [Clerk Webhooks](https://clerk.com/docs/integrations/webhooks)
- [Convex Mutations](https://docs.convex.dev/functions/mutation-functions)
