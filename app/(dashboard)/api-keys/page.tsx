"use client";

import { useState } from "react";
import { Eye, EyeOff, Copy, Check, RotateCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/glass-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { maskApiKey } from "@/lib/utils";

// Placeholder type until Convex integration
type ApiKeyData = {
    public: string;
    secret: string;
}

export default function ApiKeysPage() {
    const [environment, setEnvironment] = useState<"sandbox" | "live">("sandbox");
    const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Initial empty state - will be fetched from Convex
    const keys: ApiKeyData = {
        public: environment === 'sandbox' ? 'pk_sandbox_...' : 'pk_live_...',
        secret: environment === 'sandbox' ? 'sk_sandbox_...' : 'sk_live_...'
    };

    const handleReveal = (keyType: string) => {
        setRevealedKeys((prev) => ({
            ...prev,
            [keyType]: !prev[keyType],
        }));
    };

    const handleCopy = async (key: string, keyType: string) => {
        await navigator.clipboard.writeText(key);
        setCopiedKey(keyType);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold">API Keys</h1>
                <p className="text-muted-foreground">
                    Manage your API keys for authentication
                </p>
            </div>

            {/* Security Warning */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-warning/10 border border-warning/20">
                <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-medium text-warning">Keep your keys secure</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                        Never share your secret key. Store it securely in environment variables and never commit it to version control.
                    </p>
                </div>
            </div>

            {/* Environment Tabs */}
            <Tabs value={environment} onValueChange={(v) => setEnvironment(v as "sandbox" | "live")}>
                <TabsList>
                    <TabsTrigger value="sandbox" className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-warning" />
                        Sandbox Keys
                    </TabsTrigger>
                    <TabsTrigger value="live" className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-success" />
                        Live Keys
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="sandbox" className="mt-6 space-y-4">
                    {/* Public Key */}
                    <GlassCard>
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold">Publishable Key</h3>
                                <p className="text-sm text-muted-foreground">
                                    Safe to use in client-side code
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary font-mono text-sm">
                            <span className="flex-1 truncate">
                                {revealedKeys["sandbox-public"] ? keys.public : maskApiKey(keys.public)}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleReveal("sandbox-public")}
                            >
                                {revealedKeys["sandbox-public"] ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleCopy(keys.public, "sandbox-public")}
                            >
                                {copiedKey === "sandbox-public" ? (
                                    <Check className="h-4 w-4 text-success" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </GlassCard>

                    {/* Secret Key */}
                    <GlassCard className="border-error/20">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold">Secret Key</h3>
                                <p className="text-sm text-muted-foreground">
                                    Keep this confidential. Never expose in frontend code.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary font-mono text-sm">
                            <span className="flex-1 truncate">
                                {revealedKeys["sandbox-secret"] ? keys.secret : maskApiKey(keys.secret)}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleReveal("sandbox-secret")}
                            >
                                {revealedKeys["sandbox-secret"] ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleCopy(keys.secret, "sandbox-secret")}
                            >
                                {copiedKey === "sandbox-secret" ? (
                                    <Check className="h-4 w-4 text-success" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                        <Button variant="destructive" size="sm" className="mt-4">
                            <RotateCw className="h-4 w-4 mr-2" />
                            Regenerate Secret Key
                        </Button>
                    </GlassCard>
                </TabsContent>

                <TabsContent value="live" className="mt-6 space-y-4">
                    {/* Public Key */}
                    <GlassCard>
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold">Publishable Key</h3>
                                <p className="text-sm text-muted-foreground">
                                    Safe to use in client-side code
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary font-mono text-sm">
                            <span className="flex-1 truncate">
                                {revealedKeys["live-public"]
                                    ? keys.public
                                    : maskApiKey(keys.public)}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleReveal("live-public")}
                            >
                                {revealedKeys["live-public"] ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleCopy(keys.public, "live-public")}
                            >
                                {copiedKey === "live-public" ? (
                                    <Check className="h-4 w-4 text-success" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </GlassCard>

                    {/* Secret Key */}
                    <GlassCard className="border-error/20">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="font-semibold">Secret Key</h3>
                                <p className="text-sm text-muted-foreground">
                                    Keep this confidential. Never expose in frontend code.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary font-mono text-sm">
                            <span className="flex-1 truncate">
                                {revealedKeys["live-secret"]
                                    ? keys.secret
                                    : maskApiKey(keys.secret)}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleReveal("live-secret")}
                            >
                                {revealedKeys["live-secret"] ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 flex-shrink-0"
                                onClick={() => handleCopy(keys.secret, "live-secret")}
                            >
                                {copiedKey === "live-secret" ? (
                                    <Check className="h-4 w-4 text-success" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                        <Button variant="destructive" size="sm" className="mt-4">
                            <RotateCw className="h-4 w-4 mr-2" />
                            Regenerate Secret Key
                        </Button>
                    </GlassCard>
                </TabsContent>
            </Tabs>

            {/* Key Rotation History */}
            <GlassCard>
                <h3 className="font-semibold mb-4">Key Rotation Log</h3>
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-border">
                            <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                Key Type
                            </th>
                            <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                Created At
                            </th>
                            <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                Rotated At
                            </th>
                            <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                Rotated By
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b border-border/50">
                            <td className="py-3 text-sm">Sandbox Secret</td>
                            <td className="py-3 text-sm text-muted-foreground">Jan 15, 2026</td>
                            <td className="py-3 text-sm text-muted-foreground">-</td>
                            <td className="py-3 text-sm text-muted-foreground">-</td>
                        </tr>
                        <tr className="border-b border-border/50">
                            <td className="py-3 text-sm">Live Secret</td>
                            <td className="py-3 text-sm text-muted-foreground">Jan 15, 2026</td>
                            <td className="py-3 text-sm text-muted-foreground">-</td>
                            <td className="py-3 text-sm text-muted-foreground">-</td>
                        </tr>
                    </tbody>
                </table>
            </GlassCard>
        </div>
    );
}
