import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, Clock, XCircle, Info } from "lucide-react";

type StatusType = "success" | "pending" | "failed" | "info";

interface StatusBadgeProps {
    status: StatusType;
    children?: React.ReactNode;
    showIcon?: boolean;
    size?: "sm" | "md" | "lg";
    className?: string;
}

const statusConfig = {
    success: {
        icon: CheckCircle2,
        label: "Success",
        className: "bg-success/10 text-success border-success/20",
    },
    pending: {
        icon: Clock,
        label: "Pending",
        className: "bg-warning/10 text-warning border-warning/20 pulse-pending",
    },
    failed: {
        icon: XCircle,
        label: "Failed",
        className: "bg-error/10 text-error border-error/20",
    },
    info: {
        icon: Info,
        label: "Info",
        className: "bg-info/10 text-info border-info/20",
    },
};

const sizeConfig = {
    sm: "h-5 px-2 text-xs gap-1",
    md: "h-6 px-2.5 text-sm gap-1.5",
    lg: "h-7 px-3 text-sm gap-2",
};

export function StatusBadge({
    status,
    children,
    showIcon = true,
    size = "md",
    className,
}: StatusBadgeProps) {
    const config = statusConfig[status];
    const Icon = config.icon;

    return (
        <span
            className={cn(
                "inline-flex items-center justify-center rounded-full border font-medium whitespace-nowrap",
                config.className,
                sizeConfig[size],
                className
            )}
        >
            {showIcon && <Icon className={cn(size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5")} />}
            {children || config.label}
        </span>
    );
}

// HTTP status code badge variant
interface HttpStatusBadgeProps {
    statusCode: number;
    className?: string;
}

export function HttpStatusBadge({ statusCode, className }: HttpStatusBadgeProps) {
    let status: StatusType = "info";

    if (statusCode >= 200 && statusCode < 300) {
        status = "success";
    } else if (statusCode >= 400 && statusCode < 500) {
        status = "pending";
    } else if (statusCode >= 500) {
        status = "failed";
    }

    return (
        <StatusBadge status={status} showIcon={false} size="sm" className={className}>
            {statusCode}
        </StatusBadge>
    );
}
