# QuickSTK - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Start Required Services

Open **2 terminals** and run:

**Terminal 1: Next.js Dev Server**
```bash
cd ~/PERSONAL-STUFF/quickstk
npm run dev
```

**Terminal 2: Convex Dev Server**
```bash
cd ~/PERSONAL-STUFF/quickstk
npx convex dev
```

### Step 2: Configure Environment

Add to your `.env.local`:
```env
CLERK_WEBHOOK_SECRET=whsec_your_secret_from_clerk_dashboard
```

Get this secret from: [Clerk Dashboard → Webhooks](https://dashboard.clerk.com)

### Step 3: Sync Existing Users

Run the migration script:
```bash
npx tsx scripts/sync-clerk-users.ts
```

**Done!** 🎉 Your users will now automatically sync from Clerk to Convex.

---

## 📋 What's New?

### Fixed Issues
- ✅ Removed unnecessary "Continue with Google" button from onboarding
- ✅ Fixed authentication redirect loop
- ✅ Set up automatic Clerk → Convex user sync

### New Features
- 🔄 **Automatic User Sync**: Users automatically sync when they sign up or update profiles
- 🎯 **Smart Redirects**: Already authenticated users are redirected based on onboarding status
- 🛠️ **Admin Sync UI**: Visit `/admin/sync` to manually sync users
- 📝 **Sign Out Page**: Visit `/sign-out` to clear your session

## 🔗 Important URLs

- **App**: http://localhost:3000
- **Sign Out**: http://localhost:3000/sign-out
- **Admin Sync**: http://localhost:3000/admin/sync
- **Convex Dashboard**: https://dashboard.convex.dev

## 🐛 Troubleshooting

### "Property 'users' does not exist" TypeScript Error
**Solution**: Make sure Convex dev is running
```bash
npx convex dev
```

### Can't See Login UI
**Solution**: You're already logged in. Visit:
```
http://localhost:3000/sign-out
```

### Users Not Appearing in Convex
1. Check Convex dev server is running
2. Verify `NEXT_PUBLIC_CONVEX_URL` in `.env.local`
3. Run sync script: `npx tsx scripts/sync-clerk-users.ts`

## 📚 Documentation

- **Full Setup Guide**: `docs/CLERK_CONVEX_SYNC.md`
- **Implementation Summary**: See artifact created in this session

---

Need more help? Check the detailed documentation or ask! 🙋‍♂️
