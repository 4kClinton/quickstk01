"use client";

import { useState } from "react";
import { Upload, FileText, Check, AlertTriangle, Loader2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GlassCard } from "@/components/glass-card";
import { Label } from "@/components/ui/label";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useToast } from "@/components/ui/use-toast";

export default function KYCPage() {
    const { user } = useUser();
    const { toast } = useToast();

    const userData = useQuery(api.users.getUserIdentity);
    const generateUploadUrl = useMutation(api.kyc.generateUploadUrl);
    const saveKYCDocument = useMutation(api.kyc.saveKYCDocument);

    const [uploading, setUploading] = useState<string | null>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
        const file = e.target.files?.[0];
        if (!file || !userData?._id) return;

        setUploading(type);
        try {
            // 1. Get upload URL
            const postUrl = await generateUploadUrl();

            // 2. Upload file
            const result = await fetch(postUrl, {
                method: "POST",
                headers: { "Content-Type": file.type },
                body: file,
            });
            const { storageId } = await result.json();

            // 3. Save reference
            await saveKYCDocument({
                userId: userData._id,
                storageId,
                fileType: type as any,
            });

            toast({ title: "Document uploaded successfully" });
        } catch (error) {
            toast({ title: "Upload failed", variant: "destructive" });
            console.error(error);
        } finally {
            setUploading(null);
        }
    };

    if (!userData) return null;

    const steps = [
        {
            id: "id_front",
            title: "National ID (Front)",
            description: "Clear photo of the front of your ID card",
            accept: "image/*",
        },
        {
            id: "id_back",
            title: "National ID (Back)",
            description: "Clear photo of the back of your ID card",
            accept: "image/*",
        },
        {
            id: "kra_pin",
            title: "KRA PIN Certificate",
            description: "PDF copy of your KRA PIN certificate",
            accept: "application/pdf,image/*",
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Account Verification (KYC)</h1>
                <p className="text-muted-foreground">
                    Upload your documents to verify your identity and unlock full limits.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                    {steps.map((step) => (
                        <GlassCard key={step.id}>
                            <div className="flex items-start justify-between">
                                <div className="space-y-1">
                                    <h4 className="font-medium">{step.title}</h4>
                                    <p className="text-sm text-muted-foreground">{step.description}</p>
                                </div>
                                {uploading === step.id ? (
                                    <Loader2 className="h-5 w-5 animate-spin text-brand" />
                                ) : (
                                    <div className="relative">
                                        <Input
                                            type="file"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            accept={step.accept}
                                            onChange={(e) => handleFileUpload(e, step.id)}
                                        />
                                        <Button size="sm" variant="outline">
                                            <Upload className="h-4 w-4 mr-2" />
                                            Upload
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </GlassCard>
                    ))}
                </div>

                <div className="space-y-6">
                    <GlassCard className="bg-brand/5 border-brand/20">
                        <h4 className="font-semibold flex items-center gap-2 mb-4">
                            <Shield className="h-5 w-5 text-brand" />
                            Why we need this?
                        </h4>
                        <ul className="space-y-3 text-sm text-muted-foreground">
                            <li className="flex gap-2">
                                <Check className="h-4 w-4 text-success shrink-0" />
                                To comply with Central Bank of Kenya (CBK) regulations
                            </li>
                            <li className="flex gap-2">
                                <Check className="h-4 w-4 text-success shrink-0" />
                                To prevent fraud and money laundering
                            </li>
                            <li className="flex gap-2">
                                <Check className="h-4 w-4 text-success shrink-0" />
                                To ensure secure payouts to your M-Pesa
                            </li>
                        </ul>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
}
