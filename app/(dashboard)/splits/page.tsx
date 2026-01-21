"use client";

import { useState } from "react";
import { Plus, Trash2, Pencil, Copy, PieChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassCard } from "@/components/glass-card";
import { StatCard } from "@/components/stat-card";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = ["#00c763", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

interface SplitRule {
    id: string;
    name: string;
    description: string;
    active: boolean;
    recipients: {
        phone: string;
        percentage: number;
        label: string;
    }[];
}

export default function SplitsPage() {
    const [splitRules, setSplitRules] = useState<SplitRule[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newRule, setNewRule] = useState({
        name: "",
        description: "",
        recipients: [{ phone: "", percentage: 0, label: "" }],
    });

    const handleAddRecipient = () => {
        setNewRule((prev) => ({
            ...prev,
            recipients: [...prev.recipients, { phone: "", percentage: 0, label: "" }],
        }));
    };

    const handleRemoveRecipient = (index: number) => {
        setNewRule((prev) => ({
            ...prev,
            recipients: prev.recipients.filter((_, i) => i !== index),
        }));
    };

    const handleRecipientChange = (
        index: number,
        field: string,
        value: string | number
    ) => {
        setNewRule((prev) => ({
            ...prev,
            recipients: prev.recipients.map((r, i) =>
                i === index ? { ...r, [field]: value } : r
            ),
        }));
    };

    const handleToggleRule = (id: string) => {
        setSplitRules((prev) =>
            prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
        );
    };

    // Calculate totals for display
    const rule = splitRules[0];
    const totalSplitPercentage = rule?.recipients.reduce((sum, r) => sum + r.percentage, 0) || 0;
    const quickstkFee = 1;
    const yourShare = 100 - quickstkFee - totalSplitPercentage;

    // Pie chart data
    const pieData = [
        { name: "Your Share", value: yourShare },
        { name: "QuickSTK Fee", value: quickstkFee },
        ...(rule?.recipients.map((r) => ({ name: r.label, value: r.percentage })) || []),
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Revenue Split Configuration</h1>
                    <p className="text-muted-foreground">
                        Automatically distribute transaction amounts to multiple recipients
                    </p>
                </div>
                <Button onClick={() => setIsAddModalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Split Rule
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                    label="Total Distributed"
                    value={formatCurrency(0)}
                    subtext="Last 30 days"
                />
                <StatCard
                    label="Number of Recipients"
                    value="0"
                    subtext="Across all rules"
                />
                <StatCard
                    label="Average Split"
                    value="0%"
                    subtext="Per recipient"
                />
            </div>

            {/* Split Rules */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold">Active Split Rules</h2>
                {splitRules.length > 0 ? (
                    splitRules.map((rule) => (
                        <GlassCard key={rule.id}>
                            <div className="flex flex-col lg:flex-row gap-6">
                                {/* Rule Details */}
                                <div className="flex-1">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="font-semibold">{rule.name}</h3>
                                            <p className="text-sm text-muted-foreground">{rule.description}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-muted-foreground">Active</span>
                                                <Switch
                                                    checked={rule.active}
                                                    onCheckedChange={() => handleToggleRule(rule.id)}
                                                />
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <Copy className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-error">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Recipients Table */}
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-border">
                                                <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                                    Recipient
                                                </th>
                                                <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                                    Percentage
                                                </th>
                                                <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                                    Label
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rule.recipients.map((recipient, index) => (
                                                <tr key={index} className="border-b border-border/50">
                                                    <td className="py-3 font-mono text-sm">{recipient.phone}</td>
                                                    <td className="py-3 font-semibold">{recipient.percentage}%</td>
                                                    <td className="py-3 text-muted-foreground">{recipient.label}</td>
                                                </tr>
                                            ))}
                                            <tr className="bg-secondary/30">
                                                <td className="py-3 font-medium">QuickSTK Fee</td>
                                                <td className="py-3 font-semibold">1%</td>
                                                <td className="py-3 text-muted-foreground">Platform fee</td>
                                            </tr>
                                            <tr className="bg-brand/5">
                                                <td className="py-3 font-medium text-brand">Your Share</td>
                                                <td className="py-3 font-bold text-brand">{yourShare}%</td>
                                                <td className="py-3 text-muted-foreground">After splits</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pie Chart */}
                                <div className="w-full lg:w-48 h-48">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RechartsPie>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={40}
                                                outerRadius={80}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                formatter={(value) => [`${value}%`, ""]}
                                                contentStyle={{
                                                    backgroundColor: "var(--card)",
                                                    border: "1px solid var(--border)",
                                                    borderRadius: "8px",
                                                    fontSize: "12px",
                                                }}
                                            />
                                        </RechartsPie>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </GlassCard>
                    ))
                ) : (
                    <GlassCard className="p-8 text-center text-muted-foreground">
                        <p>No split rules configured yet.</p>
                        <Button variant="link" onClick={() => setIsAddModalOpen(true)}>
                            Create your first rule
                        </Button>
                    </GlassCard>
                )}
            </div>

            {/* Add Split Rule Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Create Split Rule</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-2">
                            <Label htmlFor="ruleName">Rule Name</Label>
                            <Input
                                id="ruleName"
                                placeholder="Vendor Commission Split"
                                value={newRule.name}
                                onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Input
                                id="description"
                                placeholder="Split for marketplace transactions"
                                value={newRule.description}
                                onChange={(e) =>
                                    setNewRule({ ...newRule, description: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label>Recipients</Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleAddRecipient}
                                >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Recipient
                                </Button>
                            </div>

                            {newRule.recipients.map((recipient, index) => (
                                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                                    <div className="col-span-5">
                                        <Label className="text-xs">Phone</Label>
                                        <Input
                                            placeholder="254712345678"
                                            value={recipient.phone}
                                            onChange={(e) =>
                                                handleRecipientChange(index, "phone", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <Label className="text-xs">%</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={recipient.percentage}
                                            onChange={(e) =>
                                                handleRecipientChange(index, "percentage", Number(e.target.value))
                                            }
                                        />
                                    </div>
                                    <div className="col-span-4">
                                        <Label className="text-xs">Label</Label>
                                        <Input
                                            placeholder="Vendor Fee"
                                            value={recipient.label}
                                            onChange={(e) =>
                                                handleRecipientChange(index, "label", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-10 w-10 text-error"
                                            onClick={() => handleRemoveRecipient(index)}
                                            disabled={newRule.recipients.length === 1}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Calculation Preview */}
                        <div className="p-4 rounded-lg bg-secondary space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Base transaction</span>
                                <span>100%</span>
                            </div>
                            <div className="flex justify-between text-sm text-error">
                                <span>QuickSTK fee</span>
                                <span>-1%</span>
                            </div>
                            <div className="flex justify-between text-sm text-warning">
                                <span>Split total</span>
                                <span>
                                    -{newRule.recipients.reduce((sum, r) => sum + (r.percentage || 0), 0)}%
                                </span>
                            </div>
                            <div className="border-t border-border pt-2 flex justify-between font-semibold text-brand">
                                <span>Your share</span>
                                <span>
                                    {100 -
                                        1 -
                                        newRule.recipients.reduce((sum, r) => sum + (r.percentage || 0), 0)}
                                    %
                                </span>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button>Save Rule</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
