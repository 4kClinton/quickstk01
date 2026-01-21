"use client";

import { SyncClerkUsers } from "@/components/sync-clerk-users";

export default function AdminSyncPage() {
    return (
        <div className="container max-w-4xl py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">User Management</h1>
                <p className="text-muted-foreground">
                    Manage user synchronization between Clerk and Convex
                </p>
            </div>

            <div className="grid gap-6">
                <div className="glass-card p-6">
                    <h2 className="text-xl font-semibold mb-4">Sync Clerk Users</h2>
                    <p className="text-sm text-muted-foreground mb-6">
                        Use this tool to manually sync all existing Clerk users to your Convex database.
                        This is typically only needed once during initial setup, as new users are
                        automatically synced via webhooks.
                    </p>
                    <SyncClerkUsers />
                </div>

                <div className="glass-card p-6">
                    <h2 className="text-xl font-semibold mb-4">Webhook Status</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                            <div>
                                <p className="text-sm font-medium">Clerk Webhook Endpoint</p>
                                <code className="text-xs text-muted-foreground">/api/webhooks/clerk</code>
                            </div>
                            <span className="text-xs px-2 py-1 rounded bg-green-500/10 text-green-500">
                                Active
                            </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Webhooks automatically sync users when they sign up or update their profile in Clerk.
                            <br />
                            Configure in: <a href="https://dashboard.clerk.com" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">Clerk Dashboard</a>
                        </p>
                    </div>
                </div>

                <div className="glass-card p-6">
                    <h2 className="text-xl font-semibold mb-4">Setup Instructions</h2>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                        <li>Ensure Convex dev server is running: <code className="text-xs bg-secondary px-2 py-0.5 rounded">npx convex dev</code></li>
                        <li>Configure Clerk webhook to point to <code className="text-xs bg-secondary px-2 py-0.5 rounded">/api/webhooks/clerk</code></li>
                        <li>Add <code className="text-xs bg-secondary px-2 py-0.5 rounded">CLERK_WEBHOOK_SECRET</code> to your environment variables</li>
                        <li>Click "Sync Users" above to perform initial sync</li>
                        <li>New users will automatically sync via webhooks</li>
                    </ol>
                    <p className="text-xs text-muted-foreground mt-4">
                        For detailed instructions, see <code className="text-xs bg-secondary px-2 py-0.5 rounded">docs/CLERK_CONVEX_SYNC.md</code>
                    </p>
                </div>
            </div>
        </div>
    );
}
