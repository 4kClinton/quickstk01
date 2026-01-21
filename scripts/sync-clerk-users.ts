/**
 * One-time migration script to sync existing Clerk users to Convex
 * 
 * Run this script once to migrate all existing Clerk users to your Convex database.
 * 
 * Usage:
 * 1. Make sure you have Convex dev running: npx convex dev
 * 2. Run: npx tsx scripts/sync-clerk-users.ts
 */

import { clerkClient } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";

async function syncAllUsers() {
    console.log("🚀 Starting Clerk → Convex user sync...\n");

    // Initialize Convex client
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
        throw new Error("NEXT_PUBLIC_CONVEX_URL is not set in environment variables");
    }

    const convex = new ConvexHttpClient(convexUrl);

    try {
        // Fetch all users from Clerk
        console.log("📦 Fetching users from Clerk...");
        const client = await clerkClient();
        const { data: users } = await client.users.getUserList({
            limit: 500, // Adjust if you have more users
        });

        console.log(`✅ Found ${users.length} users in Clerk\n`);

        let syncedCount = 0;
        let errorCount = 0;

        // Sync each user to Convex
        for (const user of users) {
            const email = user.emailAddresses.find(
                (e) => e.id === user.primaryEmailAddressId
            )?.emailAddress;

            if (!email) {
                console.log(`⚠️  Skipping user ${user.id}: No email found`);
                continue;
            }

            try {
                await convex.mutation(api.users.createUser, {
                    email: email,
                    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User",
                });

                syncedCount++;
                console.log(`✅ Synced: ${email}`);
            } catch (error) {
                errorCount++;
                console.error(`❌ Failed to sync ${email}:`, error);
            }
        }

        console.log(`\n🎉 Migration complete!`);
        console.log(`   - Successfully synced: ${syncedCount} users`);
        if (errorCount > 0) {
            console.log(`   - Errors: ${errorCount} users`);
        }
    } catch (error) {
        console.error("\n❌ Migration failed:", error);
        process.exit(1);
    }

    process.exit(0);
}

syncAllUsers();
