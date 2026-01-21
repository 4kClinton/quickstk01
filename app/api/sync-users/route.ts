import { clerkClient } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        // Initialize Convex client
        const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
        if (!convexUrl) {
            return NextResponse.json(
                { error: "Convex URL not configured" },
                { status: 500 }
            );
        }

        const convex = new ConvexHttpClient(convexUrl);

        // Fetch all users from Clerk
        const client = await clerkClient();
        const { data: users } = await client.users.getUserList({
            limit: 500,
        });

        let syncedCount = 0;

        // Sync each user to Convex
        for (const user of users) {
            const email = user.emailAddresses.find(
                (e) => e.id === user.primaryEmailAddressId
            )?.emailAddress;

            if (!email) {
                continue;
            }

            try {
                await convex.mutation(api.users.createUser, {
                    email: email,
                    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User",
                });

                syncedCount++;
            } catch (error) {
                console.error(`Failed to sync user ${email}:`, error);
            }
        }

        return NextResponse.json({
            success: true,
            count: syncedCount,
            total: users.length,
        });
    } catch (error) {
        console.error("User sync error:", error);
        return NextResponse.json(
            { error: "Failed to sync users" },
            { status: 500 }
        );
    }
}
