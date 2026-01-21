import { SignIn } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { fetchQuery } from "convex/nextjs";

export default async function LoginPage() {
    const clerkUser = await currentUser();

    // If user is already signed in, check their onboarding status
    if (clerkUser) {
        try {
            // Check if user has completed onboarding in Convex
            const user = await fetchQuery(api.users.getUserByEmail, {
                email: clerkUser.emailAddresses[0]?.emailAddress || ""
            });

            if (user?.onboardingCompleted) {
                // User completed onboarding, send to dashboard
                redirect("/dashboard");
            } else {
                // User needs to complete onboarding
                redirect("/onboarding");
            }
        } catch (error) {
            // If there's an error fetching user data, default to onboarding
            redirect("/onboarding");
        }
    }

    return (
        <div className="w-full flex justify-center">
            <SignIn />
        </div>
    );
}

