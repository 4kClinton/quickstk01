import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPhone(phone: string): string {
  // Mask phone number: 254XXXXXXX78 -> 254XXX...X78
  if (phone.length >= 10) {
    return `${phone.slice(0, 6)}...${phone.slice(-3)}`;
  }
  return phone;
}

export function formatRelativeTime(date: Date | string): string {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  
  return d.toLocaleDateString("en-KE", {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export function generateCheckoutId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `ws_CO${timestamp}${random}`.toUpperCase();
}

export function generateApiKey(type: "pk" | "sk", environment: "sandbox" | "live"): string {
  const prefix = `${type}_${environment}_`;
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let key = prefix;
  for (let i = 0; i < 32; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}

export function maskApiKey(key: string, reveal: boolean = false): string {
  if (reveal) return key;
  const prefix = key.split("_").slice(0, 2).join("_") + "_";
  return prefix + "•".repeat(32);
}

export function validateKenyanPhone(phone: string): boolean {
  // Kenyan phone: 254XXXXXXXXX (12 digits)
  const regex = /^254[17]\d{8}$/;
  return regex.test(phone);
}
