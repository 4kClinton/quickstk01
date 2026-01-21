// Brand Colors
export const BRAND_GREEN = "#00c763";
export const BRAND_GREEN_DARK = "#00a854";

// Navigation items for sidebar
export const NAV_ITEMS = [
    { name: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
    { name: "Transactions", href: "/transactions", icon: "Receipt" },
    { name: "API Keys", href: "/api-keys", icon: "Key" },
    { name: "Webhooks", href: "/webhooks", icon: "Webhook" },
    { name: "Revenue Splits", href: "/splits", icon: "Split" },
    { name: "Documentation", href: "/docs", icon: "BookOpen" },
    { name: "Settings", href: "/settings", icon: "Settings" },
] as const;

// Transaction statuses
export const TRANSACTION_STATUS = {
    SUCCESS: "success",
    PENDING: "pending",
    FAILED: "failed",
} as const;

// Webhook events
export const WEBHOOK_EVENTS = [
    "payment.success",
    "payment.failed",
    "payment.pending",
    "refund.completed",
] as const;

// Business types for onboarding
export const BUSINESS_TYPES = [
    "E-commerce",
    "Marketplace",
    "SaaS",
    "Fintech",
    "Healthcare",
    "Education",
    "Other",
] as const;

// Sample data removed for production readiness
// Real data will be fetched from Convex
