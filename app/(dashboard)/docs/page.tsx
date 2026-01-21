"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Sparkles, Book, Code, Zap, Terminal, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/glass-card";
import { CodeBlock } from "@/components/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const navItems = [
    {
        title: "Getting Started",
        items: [
            { name: "Quick Start", href: "#quick-start" },
            { name: "Authentication", href: "#authentication" },
            { name: "Environments", href: "#environments" },
        ],
    },
    {
        title: "API Reference",
        items: [
            { name: "Initiate STK Push", href: "#stk-push" },
            { name: "Check Status", href: "#check-status" },
            { name: "Webhooks", href: "#webhooks" },
            { name: "Revenue Splits", href: "#splits" },
        ],
    },
    {
        title: "SDKs & Libraries",
        items: [
            { name: "Node.js", href: "#nodejs" },
            { name: "Python", href: "#python" },
            { name: "PHP", href: "#php" },
            { name: "cURL Examples", href: "#curl" },
        ],
    },
    {
        title: "Guides",
        items: [
            { name: "Error Handling", href: "#errors" },
            { name: "Testing & Debugging", href: "#testing" },
            { name: "Going Live Checklist", href: "#go-live" },
        ],
    },
];

const stkPushNodeExample = `const response = await fetch('https://api.quickstk.dev/v1/stk-push', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk_live_your_secret_key',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phone: '254712345678',
    amount: 1000,
    reference: 'ORDER_123',
    callback_url: 'https://your-domain.com/webhook', // optional
    metadata: { // optional
      customer_id: 'cust_123',
      product: 'Premium Plan'
    }
  })
});

const data = await response.json();
console.log(data);`;

const stkPushPythonExample = `import requests

response = requests.post(
    'https://api.quickstk.dev/v1/stk-push',
    headers={
        'Authorization': 'Bearer sk_live_your_secret_key',
        'Content-Type': 'application/json'
    },
    json={
        'phone': '254712345678',
        'amount': 1000,
        'reference': 'ORDER_123'
    }
)

data = response.json()
print(data)`;

const stkPushCurlExample = `curl -X POST https://api.quickstk.dev/v1/stk-push \\
  -H "Authorization: Bearer sk_live_your_secret_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "phone": "254712345678",
    "amount": 1000,
    "reference": "ORDER_123"
  }'`;

const responseExample = `{
  "success": true,
  "checkout_id": "ws_CO1705234567ABC",
  "message": "STK Push initiated successfully"
}`;

