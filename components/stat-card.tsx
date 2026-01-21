import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
    label: string;
    value: string;
    subtext?: string;
    change?: number; // Percentage change
    icon?: LucideIcon;
    className?: string;
}

export function StatCard({
    label,
    value,
    subtext,
    change,
    icon: Icon,
    className,
}: StatCardProps) {
    const isPositive = change !== undefined && change >= 0;

    return (
        <div
            className={cn(
                "glass-card p-6 group",
                className
            )}
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">{label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>

                    <div className="mt-2 flex items-center gap-2">
                        {change !== undefined && (
                            <span
                                className={cn(
                                    "inline-flex items-center gap-1 text-sm font-medium",
                                    isPositive ? "text-success" : "text-error"
                                )}
                            >
                                {isPositive ? (
                                    <TrendingUp className="h-3 w-3" />
                                ) : (
                                    <TrendingDown className="h-3 w-3" />
                                )}
                                {isPositive ? "+" : ""}
                                {change}%
                            </span>
                        )}
                        {subtext && (
                            <span className="text-sm text-muted-foreground">{subtext}</span>
                        )}
                    </div>
                </div>

                {Icon && (
                    <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-brand/10 group-hover:bg-brand/20 transition-colors">
                        <Icon className="h-6 w-6 text-brand" />
                    </div>
                )}
            </div>
        </div>
    );
}
