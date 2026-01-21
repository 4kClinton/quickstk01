#!/bin/bash

echo "🚀 QuickSTK - Clerk to Convex Sync Setup"
echo "========================================"
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "❌ Error: .env.local file not found!"
    echo "Please create a .env.local file first."
    exit 1
fi

# Check for required environment variables
if ! grep -q "CLERK_WEBHOOK_SECRET" .env.local; then
    echo "⚠️  CLERK_WEBHOOK_SECRET not found in .env.local"
    echo ""
    echo "To add it:"
    echo "1. Go to https://dashboard.clerk.com"
    echo "2. Navigate to Webhooks"
    echo "3. Create a new endpoint"
    echo "4. Copy the signing secret"
    echo "5. Add it to .env.local: CLERK_WEBHOOK_SECRET=whsec_..."
    echo ""
fi

if ! grep -q "NEXT_PUBLIC_CONVEX_URL" .env.local; then
    echo "❌ Error: NEXT_PUBLIC_CONVEX_URL not found in .env.local"
    echo "Please make sure Convex is set up properly."
    exit 1
fi

echo "✅ Environment variables check complete"
echo ""

# Install dependencies if needed
echo "📦 Checking dependencies..."
if ! command -v tsx &> /dev/null; then
    echo "Installing tsx..."
    npm install -D tsx
fi

echo ""
echo "🎯 Setup Steps:"
echo ""
echo "1. Start Convex dev server (in a separate terminal):"
echo "   npx convex dev"
echo ""
echo "2. Sync existing users:"
echo "   npx tsx scripts/sync-clerk-users.ts"
echo ""
echo "3. Configure Clerk webhook:"
echo "   - URL: https://your-domain.com/api/webhooks/clerk"
echo "   - Events: user.created, user.updated"
echo ""
echo "For detailed instructions, see: docs/CLERK_CONVEX_SYNC.md"
echo ""
