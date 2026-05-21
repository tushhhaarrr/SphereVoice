"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    Bot,
    Brain,
    CheckCircle2,
    Megaphone,
    Mic,
    Phone,
    PhoneCall,
    Sparkles,
    TrendingUp,
    Users,
    Volume2,
    Workflow,
    Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTenantReadinessStage, useTenants } from "@/modules/analytics";
import type { TenantRecord } from "@/modules/analytics";
import { useAuth } from "@/modules/auth";

/* ── Provider health summary (demo data until backend returns real) ── */
const PROVIDER_CATEGORIES = [
    { label: "Language Model", icon: Brain, key: "llm", color: "provider-openai" },
    { label: "Speech-to-Text", icon: Mic, key: "stt", color: "provider-deepgram" },
    { label: "Text-to-Speech", icon: Volume2, key: "tts", color: "provider-elevenlabs" },
    { label: "Telephony", icon: Phone, key: "telephony", color: "provider-twilio" },
] as const;

/* ── Quick actions for non-admin workspace view ───────────────────── */
const QUICK_ACTIONS = [
    { href: "/agents", icon: Bot, title: "Agents", description: "Build & manage voice agents", badge: undefined },
    { href: "/campaigns", icon: Megaphone, title: "Campaigns", description: "Run outbound call campaigns", badge: "New" },
    { href: "/phone-numbers", icon: Phone, title: "Phone Numbers", description: "Provision & manage DIDs", badge: undefined },
    { href: "/calls", icon: PhoneCall, title: "Call Logs", description: "Inspect all voice sessions", badge: undefined },
    { href: "/knowledge-base", icon: Brain, title: "Knowledge Base", description: "Upload & manage your docs", badge: undefined },
    { href: "/providers", icon: Sparkles, title: "Integrations", description: "Connect your AI providers", badge: undefined },
];

/* ══════════════════════════════════════════════════════════════════ */

