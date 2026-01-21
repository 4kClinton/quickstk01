"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [formData, setFormData] = useState({
        businessName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    // Password strength checks
    const passwordChecks = {
        length: formData.password.length >= 8,
        uppercase: /[A-Z]/.test(formData.password),
        lowercase: /[a-z]/.test(formData.password),
        number: /[0-9]/.test(formData.password),
    };

    const isPasswordStrong = Object.values(passwordChecks).every(Boolean);
    const passwordsMatch = formData.password === formData.confirmPassword && formData.confirmPassword !== "";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isPasswordStrong || !passwordsMatch || !agreedToTerms) {
            return;
        }

        setIsLoading(true);

        // Simulate signup - in real app, call Convex
        await new Promise((resolve) => setTimeout(resolve, 1000));

        router.push("/onboarding");
    };

    const PasswordCheck = ({ passed, label }: { passed: boolean; label: string }) => (
        <div className="flex items-center gap-2 text-xs">
            {passed ? (
                <Check className="h-3 w-3 text-success" />
            ) : (
                <X className="h-3 w-3 text-muted-foreground" />
            )}
            <span className={passed ? "text-success" : "text-muted-foreground"}>
                {label}
            </span>
        </div>
    );

    return (
        <div className="w-full max-w-md">
            <div className="glass-card p-8">
                {/* Logo (mobile only) */}
                <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
                    <Image
                        src="/q-logo.png"
                        alt="QuickSTK"
                        width={32}
                        height={32}
                    />
                    <span className="text-xl font-bold text-brand">QuickSTK</span>
                </div>

                <h1 className="text-2xl font-bold text-center mb-2">Create an account</h1>
                <p className="text-sm text-muted-foreground text-center mb-8">
                    Start accepting M-Pesa payments in minutes
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="businessName">Business Name</Label>
                        <Input
                            id="businessName"
                            type="text"
                            placeholder="Your Company Ltd"
                            value={formData.businessName}
                            onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@company.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <div className="flex gap-2">
                            <div className="flex items-center px-3 bg-secondary rounded-lg border border-input text-sm text-muted-foreground">
                                +254
                            </div>
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="712345678"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                            <button
                                type="button"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                        {formData.password && (
                            <div className="grid grid-cols-2 gap-1 mt-2">
                                <PasswordCheck passed={passwordChecks.length} label="8+ characters" />
                                <PasswordCheck passed={passwordChecks.uppercase} label="Uppercase" />
                                <PasswordCheck passed={passwordChecks.lowercase} label="Lowercase" />
                                <PasswordCheck passed={passwordChecks.number} label="Number" />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                        <Input
                            id="confirmPassword"
                            type="password"
                            placeholder="••••••••"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            required
                        />
                        {formData.confirmPassword && (
                            <div className="flex items-center gap-2 text-xs mt-1">
                                {passwordsMatch ? (
                                    <>
                                        <Check className="h-3 w-3 text-success" />
                                        <span className="text-success">Passwords match</span>
                                    </>
                                ) : (
                                    <>
                                        <X className="h-3 w-3 text-error" />
                                        <span className="text-error">Passwords do not match</span>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-start gap-2">
                        <input
                            type="checkbox"
                            id="terms"
                            checked={agreedToTerms}
                            onChange={(e) => setAgreedToTerms(e.target.checked)}
                            className="mt-1 rounded border-input"
                        />
                        <label htmlFor="terms" className="text-sm text-muted-foreground">
                            I agree to the{" "}
                            <Link href="/terms" className="text-brand hover:underline">
                                Terms of Service
                            </Link>{" "}
                            and{" "}
                            <Link href="/privacy" className="text-brand hover:underline">
                                Privacy Policy
                            </Link>
                        </label>
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={isLoading || !isPasswordStrong || !passwordsMatch || !agreedToTerms}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Creating account...
                            </>
                        ) : (
                            "Create Account"
                        )}
                    </Button>
                </form>

                <p className="text-sm text-muted-foreground text-center mt-6">
                    Already have an account?{" "}
                    <Link href="/login" className="text-brand hover:underline">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}
