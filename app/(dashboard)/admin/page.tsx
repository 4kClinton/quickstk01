"use client";

import { useState, useEffect } from "react";
import { Users, Receipt, TrendingUp, DollarSign, Check, X, Eye, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/glass-card";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, formatRelativeTime } from "@/lib/utils";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function AdminPage() {
    const { user, isLoaded } = useUser();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");

    // Protect admin page
    useEffect(() => {
        if (isLoaded) {
            if (!user) {
                router.push("/sign-in");
            } else {
                // Check for admin role in publicMetadata
                // You can set this in Clerk Dashboard > Users > Select User > Metadata
                // { "role": "admin" }
                const role = user.publicMetadata.role as string;
                if (role !== "admin") {
                    router.push("/dashboard");
                }
            }
        }
    }, [isLoaded, user, router]);

    if (!isLoaded || !user || (user.publicMetadata.role as string) !== "admin") {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    // TODO: Fetch real stats from Convex
    const platformStats = {
        totalUsers: 0,
        newUsers: 0,
        totalTransactions: 0,
        totalVolume: 0,
        platformEarnings: 0,
        successRate: 0,
    };

    // TODO: Fetch real users from Convex
    interface User {
        id: string;
        name: string;
        email: string;
        role: string;
        kycStatus: string;
        transactions: number;
        volume: number;
        createdAt: Date;
    }
    const users: User[] = [];

    // TODO: Fetch real pending KYC from Convex
    interface KYCSubmission {
        id: string;
        businessName: string;
        email: string;
        businessType: string;
        submittedAt: Date;
    }
    const pendingKYC: KYCSubmission[] = [];

    const filteredUsers = users.filter(
        (user) =>
            user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground">
                    Platform oversight and management
                </p>
            </div>

            {/* Platform Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Total Users"
                    value={platformStats.totalUsers.toLocaleString()}
                    change={0}
                    subtext={`${platformStats.newUsers} new this month`}
                    icon={Users}
                />
                <StatCard
                    label="Total Transactions"
                    value={platformStats.totalTransactions.toLocaleString()}
                    subtext={`${platformStats.successRate}% success rate`}
                    icon={Receipt}
                />
                <StatCard
                    label="Total Volume"
                    value={formatCurrency(platformStats.totalVolume)}
                    change={0}
                    subtext="Last 30 days"
                    icon={TrendingUp}
                />
                <StatCard
                    label="Platform Earnings"
                    value={formatCurrency(platformStats.platformEarnings)}
                    subtext="1% fee revenue"
                    icon={DollarSign}
                />
            </div>

            {/* Tabs */}
            <Tabs defaultValue="users">
                <TabsList>
                    <TabsTrigger value="users">All Users</TabsTrigger>
                    <TabsTrigger value="kyc" className="relative">
                        KYC Review
                        {pendingKYC.length > 0 && (
                            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-warning text-white">
                                {pendingKYC.length}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>

                {/* Users Tab */}
                <TabsContent value="users" className="mt-6">
                    <GlassCard className="p-0 overflow-hidden">
                        {/* Search */}
                        <div className="p-4 border-b border-border">
                            <div className="relative max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search users..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {/* Users Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-secondary/50">
                                    <tr>
                                        <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                            Business
                                        </th>
                                        <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                            KYC Status
                                        </th>
                                        <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                            Transactions
                                        </th>
                                        <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                            Volume
                                        </th>
                                        <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                            Joined
                                        </th>
                                        <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((user) => (
                                            <tr key={user.id} className="border-b border-border/50">
                                                <td className="py-4 px-4">
                                                    <div>
                                                        <p className="font-medium">{user.name}</p>
                                                        <p className="text-sm text-muted-foreground">{user.email}</p>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4">
                                                    <StatusBadge
                                                        status={
                                                            user.kycStatus === "approved"
                                                                ? "success"
                                                                : user.kycStatus === "submitted"
                                                                    ? "pending"
                                                                    : "info"
                                                        }
                                                    >
                                                        {user.kycStatus}
                                                    </StatusBadge>
                                                </td>
                                                <td className="py-4 px-4 font-medium">
                                                    {user.transactions.toLocaleString()}
                                                </td>
                                                <td className="py-4 px-4">
                                                    {formatCurrency(user.volume)}
                                                </td>
                                                <td className="py-4 px-4 text-sm text-muted-foreground">
                                                    {formatRelativeTime(user.createdAt)}
                                                </td>
                                                <td className="py-4 px-4 text-right">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="py-8 text-center text-muted-foreground">
                                                No users found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </TabsContent>

                {/* KYC Tab */}
                <TabsContent value="kyc" className="mt-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Pending KYC Reviews</h3>
                        {pendingKYC.length === 0 ? (
                            <GlassCard className="p-8 text-center">
                                <p className="text-muted-foreground">No pending KYC submissions</p>
                            </GlassCard>
                        ) : (
                            pendingKYC.map((submission) => (
                                <GlassCard key={submission.id}>
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h4 className="font-semibold">{submission.businessName}</h4>
                                            <p className="text-sm text-muted-foreground">{submission.email}</p>
                                            <div className="flex items-center gap-4 mt-2 text-sm">
                                                <span className="text-muted-foreground">
                                                    Type: <span className="text-foreground">{submission.businessType}</span>
                                                </span>
                                                <span className="text-muted-foreground">
                                                    Submitted: {formatRelativeTime(submission.submittedAt)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="secondary" size="sm">
                                                <Eye className="h-4 w-4 mr-2" />
                                                Review
                                            </Button>
                                            <Button size="sm" className="bg-success hover:bg-success/90">
                                                <Check className="h-4 w-4 mr-2" />
                                                Approve
                                            </Button>
                                            <Button variant="destructive" size="sm">
                                                <X className="h-4 w-4 mr-2" />
                                                Reject
                                            </Button>
                                        </div>
                                    </div>
                                </GlassCard>
                            ))
                        )}
                    </div>
                </TabsContent>

                {/* Analytics Tab */}
                <TabsContent value="analytics" className="mt-6">
                    <GlassCard className="p-8 text-center">
                        <h3 className="text-lg font-semibold mb-2">Analytics Dashboard</h3>
                        <p className="text-muted-foreground">
                            Detailed platform analytics and reporting coming soon.
                        </p>
                    </GlassCard>
                </TabsContent>
            </Tabs>
        </div>
    );
}
