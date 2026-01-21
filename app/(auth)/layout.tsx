import Image from "next/image";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex">
            {/* Left side - Branding (hidden on mobile) */}
            <div className="hidden lg:flex lg:w-1/2 relative animated-gradient">
                <div className="absolute inset-0 glass" />
                <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
                    <div className="flex items-center gap-3 mb-8">
                        <Image
                            src="/q-logo.png"
                            alt="QuickSTK"
                            width={48}
                            height={48}
                        />
                        <span className="text-3xl font-bold text-brand">QuickSTK</span>
                    </div>

                    <h2 className="text-2xl font-semibold text-center mb-4">
                        M-Pesa Integration, Simplified
                    </h2>
                    <p className="text-muted-foreground text-center max-w-md mb-12">
                        Join thousands of developers building beautiful payment experiences with our M-Pesa API.
                    </p>

                    {/* Testimonials */}
                    <div className="glass-card p-6 max-w-md">
                        <p className="text-sm italic mb-4">
                            "QuickSTK reduced our M-Pesa integration time from weeks to hours.
                            Best developer experience I've had with any payment API."
                        </p>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-brand/20 flex items-center justify-center text-brand font-semibold">
                                JK
                            </div>
                            <div>
                                <p className="text-sm font-medium">James Kariuki</p>
                                <p className="text-xs text-muted-foreground">CTO, TechStartup Kenya</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
                {children}
            </div>
        </div>
    );
}
