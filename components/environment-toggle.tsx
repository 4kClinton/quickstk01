"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { TestTube, ShieldCheck } from "lucide-react";

interface EnvironmentToggleProps {
    environment: "sandbox" | "live";
    onToggle: (env: "sandbox" | "live") => void;
    disabled?: boolean;
    className?: string;
}

export function EnvironmentToggle({
    environment,
    onToggle,
    disabled = false,
    className,
}: EnvironmentToggleProps) {
    const isSandbox = environment === "sandbox";

    return (
        <div
            className={cn(
                "relative flex items-center h-10 p-1 rounded-full bg-secondary border border-border",
                disabled && "opacity-50 pointer-events-none",
                className
            )}
        >
            {/* Sliding indicator */}
            <div
                className={cn(
                    "absolute top-1 h-8 w-[calc(50%-4px)] rounded-full transition-all duration-300",
                    isSandbox ? "left-1 bg-warning/20" : "left-[calc(50%+2px)] bg-success/20"
                )}
            />

            {/* Sandbox button */}
            <button
                onClick={() => onToggle("sandbox")}
                className={cn(
                    "relative z-10 flex items-center gap-1.5 h-8 px-3 rounded-full text-sm font-medium transition-colors",
                    isSandbox ? "text-warning" : "text-muted-foreground hover:text-foreground"
                )}
                disabled={disabled}
            >
                <TestTube className="h-4 w-4" />
                <span>Sandbox</span>
            </button>

            {/* Live button */}
            <button
                onClick={() => onToggle("live")}
                className={cn(
                    "relative z-10 flex items-center gap-1.5 h-8 px-3 rounded-full text-sm font-medium transition-colors",
                    !isSandbox ? "text-success" : "text-muted-foreground hover:text-foreground"
                )}
                disabled={disabled}
            >
                <ShieldCheck className="h-4 w-4" />
                <span>Live</span>
            </button>
        </div>
    );
}

// Environment badge for display only
interface EnvironmentBadgeProps {
    environment: "sandbox" | "live";
    className?: string;
}

export function EnvironmentBadge({ environment, className }: EnvironmentBadgeProps) {
    const isSandbox = environment === "sandbox";

    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium",
                isSandbox
                    ? "bg-warning/10 text-warning border border-warning/20"
                    : "bg-success/10 text-success border border-success/20",
                className
            )}
        >
            {isSandbox ? (
                <TestTube className="h-3 w-3" />
            ) : (
                <ShieldCheck className="h-3 w-3" />
            )}
            {isSandbox ? "Sandbox" : "Live"}
        </span>
    );
}
