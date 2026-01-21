"use client";

import { useState } from "react";
import { Plus, Copy, Trash2, Pencil, Check, RotateCw, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassCard } from "@/components/glass-card";
import { StatusBadge, HttpStatusBadge } from "@/components/status-badge";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { WEBHOOK_EVENTS } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/utils";

interface Webhook {
    id: string;
    url: string;
    events: string[];
    active: boolean;
    lastDelivery?: {
        status: number;
        timestamp: Date;
    };
}

interface DeliveryLog {
    id: string;
    timestamp: Date;
    eventType: string;
    endpoint: string;
    statusCode: number;
    responseTime: number;
}

export default function WebhooksPage() {
    const [webhooks, setWebhooks] = useState<Webhook[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [copiedSecret, setCopiedSecret] = useState<string | null>(null);

    const [newWebhook, setNewWebhook] = useState({
        url: "",
        events: [] as string[],
        description: "",
    });

    const handleToggleEvent = (event: string) => {
        setNewWebhook((prev) => ({
            ...prev,
            events: prev.events.includes(event)
                ? prev.events.filter((e) => e !== event)
                : [...prev.events, event],
        }));
    };

    const handleCopySecret = async (secret: string, id: string) => {
        await navigator.clipboard.writeText(secret);
        setCopiedSecret(id);
        setTimeout(() => setCopiedSecret(null), 2000);
    };

    const handleToggleWebhook = (id: string) => {
        setWebhooks((prev) =>
            prev.map((w) => (w.id === id ? { ...w, active: !w.active } : w))
        );
    };

    // Sample delivery logs - empty for now
    const deliveryLogs: DeliveryLog[] = [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Webhook Configuration</h1>
                    <p className="text-muted-foreground">
                        Configure endpoints to receive payment notifications
                    </p>
                </div>
                <Button onClick={() => setIsAddModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Webhook Endpoint
                </Button>
            </div>

            {/* Active Webhooks */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold">Active Endpoints</h2>
                {webhooks.length > 0 ? (
                    webhooks.map((webhook) => (
                        <GlassCard key={webhook.id} className="p-4">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                        <code className="text-sm font-mono truncate">{webhook.url}</code>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 flex-shrink-0"
                                            onClick={() => navigator.clipboard.writeText(webhook.url)}
                                        >
                                            <Copy className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {webhook.events.map((event) => (
                                            <span
                                                key={event}
                                                className="px-2 py-1 text-xs rounded-md bg-brand/10 text-brand"
                                            >
                                                {event}
                                            </span>
                                        ))}
                                    </div>
                                    {webhook.lastDelivery && (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <span>Last delivery:</span>
                                            <span>{formatRelativeTime(webhook.lastDelivery.timestamp)}</span>
                                            <span>-</span>
                                            <HttpStatusBadge statusCode={webhook.lastDelivery.status} />
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground">Active</span>
                                        <Switch
                                            checked={webhook.active}
                                            onCheckedChange={() => handleToggleWebhook(webhook.id)}
                                        />
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-error">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </GlassCard>
                    ))
                ) : (
                    <GlassCard className="p-8 text-center text-muted-foreground">
                        <p>No webhook endpoints configured.</p>
                        <Button variant="link" onClick={() => setIsAddModalOpen(true)}>
                            Add your first endpoint
                        </Button>
                    </GlassCard>
                )}
            </div>

            {/* Recent Deliveries */}
            <GlassCard>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">Delivery Logs (Last 100)</h2>
                    <div className="flex gap-2">
                        <Button variant="secondary" size="sm">
                            All
                        </Button>
                        <Button variant="ghost" size="sm">
                            Success
                        </Button>
                        <Button variant="ghost" size="sm">
                            Failed
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                    Timestamp
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                    Event Type
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                    Endpoint
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                    Status
                                </th>
                                <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                    Response Time
                                </th>
                                <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {deliveryLogs.length > 0 ? (
                                deliveryLogs.map((log) => (
                                    <tr key={log.id} className="border-b border-border/50">
                                        <td className="py-3 px-4 text-sm">
                                            {formatRelativeTime(log.timestamp)}
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className="text-sm font-mono text-brand">{log.eventType}</span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-muted-foreground truncate max-w-[200px]">
                                            {log.endpoint}
                                        </td>
                                        <td className="py-3 px-4">
                                            <HttpStatusBadge statusCode={log.statusCode} />
                                        </td>
                                        <td className="py-3 px-4 text-sm text-muted-foreground">
                                            {log.responseTime}ms
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <RotateCw className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                                        No delivery logs found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </GlassCard>

            {/* Add Webhook Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Webhook Endpoint</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="webhookUrl">Webhook URL</Label>
                            <Input
                                id="webhookUrl"
                                type="url"
                                placeholder="https://yourdomain.com/webhooks/mpesa"
                                value={newWebhook.url}
                                onChange={(e) =>
                                    setNewWebhook({ ...newWebhook, url: e.target.value })
                                }
                            />
                            <p className="text-xs text-muted-foreground">
                                Must be a valid HTTPS URL
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label>Events to Subscribe</Label>
                            <div className="grid grid-cols-2 gap-2">
                                {WEBHOOK_EVENTS.map((event) => (
                                    <label
                                        key={event}
                                        className="flex items-center gap-2 p-2 rounded-lg border border-input cursor-pointer hover:bg-accent"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={newWebhook.events.includes(event)}
                                            onChange={() => handleToggleEvent(event)}
                                            className="rounded"
                                        />
                                        <span className="text-sm">{event}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Input
                                id="description"
                                placeholder="Production webhook for order updates"
                                value={newWebhook.description}
                                onChange={(e) =>
                                    setNewWebhook({ ...newWebhook, description: e.target.value })
                                }
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button>Save Webhook</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