export default function DocsPage() {
    const [selectedLanguage, setSelectedLanguage] = useState("nodejs");

    return (
        <div className="flex gap-6 -mx-6 -my-6 min-h-[calc(100vh-4rem)]">
            {/* Left Sidebar - Navigation */}
            <aside className="w-64 border-r border-border p-6 hidden lg:block overflow-y-auto">
                <nav className="space-y-6">
                    {navItems.map((section) => (
                        <div key={section.title}>
                            <h4 className="font-semibold text-sm mb-2">{section.title}</h4>
                            <ul className="space-y-1">
                                {section.items.map((item) => (
                                    <li key={item.name}>
                                        <Link
                                            href={item.href}
                                            className="block text-sm text-muted-foreground hover:text-foreground py-1 transition-colors"
                                        >
                                            {item.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 overflow-y-auto max-w-4xl">
                <div className="space-y-12">
                    {/* Header */}
                    <div>
                        <h1 className="text-3xl font-bold mb-4">API Documentation</h1>
                        <p className="text-lg text-muted-foreground">
                            Everything you need to integrate QuickSTK into your application.
                        </p>
                    </div>

                    {/* Quick Start */}
                    <section id="quick-start">
                        <h2 className="text-2xl font-bold mb-4">Quick Start</h2>
                        <p className="text-muted-foreground mb-4">
                            Get up and running with QuickSTK in under 60 seconds. Here's how to initiate
                            your first STK Push payment.
                        </p>
                        <ol className="list-decimal list-inside space-y-2 mb-6 text-sm">
                            <li>Sign up and complete onboarding to get your API keys</li>
                            <li>Store your secret key in environment variables</li>
                            <li>Make your first API call using the example below</li>
                            <li>Configure webhooks to receive payment notifications</li>
                        </ol>
                    </section>

                    {/* STK Push Endpoint */}
                    <section id="stk-push">
                        <h2 className="text-2xl font-bold mb-4">Initiate STK Push</h2>

                        {/* Endpoint Badge */}
                        <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-secondary">
                            <span className="px-2 py-1 rounded bg-brand text-brand-foreground text-xs font-bold">
                                POST
                            </span>
                            <code className="text-sm font-mono">https://api.quickstk.dev/v1/stk-push</code>
                        </div>

                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-sm text-muted-foreground">Requires:</span>
                            <span className="px-2 py-0.5 rounded bg-error/10 text-error text-xs font-medium">
                                Secret Key
                            </span>
                        </div>

                        {/* Parameters Table */}
                        <GlassCard className="mb-6">
                            <h3 className="font-semibold mb-4">Request Body</h3>
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                            Parameter
                                        </th>
                                        <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                            Type
                                        </th>
                                        <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                            Required
                                        </th>
                                        <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                            Description
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-brand">phone</td>
                                        <td className="py-3 text-muted-foreground">string</td>
                                        <td className="py-3">
                                            <span className="px-2 py-0.5 rounded bg-success/10 text-success text-xs">
                                                Yes
                                            </span>
                                        </td>
                                        <td className="py-3 text-muted-foreground">
                                            Customer phone (254XXXXXXXXX)
                                        </td>
                                    </tr>
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-brand">amount</td>
                                        <td className="py-3 text-muted-foreground">integer</td>
                                        <td className="py-3">
                                            <span className="px-2 py-0.5 rounded bg-success/10 text-success text-xs">
                                                Yes
                                            </span>
                                        </td>
                                        <td className="py-3 text-muted-foreground">Amount in KES</td>
                                    </tr>
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-brand">reference</td>
                                        <td className="py-3 text-muted-foreground">string</td>
                                        <td className="py-3">
                                            <span className="px-2 py-0.5 rounded bg-success/10 text-success text-xs">
                                                Yes
                                            </span>
                                        </td>
                                        <td className="py-3 text-muted-foreground">
                                            Your unique reference
                                        </td>
                                    </tr>
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-brand">callback_url</td>
                                        <td className="py-3 text-muted-foreground">string</td>
                                        <td className="py-3">
                                            <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs">
                                                No
                                            </span>
                                        </td>
                                        <td className="py-3 text-muted-foreground">
                                            Override default webhook
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="py-3 font-mono text-brand">metadata</td>
                                        <td className="py-3 text-muted-foreground">object</td>
                                        <td className="py-3">
                                            <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs">
                                                No
                                            </span>
                                        </td>
                                        <td className="py-3 text-muted-foreground">
                                            Custom key-value data
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </GlassCard>

                        {/* Code Examples */}
                        <div className="mb-6">
                            <Tabs value={selectedLanguage} onValueChange={setSelectedLanguage}>
                                <TabsList>
                                    <TabsTrigger value="nodejs">Node.js</TabsTrigger>
                                    <TabsTrigger value="python">Python</TabsTrigger>
                                    <TabsTrigger value="curl">cURL</TabsTrigger>
                                </TabsList>

                                <div className="mt-4">
                                    <TabsContent value="nodejs">
                                        <CodeBlock code={stkPushNodeExample} language="JavaScript" />
                                    </TabsContent>
                                    <TabsContent value="python">
                                        <CodeBlock code={stkPushPythonExample} language="Python" />
                                    </TabsContent>
                                    <TabsContent value="curl">
                                        <CodeBlock code={stkPushCurlExample} language="Bash" />
                                    </TabsContent>
                                </div>
                            </Tabs>
                        </div>

                        {/* Response Example */}
                        <GlassCard>
                            <h3 className="font-semibold mb-4">Response</h3>
                            <CodeBlock code={responseExample} language="JSON" />
                        </GlassCard>
                    </section>

                    {/* Error Codes */}
                    <section id="errors">
                        <h2 className="text-2xl font-bold mb-4">Error Handling</h2>
                        <p className="text-muted-foreground mb-4">
                            QuickSTK uses conventional HTTP response codes to indicate the success
                            or failure of API requests.
                        </p>
                        <GlassCard>
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                            Code
                                        </th>
                                        <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase">
                                            Description
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-success">200</td>
                                        <td className="py-3 text-muted-foreground">Success</td>
                                    </tr>
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-warning">400</td>
                                        <td className="py-3 text-muted-foreground">Bad Request - Invalid parameters</td>
                                    </tr>
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-error">401</td>
                                        <td className="py-3 text-muted-foreground">Unauthorized - Invalid API key</td>
                                    </tr>
                                    <tr className="border-b border-border/50">
                                        <td className="py-3 font-mono text-error">429</td>
                                        <td className="py-3 text-muted-foreground">Too Many Requests - Rate limited</td>
                                    </tr>
                                    <tr>
                                        <td className="py-3 font-mono text-error">500</td>
                                        <td className="py-3 text-muted-foreground">Server Error</td>
                                    </tr>
                                </tbody>
                            </table>
                        </GlassCard>
                    </section>
                </div>
            </main>

            {/* AI Assistant Button */}
            <Button
                className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg"
                size="icon"
            >
                <Sparkles className="h-6 w-6" />
            </Button>
        </div>
    );
}
