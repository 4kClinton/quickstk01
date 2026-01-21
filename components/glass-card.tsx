import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "accent" | "warning";
    icon?: LucideIcon;
    iconClassName?: string;
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
    ({ className, variant = "default", icon: Icon, iconClassName, children, ...props }, ref) => {
        const variantStyles = {
            default: "border-glass-border",
            accent: "border-brand/20 hover:border-brand/40",
            warning: "border-warning/20 hover:border-warning/40",
        };

        return (
            <div
                ref={ref}
                className={cn(
                    "glass-card p-6",
                    variantStyles[variant],
                    className
                )}
                {...props}
            >
                {Icon && (
                    <div className="mb-4 flex items-center justify-center w-10 h-10 rounded-lg bg-brand/10">
                        <Icon className={cn("h-5 w-5 text-brand", iconClassName)} />
                    </div>
                )}
                {children}
            </div>
        );
    }
);
GlassCard.displayName = "GlassCard";

export { GlassCard };
