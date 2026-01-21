"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Zap, Shield, Code2, Webhook, Split, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/code-block";

const features = [
  {
    icon: Zap,
    title: "60-Second Integration",
    description: "Get up and running with just a few lines of code. No complex Daraja setup required.",
  },
  {
    icon: Shield,
    title: "Secure by Default",
    description: "Bank-grade security with HTTPS-only webhooks, API key rotation, and payload signing.",
  },
  {
    icon: Code2,
    title: "Developer First",
    description: "Beautiful docs, SDKs for major languages, and an API designed for developers.",
  },
  {
    icon: Webhook,
    title: "Real-time Webhooks",
    description: "Get instant notifications for payment events with automatic retries and delivery logs.",
  },
  {
    icon: Split,
    title: "Revenue Splits",
    description: "Automatically distribute payments to multiple recipients with configurable rules.",
  },
  {
    icon: CheckCircle,
    title: "98%+ Success Rate",
    description: "Optimized infrastructure for the highest possible transaction success rates.",
  },
];

const sampleCode = `// Initiate STK Push in 3 lines
const response = await fetch('https://api.quickstk.dev/v1/stk-push', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk_live_...',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phone: '254712345678',
    amount: 1000,
    reference: 'ORDER_123'
  })
});

const { checkout_id, status } = await response.json();`;

export default function LandingPage() {
  return (
    <div className="min-h-screen animated-gradient">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-glass-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/q-logo.png"
                alt="QuickSTK"
                width={32}
                height={32}
              />
              <span className="text-xl font-bold text-brand">QuickSTK</span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/docs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Documentation
              </Link>
              <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Log In
              </Link>
              <Link href="/onboarding">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8">
            <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
            <span className="text-sm text-muted-foreground">
              Now accepting beta users
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            M-Pesa Integration,
            <br />
            <span className="text-brand">Simplified</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Build beautiful payment experiences with our developer-friendly M-Pesa STK Push API.
            No Daraja complexity, just simple endpoints and powerful features.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/onboarding">
              <Button size="xl" className="group">
                Get Started Free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/docs">
              <Button variant="ghost" size="xl">
                View Documentation
              </Button>
            </Link>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Only 1% transaction fee • Sandbox available • No monthly minimums
          </p>
        </div>
      </section>

      {/* Code Preview Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-2">
            <CodeBlock
              code={sampleCode}
              language="JavaScript"
              showCopy={true}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need to accept M-Pesa payments
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From your first test transaction to millions in production, QuickSTK scales with your business.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="glass-card p-6 group"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-brand/10 mb-4 group-hover:bg-brand/20 transition-colors">
                  <feature.icon className="h-6 w-6 text-brand" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="glass-card p-8 md:p-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-muted-foreground mb-8">
              No hidden fees, no monthly minimums. Just pay as you go.
            </p>

            <div className="flex items-end justify-center gap-1 mb-4">
              <span className="text-6xl font-bold text-brand">1%</span>
              <span className="text-lg text-muted-foreground mb-2">per transaction</span>
            </div>

            <ul className="text-left max-w-xs mx-auto space-y-3 mb-8">
              <li className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-brand" />
                Unlimited transactions
              </li>
              <li className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-brand" />
                Real-time webhooks
              </li>
              <li className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-brand" />
                Revenue splits included
              </li>
              <li className="flex items-center gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-brand" />
                Free sandbox access
              </li>
            </ul>

            <Link href="/onboarding">
              <Button size="xl">Start Building Today</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-glass-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Image
                src="/q-logo.png"
                alt="QuickSTK"
                width={24}
                height={24}
              />
              <span className="text-sm text-muted-foreground">
                © 2026 QuickSTK. All rights reserved.
              </span>
            </div>

            <div className="flex items-center gap-6">
              <Link href="/docs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Documentation
              </Link>
              <Link href="/settings" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Privacy
              </Link>
              <Link href="/settings" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
