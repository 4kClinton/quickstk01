"use client";

import Link from "next/link";
import { TrendingUp, CheckCircle2, Webhook, DollarSign, ArrowRight } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { CodeBlock } from "@/components/code-block";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

const quickStartCode = `// Initiate STK Push
const response = await fetch('https://api.quickstk.dev/v1/stk-push', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk_live_...',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phone: '254712345678',
    amount: 1000,
    reference: 'ORDER_123'
  })
});`;

export default function DashboardPage() {
    const stats = {
        totalVolume: 0,
        volumeChange: 0,
        successRate: 0,
        activeWebhooks: 0,
        earnings: 0,
    };

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Total Volume"
                    value={formatCurrency(stats.totalVolume)}
                    change={stats.volumeChange}
                    subtext="from last month"
                    icon={TrendingUp}
                />
                <StatCard
                    label="Success Rate"
                    value={`${stats.successRate}%`}
                    subtext="Last 30 days"
                    icon={CheckCircle2}
                />
                <StatCard
                    label="Active Webhooks"
                    value={stats.activeWebhooks.toString()}
                    subtext="All operational"
                    icon={Webhook}
                />
                <StatCard
                    label="Your Earnings"
                    value={formatCurrency(stats.earnings)}
                    subtext="1% transaction fee"
                    icon={DollarSign}
                />
            </div>

            {/* Quick Start & Chart Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Start */}
                <GlassCard>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold">Get Started in 60 Seconds</h3>
                            <p className="text-sm text-muted-foreground">
                                Copy this code to initiate your first payment
                            </p>
                        </div>
                    </div>
                    <CodeBlock code={quickStartCode} language="JavaScript" />
                    <Link href="/docs" className="inline-flex items-center gap-1 text-sm text-brand mt-4 hover:underline">
                        View Full Documentation
                        <ArrowRight className="h-3 w-3" />
                    </Link>
                </GlassCard>

                {/* Chart */}
                <GlassCard>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold">Transaction Volume</h3>
                            <p className="text-sm text-muted-foreground">Last 7 days</p>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="secondary" size="sm" className="text-xs">
                                7 Days
                            </Button>
                            <Button variant="ghost" size="sm" className="text-xs">
                                30 Days
                            </Button>
                            <Button variant="ghost" size="sm" className="text-xs">
                                90 Days
                            </Button>
                        </div>
                    </div>
                    <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                        <p>No data available</p>
                    </div>
                </GlassCard>
            </div>

            {/* Recent Transactions */}
            <GlassCard>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Recent Transactions</h3>
                    <Link href="/transactions" className="text-sm text-brand hover:underline">
                        View All →
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Amount
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Phone
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Reference
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Time
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-muted-foreground">
                                    No transactions yet
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
}
