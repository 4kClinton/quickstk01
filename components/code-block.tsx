"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CodeBlockProps {
    code: string;
    language?: string;
    showCopy?: boolean;
    showLanguage?: boolean;
    className?: string;
}

export function CodeBlock({
    code,
    language = "javascript",
    showCopy = true,
    showLanguage = true,
    className,
}: CodeBlockProps) {
    const [copied, setCopied] = React.useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={cn("relative group rounded-xl overflow-hidden", className)}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-secondary/50 border-b border-border">
                {showLanguage && (
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        {language}
                    </span>
                )}
                {showCopy && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopy}
                        className="h-7 px-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        {copied ? (
                            <>
                                <Check className="h-3.5 w-3.5 mr-1 text-success" />
                                <span className="text-xs">Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy className="h-3.5 w-3.5 mr-1" />
                                <span className="text-xs">Copy</span>
                            </>
                        )}
                    </Button>
                )}
            </div>

            {/* Code content */}
            <div className="code-block bg-secondary">
                <pre className="text-sm leading-relaxed overflow-x-auto">
                    <code className="font-mono">{code}</code>
                </pre>
            </div>
        </div>
    );
}

// Inline code component
interface InlineCodeProps {
    children: React.ReactNode;
    className?: string;
}

export function InlineCode({ children, className }: InlineCodeProps) {
    return (
        <code
            className={cn(
                "relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
                className
            )}
        >
            {children}
        </code>
    );
}
