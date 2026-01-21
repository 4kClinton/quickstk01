"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    Bell,
    ChevronRight,
    LogOut,
    Settings,
    User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnvironmentToggle } from "@/components/environment-toggle";
import { UserButton } from "@clerk/nextjs";

interface TopHeaderProps {
    className?: string;
}

export function TopHeader({ className }: TopHeaderProps) {
    const pathname = usePathname();
    const [environment, setEnvironment] = React.useState<"sandbox" | "live">("sandbox");
    const [notificationCount] = React.useState(3);

    // Generate breadcrumbs from pathname
    const breadcrumbs = React.useMemo(() => {
        if (!pathname) return [{ name: "Dashboard", href: "/dashboard" }];

        const segments = pathname.split("/").filter(Boolean);
        return segments.map((segment, index) => {
            const href = "/" + segments.slice(0, index + 1).join("/");
            const name = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
            return { name, href };
        });
    }, [pathname]);

    return (
        <header
            className={cn(
                "flex items-center justify-between h-16 px-6 border-b border-border bg-card/50 backdrop-blur-sm",
                className
            )}
        >
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-1 text-sm">
                {breadcrumbs.map((crumb, index) => (
                    <React.Fragment key={crumb.href}>
                        {index > 0 && (
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                        <Link
                            href={crumb.href}
                            className={cn(
                                "font-medium transition-colors",
                                index === breadcrumbs.length - 1
                                    ? "text-foreground"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {crumb.name}
                        </Link>
                    </React.Fragment>
                ))}
            </nav>

            {/* Right Section */}
            <div className="flex items-center gap-4">
                {/* Environment Toggle */}
                <EnvironmentToggle
                    environment={environment}
                    onToggle={setEnvironment}
                />

                {/* Notifications */}
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {notificationCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-brand rounded-full">
                            {notificationCount}
                        </span>
                    )}
                </Button>

                {/* User Menu */}
                <UserButton
                    afterSignOutUrl="/"
                    appearance={{
                        elements: {
                            avatarBox: "w-8 h-8"
                        }
                    }}
                />
            </div>
        </header>
    );
}
