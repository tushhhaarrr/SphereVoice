/**
 * Login page — /login
 *
 * Premium full-screen login with brand gradient background,
 * glassmorphism card, and animated decorative elements.
 */

import type { Metadata } from "next";
import { LoginForm } from "@/modules/auth";

export const metadata: Metadata = {
    title: "Sign In — SphereVoice",
    description: "Sign in to your SphereVoice account to manage your voice AI agents.",
};

export default function LoginPage() {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
            {/* Animated background orbs */}
            <div className="pointer-events-none absolute inset-0">
                <div
                    className="absolute -left-32 -top-32 h-96 w-96 rounded-full blur-3xl opacity-30"
                    style={{ background: "var(--gradient-brand)" }}
                />
                <div
                    className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full blur-3xl opacity-20"
                    style={{ background: "oklch(0.60 0.25 295)" }}
                />
                <div
                    className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl opacity-10"
                    style={{ background: "oklch(0.55 0.22 250)" }}
                />
            </div>

            {/* Grid overlay */}
            <div className="pointer-events-none absolute inset-0 grid-overlay opacity-40" />

            {/* Login card */}
            <div className="relative z-10 w-full max-w-sm px-4 animate-fade-in-up">
                {/* Brand mark */}
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-brand shadow-brand">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-7 w-7 text-white"
                        >
                            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                            <line x1="12" x2="12" y1="19" y2="22" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight gradient-brand-text">
                        SphereVoice
                    </h1>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Voice AI Platform · Sign in to continue
                    </p>
                </div>

                {/* Form container with glass effect */}
                <div className="glass rounded-2xl p-6 shadow-lg border-border/40">
                    <LoginForm />
                </div>

                {/* Footer */}
                <p className="mt-6 text-center text-[11px] text-muted-foreground/60">
                    Protected by enterprise-grade encryption.
                    <br />
                    © 2025 SphereVoice. All rights reserved.
                </p>
            </div>
        </div>
    );
}
