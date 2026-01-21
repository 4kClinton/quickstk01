"use client";

import { useState } from "react";
import { Save, Loader2, Plus, Trash2, Mail, Bell, Shield, Users, CreditCard, Banknote, Smartphone, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassCard } from "@/components/glass-card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useToast } from "@/components/ui/use-toast";

export default function SettingsPage() {
    const { user } = useUser();
    const { toast } = useToast();

    // Fetch user data from Convex
    const userData = useQuery(api.users.getUserIdentity);
    const payouts = useQuery(api.payouts.getUserPayouts);

    const updateUser = useMutation(api.users.updateUser);
    const addPayout = useMutation(api.payouts.createPayout);
    const deletePayout = useMutation(api.payouts.deletePayout);
    const setDefaultPayout = useMutation(api.payouts.setDefaultPayout);

    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Profile State
    const [profile, setProfile] = useState({
        businessName: userData?.businessName || "",
        phone: userData?.phone || "",
        timezone: userData?.timezone || "Africa/Nairobi",
    });

    // Payout Form State
    const [showPayoutForm, setShowPayoutForm] = useState(false);
    const [payoutForm, setPayoutForm] = useState({
        type: "phone",
        label: "",
        phoneNumber: "",
        tillNumber: "",
        storeName: "",
        paybillNumber: "",
        accountNumber: "",
    });

    const handleSaveProfile = async () => {
        if (!userData?._id) return;
        setIsSaving(true);
        try {
            await updateUser({
                userId: userData._id,
                businessName: profile.businessName,
                phone: profile.phone,
                timezone: profile.timezone,
            });
            toast({ title: "Profile updated successfully" });
        } catch (error) {
            toast({ title: "Failed to update profile", variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddPayout = async () => {
        if (!userData?._id) return;
        setIsSaving(true);
        try {
            await addPayout({
                userId: userData._id,
                type: payoutForm.type as any,
                label: payoutForm.label || `${payoutForm.type} - ${payoutForm.phoneNumber || payoutForm.tillNumber || payoutForm.paybillNumber}`,
                phoneNumber: payoutForm.phoneNumber,
                tillNumber: payoutForm.tillNumber,
                storeName: payoutForm.storeName,
                paybillNumber: payoutForm.paybillNumber,
                accountNumber: payoutForm.accountNumber,
                isDefault: payouts?.length === 0,
            });
            setShowPayoutForm(false);
            setPayoutForm({ type: "phone", label: "", phoneNumber: "", tillNumber: "", storeName: "", paybillNumber: "", accountNumber: "" });
            toast({ title: "Payout method added" });
        } catch (error) {
            toast({ title: "Failed to add payout method", variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };

    if (!userData) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account settings and preferences
                </p>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="account">
                <TabsList className="mb-6">
                    <TabsTrigger value="account">Account</TabsTrigger>
                    <TabsTrigger value="payouts">Payouts</TabsTrigger>
                    <TabsTrigger value="team">Team</TabsTrigger>
                    <TabsTrigger value="billing">Billing</TabsTrigger>
                    <TabsTrigger value="security">Security</TabsTrigger>
                </TabsList>

                {/* Account Settings */}
                <TabsContent value="account">
                    <GlassCard>
                        <h3 className="font-semibold mb-6">Account Settings</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="businessName">Business Name</Label>
                                <Input
                                    id="businessName"
                                    value={profile.businessName}
                                    placeholder={userData.name}
                                    onChange={(e) => setProfile({ ...profile, businessName: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="email"
                                        value={userData.email}
                                        disabled
                                        className="bg-muted"
                                    />
                                    <span className="flex items-center px-2 text-xs text-success bg-success/10 rounded-lg">
                                        Verified
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    value={profile.phone}
                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="timezone">Timezone</Label>
                                <Select
                                    value={profile.timezone}
                                    onValueChange={(value) => setProfile({ ...profile, timezone: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Africa/Nairobi">Africa/Nairobi (EAT)</SelectItem>
                                        <SelectItem value="UTC">UTC</SelectItem>
                                        <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-border flex justify-end">
                            <Button onClick={handleSaveProfile} disabled={isSaving}>
                                {isSaving ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4 mr-2" />
                                        Save Changes
                                    </>
                                )}
                            </Button>
                        </div>
                    </GlassCard>
                </TabsContent>

                {/* Payouts Settings */}
                <TabsContent value="payouts">
                    <div className="space-y-6">
                        <GlassCard>
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="font-semibold">Payout Methods</h3>
                                    <p className="text-sm text-muted-foreground">Manage where you receive payments</p>
                                </div>
                                <Button size="sm" onClick={() => setShowPayoutForm(!showPayoutForm)}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Method
                                </Button>
                            </div>

                            {showPayoutForm && (
                                <div className="mb-6 p-4 rounded-lg bg-secondary/30 border border-border">
                                    <h4 className="font-medium mb-4">New Payout Method</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div className="space-y-2">
                                            <Label>Type</Label>
                                            <Select
                                                value={payoutForm.type}
                                                onValueChange={(value) => setPayoutForm({ ...payoutForm, type: value })}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="phone">M-Pesa Phone</SelectItem>
                                                    <SelectItem value="till">Buy Goods Till</SelectItem>
                                                    <SelectItem value="paybill">Paybill</SelectItem>
                                                    <SelectItem value="pochi">Pochi la Biashara</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Label (Optional)</Label>
                                            <Input
                                                placeholder="e.g. My Personal Line"
                                                value={payoutForm.label}
                                                onChange={(e) => setPayoutForm({ ...payoutForm, label: e.target.value })}
                                            />
                                        </div>

                                        {payoutForm.type === "phone" && (
                                            <div className="space-y-2">
                                                <Label>Phone Number</Label>
                                                <Input
                                                    placeholder="2547..."
                                                    value={payoutForm.phoneNumber}
                                                    onChange={(e) => setPayoutForm({ ...payoutForm, phoneNumber: e.target.value })}
                                                />
                                            </div>
                                        )}

                                        {payoutForm.type === "till" && (
                                            <>
                                                <div className="space-y-2">
                                                    <Label>Till Number</Label>
                                                    <Input
                                                        placeholder="123456"
                                                        value={payoutForm.tillNumber}
                                                        onChange={(e) => setPayoutForm({ ...payoutForm, tillNumber: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Store Name</Label>
                                                    <Input
                                                        placeholder="My Store"
                                                        value={payoutForm.storeName}
                                                        onChange={(e) => setPayoutForm({ ...payoutForm, storeName: e.target.value })}
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {payoutForm.type === "paybill" && (
                                            <>
                                                <div className="space-y-2">
                                                    <Label>Paybill Number</Label>
                                                    <Input
                                                        placeholder="888880"
                                                        value={payoutForm.paybillNumber}
                                                        onChange={(e) => setPayoutForm({ ...payoutForm, paybillNumber: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label>Account Number</Label>
                                                    <Input
                                                        placeholder="Account No"
                                                        value={payoutForm.accountNumber}
                                                        onChange={(e) => setPayoutForm({ ...payoutForm, accountNumber: e.target.value })}
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {payoutForm.type === "pochi" && (
                                            <div className="space-y-2">
                                                <Label>Pochi Phone Number</Label>
                                                <Input
                                                    placeholder="2547..."
                                                    value={payoutForm.phoneNumber}
                                                    onChange={(e) => setPayoutForm({ ...payoutForm, phoneNumber: e.target.value })}
                                                />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" onClick={() => setShowPayoutForm(false)}>Cancel</Button>
                                        <Button onClick={handleAddPayout} disabled={isSaving}>Save Method</Button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-4">
                                {payouts?.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No payout methods added yet.
                                    </div>
                                ) : (
                                    payouts?.map((method: any) => (
                                        <div key={method._id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-brand/10 flex items-center justify-center text-brand">
                                                    {method.type === "phone" && <Smartphone className="h-5 w-5" />}
                                                    {method.type === "till" && <Banknote className="h-5 w-5" />}
                                                    {method.type === "paybill" && <CreditCard className="h-5 w-5" />}
                                                    {method.type === "pochi" && <Wallet className="h-5 w-5" />}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-medium">{method.label}</p>
                                                        {method.isDefault && (
                                                            <span className="text-[10px] bg-brand/20 text-brand px-1.5 py-0.5 rounded-full uppercase font-bold">Default</span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground capitalize">
                                                        {method.type} • {method.phoneNumber || method.tillNumber || method.paybillNumber}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {!method.isDefault && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setDefaultPayout({ payoutId: method._id })}
                                                    >
                                                        Make Default
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-error hover:text-error hover:bg-error/10"
                                                    onClick={() => deletePayout({ payoutId: method._id })}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </GlassCard>
                    </div>
                </TabsContent>

                {/* Team Settings (Placeholder for now) */}
                <TabsContent value="team">
                    <GlassCard>
                        <div className="text-center py-12">
                            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold">Team Management</h3>
                            <p className="text-muted-foreground">Coming soon</p>
                        </div>
                    </GlassCard>
                </TabsContent>

                {/* Billing (Placeholder for now) */}
                <TabsContent value="billing">
                    <GlassCard>
                        <div className="text-center py-12">
                            <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold">Billing Settings</h3>
                            <p className="text-muted-foreground">Manage your subscription and billing details</p>
                        </div>
                    </GlassCard>
                </TabsContent>

                {/* Security (Placeholder for now) */}
                <TabsContent value="security">
                    <GlassCard>
                        <div className="text-center py-12">
                            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold">Security Settings</h3>
                            <p className="text-muted-foreground">Manage password and 2FA</p>
                        </div>
                    </GlassCard>
                </TabsContent>
            </Tabs>
        </div>
    );
}
