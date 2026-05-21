"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Brain,
  Mic,
  Phone,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTenants } from "@/modules/analytics";
import { useAuth } from "@/modules/auth";
import { AgentList } from "@/modules/agents";

/* ── Provider model cards for the onboarding section ── */
const AI_MODELS = [
  { name: "GPT-4o", provider: "OpenAI", type: "llm", color: "#10a37f", icon: Brain },
  { name: "Claude Sonnet", provider: "Anthropic", type: "llm", color: "#d97706", icon: Brain },
  { name: "Gemini 1.5", provider: "Google", type: "llm", color: "#4285f4", icon: Brain },
  { name: "Groq LPU", provider: "Groq", type: "llm", color: "#7c3aed", icon: Zap },
  { name: "DeepSeek V3", provider: "DeepSeek", type: "llm", color: "#0891b2", icon: Brain },
  { name: "Mistral Large", provider: "Mistral", type: "llm", color: "#f97316", icon: Brain },
  { name: "ElevenLabs", provider: "ElevenLabs", type: "tts", color: "#6366f1", icon: Volume2 },
  { name: "Deepgram Nova", provider: "Deepgram", type: "stt", color: "#13ef95", icon: Mic },
] as const;

export default function AgentsPage() {
  const { user, isAdmin, isLoading } = useAuth();
  const tenants = useTenants({
    enabled: isAdmin && !isLoading,
    limit: 100,
  });

  // Non-admin users with a tenant — show their agents directly
  if (!isLoading && !isAdmin && user?.tenantId) {
    return (
      <div className="space-y-6">
        <AgentList tenantId={user.tenantId} />
      </div>
    );
  }

  // Admin — show per-tenant agent overview
  const tenantList = tenants.data?.tenants ?? [];

  if (!isLoading && !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-8">
        <Card className="max-w-md w-full gradient-card border-border/60 shadow-lg animate-fade-in-up">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full gradient-brand flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-xl">Workspace Access Required</CardTitle>
          </CardHeader>
          <CardContent className="text-center text-sm text-muted-foreground">
            Agents require a tenant assignment. Contact your administrator to get started.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 lg:p-8 animate-fade-in-up">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">
              Voice AI Agents
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Agents
          </h1>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Voice agents across all client workspaces, powered by leading AI providers.
          </p>
        </div>
        <Button asChild className="gradient-brand text-white hover:opacity-90 shadow-brand" size="sm">
          <Link href="/agents/templates">
            <Bot className="w-4 h-4 mr-2" />
            Agent Templates
          </Link>
        </Button>
      </div>

      {/* ── AI Model showcase ── */}
      <Card className="gradient-card border-border/60 shadow-sm overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-semibold">Available AI Models</CardTitle>
            <Badge variant="secondary" className="ml-auto text-[10px]">
              {AI_MODELS.length} Models
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {AI_MODELS.map((model) => (
              <div
                key={model.name}
                className="group flex flex-col items-center gap-2 rounded-xl border border-border/60 p-3 text-center hover-glow transition-all cursor-default"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ background: `${model.color}18`, color: model.color }}
                >
                  <model.icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground truncate">{model.name}</p>
                  <p className="text-[9px] text-muted-foreground">{model.provider}</p>
                </div>
                <Badge
                  variant="outline"
                  className="text-[8px] px-1.5 py-0"
                  style={{ borderColor: `${model.color}40`, color: model.color }}
                >
                  {model.type.toUpperCase()}
                </Badge>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Configure provider keys in{" "}
            <Link href="/providers" className="text-primary underline underline-offset-2 hover:no-underline">
              Provider Settings
            </Link>{" "}
            to use these models in your agents.
          </p>
        </CardContent>
      </Card>

      {/* ── Tenant agent grid ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Client Workspaces</h2>
          <Button asChild variant="ghost" size="sm" className="text-xs text-muted-foreground">
            <Link href="/agency/tenants">
              View all
              <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl skeleton-shimmer" style={{ animationDelay: `${i * 0.08}s` }} />
            ))}
          </div>
        ) : tenantList.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-700">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 dark:border-violet-900/40 dark:from-violet-950/20 dark:to-indigo-950/20">
              <Bot className="h-8 w-8 text-violet-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">No Workspaces Yet</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Create your first client workspace to start building voice agents.
            </p>
            <Button asChild className="mt-5 gradient-brand text-white hover:opacity-90 shadow-brand" size="sm">
              <Link href="/agency/tenants">Create Workspace</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tenantList.map((tenant) => {
              const initials = tenant.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() ?? "")
                .join("");
              return (
                <Link key={tenant.id} href={`/workspace/${tenant.id}/agents`} className="block group">
                  <Card className="gradient-card border-border/60 shadow-sm hover-lift hover-glow transition-all overflow-hidden">
                    <CardHeader className="flex flex-row items-center gap-3 pb-2">
                      <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-white font-semibold text-sm shrink-0 shadow-brand group-hover:scale-110 transition-transform">
                        {initials || "?"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <CardTitle className="text-base truncate">{tenant.name}</CardTitle>
                        <p className="text-[10px] text-muted-foreground truncate">{tenant.slug}</p>
                      </div>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between">
                      <div className="flex gap-2">
                        <Badge variant="outline" className="text-[10px] px-2">
                          {tenant.summary.agent_count} agent{tenant.summary.agent_count !== 1 ? "s" : ""}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] px-2">
                          {tenant.summary.phone_number_count} number{tenant.summary.phone_number_count !== 1 ? "s" : ""}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        Open
                        <ArrowUpRight className="w-3 h-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
