"use client";

import { useState } from "react";
import { Search, Download, Filter, MoreHorizontal, Eye, RotateCw, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/glass-card";
import { StatusBadge } from "@/components/status-badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, formatPhone, formatRelativeTime } from "@/lib/utils";

// Define Transaction type for state
interface Transaction {
    id: string;
    checkoutId: string;
    phone: string;
    amount: number;
    reference: string;
    status: "success" | "pending" | "failed";
    timestamp: Date;
    receiptNumber: string | null;
}

export default function TransactionsPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [dateFilter, setDateFilter] = useState("7days");
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

    // Empty array for now - will be fetched from Convex
    const filteredTransactions: Transaction[] = [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">All Transactions</h1>
                    <p className="text-muted-foreground">
                        View and manage all your payment transactions
                    </p>
                </div>
                <Button variant="secondary">
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                </Button>
            </div>

            {/* Filters */}
            <GlassCard className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search by CheckoutID, Phone, or Reference"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* Status Filter */}
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="success">Success</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Date Filter */}
                    <Select value={dateFilter} onValueChange={setDateFilter}>
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Date Range" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7days">Last 7 Days</SelectItem>
                            <SelectItem value="30days">Last 30 Days</SelectItem>
                            <SelectItem value="90days">Last 90 Days</SelectItem>
                            <SelectItem value="custom">Custom Range</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </GlassCard>

            {/* Transactions Table */}
            <GlassCard className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-secondary/50">
                            <tr>
                                <th className="text-left py-4 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="text-left py-4 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Checkout ID
                                </th>
                                <th className="text-left py-4 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Phone
                                </th>
                                <th className="text-left py-4 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Amount
                                </th>
                                <th className="text-left py-4 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Reference
                                </th>
                                <th className="text-left py-4 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Timestamp
                                </th>
                                <th className="text-right py-4 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map((tx) => (
                                    <tr
                                        key={tx.id}
                                        className="border-b border-border/50 hover:bg-accent/50 transition-colors"
                                    >
                                        <td className="py-4 px-4">
                                            <StatusBadge status={tx.status} />
                                        </td>
                                        <td className="py-4 px-4">
                                            <button
                                                onClick={() => setSelectedTransaction(tx)}
                                                className="font-mono text-sm text-brand hover:underline"
                                            >
                                                {tx.checkoutId}
                                            </button>
                                        </td>
                                        <td className="py-4 px-4 font-mono text-sm text-muted-foreground">
                                            {formatPhone(tx.phone)}
                                        </td>
                                        <td className="py-4 px-4 font-medium">
                                            {formatCurrency(tx.amount)}
                                        </td>
                                        <td className="py-4 px-4 text-muted-foreground">
                                            {tx.reference}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-muted-foreground">
                                            {formatRelativeTime(tx.timestamp)}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                    onClick={() => setSelectedTransaction(tx)}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="py-8 text-center text-muted-foreground">
                                        No transactions found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                    <span className="text-sm text-muted-foreground">
                        Showing {filteredTransactions.length} results
                    </span>
                    <div className="flex gap-2">
                        <Button variant="secondary" size="sm" disabled>
                            Previous
                        </Button>
                        <Button variant="secondary" size="sm" disabled>
                            Next
                        </Button>
                    </div>
                </div>
            </GlassCard>

            {/* Transaction Detail Modal */}
            <Dialog
                open={!!selectedTransaction}
                onOpenChange={() => setSelectedTransaction(null)}
            >
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <span className="font-mono">{selectedTransaction?.checkoutId}</span>
                            {selectedTransaction && (
                                <StatusBadge status={selectedTransaction.status} size="sm" />
                            )}
                        </DialogTitle>
                    </DialogHeader>

                    {selectedTransaction && (
                        <div className="space-y-6">
                            {/* Customer Info */}
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-2">
                                    Customer Info
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-muted-foreground">Phone</span>
                                        <span className="text-sm font-mono">{selectedTransaction.phone}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-muted-foreground">Amount</span>
                                        <span className="text-sm font-semibold">
                                            {formatCurrency(selectedTransaction.amount)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Transaction Details */}
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-2">
                                    Transaction Details
                                </h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-muted-foreground">Reference</span>
                                        <span className="text-sm">{selectedTransaction.reference}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm text-muted-foreground">Timestamp</span>
                                        <span className="text-sm">
                                            {selectedTransaction.timestamp.toLocaleString()}
                                        </span>
                                    </div>
                                    {selectedTransaction.receiptNumber && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-muted-foreground">M-Pesa Receipt</span>
                                            <span className="text-sm font-mono">
                                                {selectedTransaction.receiptNumber}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-4 border-t border-border">
                                <Button variant="secondary" size="sm" className="flex-1">
                                    <RotateCw className="h-4 w-4 mr-2" />
                                    Resend Webhook
                                </Button>
                                <Button variant="secondary" size="sm" className="flex-1">
                                    <FileText className="h-4 w-4 mr-2" />
                                    Download Receipt
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
