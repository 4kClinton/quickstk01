import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/hooks/use-theme";
import { ConvexClientProvider } from "@/components/convex-provider";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QuickSTK - M-Pesa Integration, Simplified",
  description: "Build beautiful payment experiences with our developer-friendly M-Pesa STK Push API. No Daraja complexity, just simple endpoints and powerful features.",
  keywords: ["M-Pesa", "STK Push", "Payment API", "Kenya", "Fintech", "Developer API"],
  authors: [{ name: "QuickSTK" }],
  openGraph: {
    title: "QuickSTK - M-Pesa Integration, Simplified",
    description: "Build beautiful payment experiences with our developer-friendly M-Pesa STK Push API.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <ConvexClientProvider>
            <ThemeProvider>
              {children}
              <Toaster />
            </ThemeProvider>
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
