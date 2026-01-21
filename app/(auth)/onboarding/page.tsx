"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Check, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { BUSINESS_TYPES } from "@/lib/constants";
import { CodeBlock } from "@/components/code-block";

const steps = [
    { id: 1, title: "Business Info" },
    { id: 2, title: "Integration" },
    { id: 3, title: "Webhook" },
    { id: 4, title: "API Keys" },
];

export default function OnboardingPage() {
    const router = useRouter();
    const { user: clerkUser } = useUser();
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<"idle" | "testing" | "success" | "failed">("idle");

    //  Get user from Convex to check onboarding status
    const user = useQuery(
        api.users.getUserByEmail,
        clerkUser?.emailAddresses?.[0]?.emailAddress
            ? { email: clerkUser.emailAddresses[0].emailAddress }
            : "skip"
    );

    // Redirect if user has already completed onboarding
    useEffect(() => {
        if (user && user.onboardingCompleted) {
            router.push("/dashboard");
        }
    }, [user, router]);

    const [formData, setFormData] = useState({
        businessType: "",
        monthlyVolume: "",
        useCase: "",
        // Payout configuration
        payoutType: "" as "" | "phone" | "till" | "paybill" | "pochi",
        payoutPhone: "",
        payoutTill: "",
        storeName: "",
        payoutPaybill: "",
        accountNumber: "",
        pochiPhone: "",
        // Webhook
        webhookUrl: "",
    });

    const handleTestConnection = async () => {
        setConnectionStatus("testing");
        await new Promise((resolve) => setTimeout(resolve, 2000));
        setConnectionStatus("success");
    };

    const handleNext = () => {
        if (currentStep < 4) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handlePrevious = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleComplete = async () => {
        setIsLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        router.push("/dashboard");
    };



    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="border-b border-border p-4">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <Image
                            src="/q-logo.png"
                            alt="QuickSTK"
                            width={32}
                            height={32}
                        />
                        <span className="text-xl font-bold text-brand">QuickSTK</span>
                    </Link>
                </div>
            </header>

            {/* Progress Steps */}
            <div className="border-b border-border">
                <div className="max-w-3xl mx-auto py-4 px-4">
                    <div className="flex items-center justify-between">
                        {steps.map((step, index) => (
                            <div key={step.id} className="flex items-center">
                                <div className="flex items-center gap-2">
                                    <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep > step.id
                                            ? "bg-brand text-brand-foreground"
                                            : currentStep === step.id
                                                ? "bg-brand/20 text-brand border border-brand"
                                                : "bg-secondary text-muted-foreground"
                                            }`}
                                    >
                                        {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
                                    </div>
                                    <span
                                        className={`text-sm hidden sm:block ${currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
                                            }`}
                                    >
                                        {step.title}
                                    </span>
                                </div>
                                {index < steps.length - 1 && (
                                    <ChevronRight className="h-4 w-4 text-muted-foreground mx-4" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Form Content */}
            <div className="flex-1 py-8 px-4">
                <div className="max-w-xl mx-auto">
                    {/* Step 1: Business Information */}
                    {currentStep === 1 && (
                        <div className="glass-card p-8">
                            <h2 className="text-2xl font-bold mb-2">Tell us about your business</h2>
                            <p className="text-muted-foreground mb-6">
                                This helps us customize your experience.
                            </p>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="businessType">Business Type</Label>
                                    <Select
                                        value={formData.businessType}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, businessType: value })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select your business type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {BUSINESS_TYPES.map((type) => (
                                                <SelectItem key={type} value={type}>
                                                    {type}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="monthlyVolume">Expected Monthly Volume (KES)</Label>
                                    <Select
                                        value={formData.monthlyVolume}
                                        onValueChange={(value) =>
                                            setFormData({ ...formData, monthlyVolume: value })
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select volume range" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="0-100k">Under KES 100,000</SelectItem>
                                            <SelectItem value="100k-500k">KES 100,000 - 500,000</SelectItem>
                                            <SelectItem value="500k-1m">KES 500,000 - 1,000,000</SelectItem>
                                            <SelectItem value="1m-5m">KES 1,000,000 - 5,000,000</SelectItem>
                                            <SelectItem value="5m+">Over KES 5,000,000</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="useCase">What are you building?</Label>
                                    <textarea
                                        id="useCase"
                                        placeholder="Describe your use case..."
                                        value={formData.useCase}
                                        onChange={(e) => setFormData({ ...formData, useCase: e.target.value })}
                                        className="w-full min-h-[100px] rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Payout Configuration & M-Pesa Integration */}
                    {currentStep === 2 && (
                        <div className="glass-card p-8">
                            <h2 className="text-2xl font-bold mb-2">Connect your M-Pesa account</h2>
                            <p className="text-muted-foreground mb-6">
                                Configure where you want to receive your payments.
                            </p>

                            <div className="space-y-6">
                                {/* Payout Destination Selection */}
                                <div className="space-y-3">
                                    <Label>Where should we send your money?</Label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, payoutType: "phone" })}
                                            className={`p-4 rounded-xl border-2 text-left transition-all ${formData.payoutType === "phone"
                                                ? "border-brand bg-brand/10"
                                                : "border-border hover:border-brand/50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">Phone Number</p>
                                                    <p className="text-xs text-muted-foreground">Personal M-Pesa</p>
                                                </div>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, payoutType: "till" })}
                                            className={`p-4 rounded-xl border-2 text-left transition-all ${formData.payoutType === "till"
                                                ? "border-brand bg-brand/10"
                                                : "border-border hover:border-brand/50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">Buy Goods</p>
                                                    <p className="text-xs text-muted-foreground">Till Number</p>
                                                </div>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, payoutType: "paybill" })}
                                            className={`p-4 rounded-xl border-2 text-left transition-all ${formData.payoutType === "paybill"
                                                ? "border-brand bg-brand/10"
                                                : "border-border hover:border-brand/50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">Paybill</p>
                                                    <p className="text-xs text-muted-foreground">Paybill Number</p>
                                                </div>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, payoutType: "pochi" })}
                                            className={`p-4 rounded-xl border-2 text-left transition-all ${formData.payoutType === "pochi"
                                                ? "border-brand bg-brand/10"
                                                : "border-border hover:border-brand/50"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                                                    <svg className="w-5 h-5 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">Pochi la Biashara</p>
                                                    <p className="text-xs text-muted-foreground">Business Wallet</p>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {/* Conditional Fields based on payout type */}
                                {formData.payoutType === "phone" && (
                                    <div className="space-y-2 animate-in slide-in-from-top-2">
                                        <Label htmlFor="payoutPhone">M-Pesa Phone Number</Label>
                                        <div className="flex">
                                            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-input bg-secondary text-sm text-muted-foreground">
                                                +254
                                            </span>
                                            <Input
                                                id="payoutPhone"
                                                type="tel"
                                                placeholder="712345678"
                                                className="rounded-l-none"
                                                value={formData.payoutPhone || ""}
                                                onChange={(e) => setFormData({ ...formData, payoutPhone: e.target.value })}
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Payments will be sent directly to this M-Pesa number
                                        </p>
                                    </div>
                                )}

                                {formData.payoutType === "till" && (
                                    <div className="space-y-4 animate-in slide-in-from-top-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="payoutTill">Till Number</Label>
                                            <Input
                                                id="payoutTill"
                                                type="text"
                                                placeholder="123456"
                                                value={formData.payoutTill || ""}
                                                onChange={(e) => setFormData({ ...formData, payoutTill: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="storeName">Store/Business Name</Label>
                                            <Input
                                                id="storeName"
                                                type="text"
                                                placeholder="Your Business Name"
                                                value={formData.storeName || ""}
                                                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Uses Buy Goods (B2B) API for instant settlement
                                        </p>
                                    </div>
                                )}

                                {formData.payoutType === "paybill" && (
                                    <div className="space-y-4 animate-in slide-in-from-top-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="payoutPaybill">Paybill Number</Label>
                                            <Input
                                                id="payoutPaybill"
                                                type="text"
                                                placeholder="888880"
                                                value={formData.payoutPaybill || ""}
                                                onChange={(e) => setFormData({ ...formData, payoutPaybill: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="accountNumber">Account Number</Label>
                                            <Input
                                                id="accountNumber"
                                                type="text"
                                                placeholder="Your Account Number"
                                                value={formData.accountNumber || ""}
                                                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Funds will be sent to your Paybill account
                                        </p>
                                    </div>
                                )}

                                {formData.payoutType === "pochi" && (
                                    <div className="space-y-2 animate-in slide-in-from-top-2">
                                        <Label htmlFor="pochiPhone">Pochi la Biashara Phone</Label>
                                        <div className="flex">
                                            <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-input bg-secondary text-sm text-muted-foreground">
                                                +254
                                            </span>
                                            <Input
                                                id="pochiPhone"
                                                type="tel"
                                                placeholder="712345678"
                                                className="rounded-l-none"
                                                value={formData.pochiPhone || ""}
                                                onChange={(e) => setFormData({ ...formData, pochiPhone: e.target.value })}
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Send to your business wallet. Min: Ksh 10, Max: Ksh 250,000 per transaction
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Step 3: Webhook Configuration */}
                    {currentStep === 3 && (
                        <div className="glass-card p-8">
                            <h2 className="text-2xl font-bold mb-2">Configure your webhook</h2>
                            <p className="text-muted-foreground mb-6">
                                We'll send payment notifications to this URL.
                            </p>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="webhookUrl">Webhook URL</Label>
                                    <Input
                                        id="webhookUrl"
                                        type="url"
                                        placeholder="https://yourdomain.com/webhooks/mpesa"
                                        value={formData.webhookUrl}
                                        onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Must be a valid HTTPS URL
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="text-sm text-brand hover:underline"
                                    onClick={() => setCurrentStep(4)}
                                >
                                    I'll do this later
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 4: API Keys */}
                    {currentStep === 4 && (
                        <div className="glass-card p-8">
                            <h2 className="text-2xl font-bold mb-2">Your API Keys</h2>
                            <p className="text-muted-foreground mb-6">
                                Here are your API keys. Store them securely!
                            </p>

                            <div className="space-y-6">
                                <div className="p-4 rounded-lg bg-secondary">
                                    <Label className="text-xs text-muted-foreground">Publishable Key</Label>
                                    <code className="block mt-1 text-sm font-mono break-all">
                                        pk_test_sample
                                    </code>
                                </div>

                                <div className="p-4 rounded-lg bg-error/10 border border-error/20">
                                    <Label className="text-xs text-error">Secret Key (save this now!)</Label>
                                    <code className="block mt-1 text-sm font-mono break-all text-error">
                                        sk_test_sample
                                    </code>
                                </div>

                                <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                                    <p className="text-sm text-warning">
                                        ⚠️ Your secret key will only be shown once. Store it securely in your environment variables.
                                    </p>
                                </div>


                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex items-center justify-between mt-6">
                        <Button
                            variant="ghost"
                            onClick={handlePrevious}
                            disabled={currentStep === 1}
                        >
                            Previous
                        </Button>

                        {currentStep < 4 ? (
                            <Button onClick={handleNext}>
                                Continue
                                <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                        ) : (
                            <Button onClick={handleComplete} disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Setting up...
                                    </>
                                ) : (
                                    "Go to Dashboard"
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
