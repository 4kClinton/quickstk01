"use client";

import { Sidebar } from "@/components/sidebar";
import { TopHeader } from "@/components/top-header";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AlertTriangle, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function KYCWarningBanner() {
    const userData = useQuery(api.users.getUserIdentity);

    if (!userData || userData.kycStatus === "approved" || userData.kycStatus === "rejected") return null;

    return (
        <div className="bg-error/10 border-b border-error/20 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-error">
                <AlertTriangle className="h-4 w-4" />
                <span>
                    {userData.kycStatus === "pending"
                        ? "Please complete your account verification to unlock full limits."
                        : "Your verification is currently under review."
                    }
                </span>
            </div>
            {userData.kycStatus === "pending" && (
                <Link href="/kyc">
                    <Button size="sm" variant="ghost" className="text-error hover:bg-error/20 h-auto py-1 px-2 text-xs">
                        Verify Now
                        <ChevronRight className="h-3 w-3 ml-1" />
                    </Button>
                </Link>
            )}
        </div>
    );
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen bg-background">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* KYC Banner */}
                <KYCWarningBanner />

                {/* Top Header */}
                <TopHeader />

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