export default function DashboardPage() {
    const { user, isAdmin, isLoading } = useAuth();
    const tenants = useTenants({
        enabled: isAdmin && !isLoading,
        limit: 100,
    });

    const portfolio = useMemo(() => {
        const items = (tenants.data?.tenants ?? []).map((tenant) => ({
            tenant,
            readiness: getTenantReadinessStage(tenant),
        }));
        const needsAgent  = items.filter((i) => i.readiness.key === "needs-agent");
        const needsNumber = items.filter((i) => i.readiness.key === "needs-number");
        const ready       = items.filter((i) => i.readiness.key === "ready");
        return {
            items,
            needsAgent,
            needsNumber,
            ready,
            totalAgents: items.reduce((s, i) => s + i.tenant.summary.agent_count, 0),
        };
    }, [tenants.data]);

    /* ── Non-admin: workspace quick-launch ── */
    if (!isLoading && !isAdmin && user?.tenantId) {
        return (
            <div className="space-y-8 p-6 lg:p-8 animate-fade-in-up">
                {/* Hero greeting */}
                <div className="relative overflow-hidden rounded-2xl p-8 gradient-brand shadow-brand">
                    <div className="absolute inset-0 grid-overlay opacity-30" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="glow-dot" />
                            <span className="text-xs font-medium text-white/70 uppercase tracking-widest">
                                Workspace Active
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">
                            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋
                        </h1>
                        <p className="mt-2 text-white/70 text-sm max-w-md">
                            Your voice AI workspace is ready. Jump into any section below to get started.
                        </p>
                    </div>
                    {/* Decorative orb */}
                    <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/5 blur-3xl pointer-events-none" />
                    <div className="absolute -right-4 -bottom-8 w-40 h-40 rounded-full bg-white/8 blur-2xl pointer-events-none" />
                </div>

                {/* Quick action grid */}
                <div>
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4">
                        Quick Actions
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {QUICK_ACTIONS.map((action) => (
                            <QuickActionCard key={action.href} {...action} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    /* ── No tenant assigned ── */
    if (!isLoading && !isAdmin) {
        return (
            <div className="flex items-center justify-center min-h-[60vh] p-8">
                <Card className="max-w-md w-full gradient-card border-border/60 shadow-lg animate-fade-in-up">
                    <CardHeader className="text-center">
                        <div className="mx-auto mb-4 w-12 h-12 rounded-full gradient-brand flex items-center justify-center">
                            <Users className="w-5 h-5 text-white" />
                        </div>
                        <CardTitle className="text-xl">Workspace Access Required</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center text-sm text-muted-foreground">
                        You need a workspace assignment to access the dashboard.
                        Contact your administrator to get started.
                    </CardContent>
                </Card>
            </div>
        );
    }

    /* ── Admin: portfolio command center ── */
    return (
        <div className="space-y-8 p-6 lg:p-8 animate-fade-in-up">

            {/* Hero header */}
            <div className="relative overflow-hidden rounded-2xl p-8 gradient-brand shadow-brand">
                <div className="absolute inset-0 grid-overlay opacity-20" />
                <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="glow-dot" />
                            <span className="text-xs font-medium text-white/70 uppercase tracking-widest">
                                Agency Command Center
                            </span>
                        </div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">
                            Portfolio Overview
                        </h1>
                        <p className="text-white/70 text-sm max-w-xl">
                            Monitor all client workspaces, track setup progress, and jump into
                            any tenant in one click.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                        <Button asChild variant="secondary" size="sm" className="bg-white/15 text-white border-white/20 hover:bg-white/25">
                            <Link href="/agency/tenants">
                                <Users className="w-4 h-4 mr-2" />
                                Tenant Directory
                            </Link>
                        </Button>
                        <Button asChild variant="secondary" size="sm" className="bg-white/10 text-white border-white/15 hover:bg-white/20">
                            <Link href="/agency/onboarding">
                                Onboarding Queue
                            </Link>
                        </Button>
                    </div>
                </div>
                <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-white/5 blur-3xl pointer-events-none animate-spin-slow" />
            </div>

            {/* Portfolio stats */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <PortfolioStatCard
                    title="Needs Agent Setup"
                    value={portfolio.needsAgent.length}
                    detail="Clients with no configured agent"
                    icon={Workflow}
                    color="oklch(0.65 0.20 280)"
                    isLoading={tenants.isLoading}
                />
                <PortfolioStatCard
                    title="Needs Phone Number"
                    value={portfolio.needsNumber.length}
                    detail="Ready for telephony provisioning"
                    icon={PhoneCall}
                    color="oklch(0.62 0.22 12)"
                    isLoading={tenants.isLoading}
                />
                <PortfolioStatCard
                    title="Ready / Live"
                    value={portfolio.ready.length}
                    detail="Core setup complete"
                    icon={CheckCircle2}
                    color="oklch(0.70 0.18 160)"
                    isLoading={tenants.isLoading}
                />
                <PortfolioStatCard
                    title="Total Agents"
                    value={portfolio.totalAgents}
                    detail="Across all workspaces"
                    icon={Bot}
                    color="oklch(0.64 0.18 255)"
                    isLoading={tenants.isLoading}
                />
            </div>

            {/* Provider health bar */}
            <ProviderHealthBar />

            {/* Client roster */}
            <Card className="gradient-card border-border/60 shadow-md">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-semibold">Client Workspace Status</CardTitle>
                        <Button asChild variant="ghost" size="sm" className="text-xs text-muted-foreground">
                            <Link href="/agency/tenants">
                                View all
                                <ArrowRight className="w-3 h-3 ml-1" />
                            </Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    {tenants.isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-20 rounded-xl skeleton-shimmer"
                                    style={{ animationDelay: `${i * 0.1}s` }}
                                />
                            ))}
                        </div>
                    ) : portfolio.items.length === 0 ? (
                        <div className="py-12 text-center">
                            <Users className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
                            <p className="text-sm text-muted-foreground">No tenants yet. Create your first client workspace.</p>
                            <Button asChild className="mt-4 gradient-brand text-white hover:opacity-90 shadow-brand" size="sm">
                                <Link href="/agency/tenants">Create Workspace</Link>
                            </Button>
                        </div>
                    ) : (
                        portfolio.items
                            .slice()
                            .sort((a, b) => a.readiness.priority - b.readiness.priority)
                            .map(({ tenant, readiness }) => (
                                <TenantStatusRow
                                    key={tenant.id}
                                    tenant={tenant}
                                    label={readiness.label}
                                    detail={readiness.detail}
                                    href={`/workspace/${tenant.id}/agents`}
                                />
                            ))
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

/* ── Portfolio Stat Card ──────────────────────────────────────────── */

function PortfolioStatCard({
    title,
    value,
    detail,
    icon: Icon,
    color,
    isLoading,
}: {
    title: string;
    value: number;
    detail: string;
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
    color: string;
    isLoading?: boolean;
}) {
    return (
        <Card className="gradient-card border-border/60 shadow-sm hover-lift group overflow-hidden">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {title}
                </CardTitle>
                <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
                    style={{ background: `${color}22`, color }}
                >
                    <Icon className="w-4 h-4" />
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="h-9 w-16 rounded skeleton-shimmer" />
                ) : (
                    <div className="text-4xl font-bold stat-number tracking-tight" style={{ color }}>
                        {value}
                    </div>
                )}
                <p className="mt-1.5 text-xs text-muted-foreground">{detail}</p>
            </CardContent>
        </Card>
    );
}

/* ── Provider Health Bar ──────────────────────────────────────────── */

function ProviderHealthBar() {
    /* Try to use live capability data */
    let capabilities: Array<{ id: string; name: string; type: string; is_active: boolean }> = [];
    let isDemo = true;

    try {
        const { useProviderCapabilities } = require("@/modules/providers/hooks/use-capabilities");
        const { data } = useProviderCapabilities();
        if (data && Array.isArray(data)) {
            capabilities = data;
            isDemo = capabilities.every(
                (c) => c.id.startsWith("demo-") || !c.is_active
            );
        }
    } catch {
        // Fallback — hook not available
    }

    const categoryCounts = PROVIDER_CATEGORIES.map((cat) => {
        const catKey = cat.key === "tts" ? "voice" : cat.key;
        const matching = capabilities.filter((c) => c.type === catKey);
        const active = matching.filter((c) => c.is_active && !c.id.startsWith("demo-"));
        return { ...cat, total: matching.length, active: active.length };
    });

    return (
        <Card className="gradient-card border-border/60 shadow-sm">
            <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    <CardTitle className="text-sm font-semibold">Platform Integrations</CardTitle>
                    <Badge variant="secondary" className={`ml-auto text-[10px] ${isDemo ? "" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400"}`}>
                        {isDemo ? "Demo Mode" : "Live"}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {categoryCounts.map((cat) => (
                        <div
                            key={cat.key}
                            className="flex flex-col gap-2 rounded-xl border border-border/60 p-3 hover-glow transition-all cursor-default"
                        >
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center">
                                    <cat.icon className="w-3.5 h-3.5 text-muted-foreground" />
                                </div>
                                <span className="text-xs font-medium truncate">{cat.label}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${cat.active > 0 ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]" : "bg-amber-400 animate-pulse"}`} />
                                <span className="text-[10px] text-muted-foreground">
                                    {cat.active > 0 ? `${cat.active} live` : "Demo key"}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-[11px] text-muted-foreground">
                    {isDemo ? (
                        <>
                            Add real API keys in{" "}
                            <Link href="/providers" className="text-primary underline underline-offset-2 hover:no-underline">
                                Provider Settings
                            </Link>{" "}
                            to activate live integrations.
                        </>
                    ) : (
                        <>
                            Manage provider keys in{" "}
                            <Link href="/providers" className="text-primary underline underline-offset-2 hover:no-underline">
                                Provider Settings
                            </Link>.
                        </>
                    )}
                </p>
            </CardContent>
        </Card>
    );
}

/* ── Tenant Status Row ────────────────────────────────────────────── */

function TenantStatusRow({
    tenant,
    label,
    detail,
    href,
}: {
    tenant: TenantRecord;
    label: string;
    detail: string;
    href: string;
}) {
    const initials = tenant.name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("");

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-border/60 p-4 lg:flex-row lg:items-center lg:justify-between hover-lift group gradient-card">
            <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-white font-semibold text-sm shrink-0 shadow-brand">
                    {initials || "?"}
                </div>
                <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{tenant.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{tenant.slug}</p>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 ml-13 lg:ml-0">
                <Badge variant="outline" className="text-[10px] px-2">
                    {label}
                </Badge>
                <span className="text-[10px] text-muted-foreground border border-border/60 rounded-full px-2 py-0.5">
                    {tenant.summary.user_count} user{tenant.summary.user_count !== 1 ? "s" : ""}
                </span>
                <span className="text-[10px] text-muted-foreground border border-border/60 rounded-full px-2 py-0.5">
                    {tenant.summary.agent_count} agent{tenant.summary.agent_count !== 1 ? "s" : ""}
                </span>
                <span className="text-[10px] text-muted-foreground border border-border/60 rounded-full px-2 py-0.5">
                    {tenant.summary.phone_number_count} number{tenant.summary.phone_number_count !== 1 ? "s" : ""}
                </span>
            </div>
            <Button
                asChild
                variant="ghost"
                size="sm"
                className="shrink-0 group-hover:bg-primary/10 group-hover:text-primary transition-colors"
            >
                <Link href={href} className="flex items-center gap-1.5">
                    Open Workspace
                    <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            </Button>
        </div>
    );
}

/* ── Quick Action Card ────────────────────────────────────────────── */

function QuickActionCard({
    href,
    icon: Icon,
    title,
    description,
    badge,
}: {
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
    badge?: string;
}) {
    return (
        <Link href={href} className="block group">
            <Card className="gradient-card border-border/60 shadow-sm hover-lift hover-glow transition-all">
                <CardHeader className="pb-2 flex flex-row items-start justify-between">
                    <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-brand group-hover:scale-110 transition-transform">
                        <Icon className="w-4 h-4 text-white" />
                    </div>
                    {badge && (
                        <Badge className="text-[10px] gradient-brand text-white border-0 shadow-sm">
                            {badge}
                        </Badge>
                    )}
                </CardHeader>
                <CardContent>
                    <p className="font-semibold text-foreground text-sm">{title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                    <div className="mt-3 flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        Open
                        <ArrowRight className="w-3 h-3" />
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}
