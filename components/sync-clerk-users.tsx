"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";

export function SyncClerkUsers() {
    const [status, setStatus] = useState<"idle" | "syncing" | "success" | "error">("idle");
    const [message, setMessage] = useState("");

    const handleSync = async () => {
        setStatus("syncing");
        setMessage("Syncing users from Clerk...");

        try {
            const response = await fetch("/api/sync-users", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("Sync failed");
            }

            const data = await response.json();
            setStatus("success");
            setMessage(`✅ Successfully synced ${data.count} users!`);
        } catch (error) {
            setStatus("error");
            setMessage("❌ Failed to sync users. Please try again.");
            console.error("Sync error:", error);
        }
    };

    return (
        <div className="p-4 rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium">Clerk User Sync</h3>
                {status === "success" && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                {status === "error" && <AlertCircle className="h-4 w-4 text-red-500" />}
            </div>
            <p className="text-xs text-muted-foreground mb-4">
                Sync existing Clerk users to Convex database
            </p>

            <Button
                onClick={handleSync}
                disabled={status === "syncing"}
                size="sm"
                variant="outline"
                className="w-full"
            >
                {status === "syncing" ? (
                    <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Syncing...
                    </>
                ) : (
                    <>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Sync Users
                    </>
                )}
            </Button>

            {message && (
                <p className={`text-xs mt-2 ${status === "error" ? "text-red-500" : status === "success" ? "text-green-500" : "text-muted-foreground"}`}>
                    {message}
                </p>
            )}
        </div>
    );
}
