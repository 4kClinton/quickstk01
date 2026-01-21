"use client";

import { useClerk } from "@clerk/nextjs";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SignOutPage() {
    const { signOut } = useClerk();
    const router = useRouter();

    useEffect(() => {
        const handleSignOut = async () => {
            await signOut();
            router.push("/");
        };

        handleSignOut();
    }, [signOut, router]);

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
                <h2 className="text-2xl font-semibold mb-4">Signing you out...</h2>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            </div>
        </div>
    );
}
