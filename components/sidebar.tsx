"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Receipt,
    Key,
    Webhook,
    Split,
    BookOpen,
    Settings,
    ChevronLeft,
    ChevronRight,
    Sun,
    Moon,
    Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EnvironmentBadge } from "@/components/environment-toggle";
import { useTheme } from "@/hooks/use-theme";

const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Transactions", href: "/transactions", icon: Receipt },
    { name: "API Keys", href: "/api-keys", icon: Key },
    { name: "Webhooks", href: "/webhooks", icon: Webhook },
    { name: "Revenue Splits", href: "/splits", icon: Split },
    { name: "Documentation", href: "/docs", icon: BookOpen },
    { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
    className?: string;
}

export function Sidebar({ className }: SidebarProps) {
    const [collapsed, setCollapsed] = React.useState(false);
    const [environment, setEnvironment] = React.useState<"sandbox" | "live">("sandbox");
    const pathname = usePathname();
    const { theme, setTheme, resolvedTheme } = useTheme();

    const toggleTheme = () => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
    };

    return (
        <aside
            className={cn(
                "flex flex-col h-screen bg-card border-r border-border transition-all duration-300",
                collapsed ? "w-[72px]" : "w-64",
                className
            )}
        >
            {/* Logo Area */}
            <div className="flex items-center justify-between h-16 px-4 border-b border-border">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <Image
                        src="/q-logo.png"
                        alt="QuickSTK"
                        width={32}
                        height={32}
                        className="flex-shrink-0"
                    />
                    {!collapsed && (
                        <span className="text-lg font-bold text-brand tracking-tight">
                            QuickSTK
                        </span>
                    )}
                </Link>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setCollapsed(!collapsed)}
                    className="h-8 w-8"
                >
                    {collapsed ? (
                        <ChevronRight className="h-4 w-4" />
                    ) : (
                        <ChevronLeft className="h-4 w-4" />
                    )}
                </Button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-brand/10 text-brand border border-brand/20"
                                    : "text-muted-foreground hover:text-foreground hover:bg-accent",
                                collapsed && "justify-center px-2"
                            )}
                            title={collapsed ? item.name : undefined}
                        >
                            <Icon className={cn("h-5 w-5 flex-shrink-0", isActive && "text-brand")} />
                            {!collapsed && <span>{item.name}</span>}
                        </Link>
                    );
                })}

                {/* Admin link (conditionally shown) */}
                <Link
                    href="/admin"
                    className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                        pathname === "/admin"
                            ? "bg-brand/10 text-brand border border-brand/20"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent",
                        collapsed && "justify-center px-2"
                    )}
                    title={collapsed ? "Admin" : undefined}
                >
                    <Shield className={cn("h-5 w-5 flex-shrink-0", pathname === "/admin" && "text-brand")} />
                    {!collapsed && <span>Admin</span>}
                </Link>
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-border space-y-3">
                {/* Environment Badge */}
                <div className={cn("flex", collapsed ? "justify-center" : "justify-start")}>
                    <EnvironmentBadge environment={environment} />
                </div>

                {/* Theme Toggle */}
                <div className={cn("flex", collapsed ? "justify-center" : "justify-start")}>
                    <Button
                        variant="ghost"
                        size={collapsed ? "icon" : "sm"}
                        onClick={toggleTheme}
                        className={cn(!collapsed && "w-full justify-start gap-2")}
                    >
                        {resolvedTheme === "dark" ? (
                            <Sun className="h-4 w-4" />
                        ) : (
                            <Moon className="h-4 w-4" />
                        )}
                        {!collapsed && (
                            <span>{resolvedTheme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                        )}
                    </Button>
                </div>
            </div>
        </aside>
    );
}
