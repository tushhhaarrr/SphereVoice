"use client";

/**
 * Global Integrations page — enterprise overview of all platform integrations.
 *
 * CRM connect/disconnect/settings are only available inside
 * /workspace/[tenantId]/integrations because tokens are per-tenant.
 */

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Globe,
  Puzzle,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

// ── Integration definitions ──────────────────────────────────────────────

interface Integration {
  id: string;
  name: string;
  description: string;
  category: "crm" | "communication" | "productivity" | "automation";
  status: "available" | "coming-soon" | "beta";
  color: string;
  bgColor: string;
  borderColor: string;
  logo: string; // emoji or letter fallback
  features: string[];
}

const INTEGRATIONS: Integration[] = [
  {
    id: "zoho-crm",
    name: "Zoho CRM",
    description: "Sync contacts, deals, and call logs with Zoho CRM. Auto-log voice interactions.",
    category: "crm",
    status: "available",
    color: "#dc2626",
    bgColor: "oklch(0.97 0.03 25)",
    borderColor: "oklch(0.75 0.15 25 / 0.3)",
    logo: "Z",
    features: ["Contact sync", "Call logging", "Deal updates", "Webhook triggers"],
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description: "Connect your HubSpot CRM to log calls, update contacts, and trigger workflows.",
    category: "crm",
    status: "coming-soon",
    color: "#ff7a59",
    bgColor: "oklch(0.97 0.04 40)",
    borderColor: "oklch(0.78 0.15 40 / 0.3)",
    logo: "H",
    features: ["Contact sync", "Pipeline updates", "Activity logging", "Sequences"],
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Enterprise-grade Salesforce integration with bi-directional data sync.",
    category: "crm",
    status: "coming-soon",
    color: "#00a1e0",
    bgColor: "oklch(0.96 0.04 220)",
    borderColor: "oklch(0.68 0.18 220 / 0.3)",
    logo: "S",
    features: ["Lead management", "Opportunity tracking", "Custom objects", "Reports"],
  },
  {
    id: "slack",
    name: "Slack",
    description: "Get real-time call notifications, summaries, and alerts in your Slack workspace.",
    category: "communication",
    status: "coming-soon",
    color: "#4a154b",
    bgColor: "oklch(0.95 0.04 320)",
    borderColor: "oklch(0.55 0.20 320 / 0.3)",
    logo: "S",
    features: ["Call alerts", "Summary posts", "Status updates", "Slash commands"],
  },
  {
    id: "discord",
    name: "Discord",
    description: "Forward call summaries and alerts to Discord channels for team monitoring.",
    category: "communication",
    status: "coming-soon",
    color: "#5865f2",
    bgColor: "oklch(0.95 0.04 265)",
    borderColor: "oklch(0.65 0.22 265 / 0.3)",
    logo: "D",
    features: ["Webhook alerts", "Call summaries", "Bot commands", "Channel routing"],
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    description: "Schedule follow-ups and meetings directly from voice conversations.",
    category: "productivity",
    status: "coming-soon",
    color: "#4285f4",
    bgColor: "oklch(0.96 0.03 250)",
    borderColor: "oklch(0.65 0.18 250 / 0.3)",
    logo: "G",
    features: ["Meeting scheduling", "Availability check", "Reminders", "Event sync"],
  },
  {
    id: "notion",
    name: "Notion",
    description: "Push call summaries, action items, and transcripts to Notion databases.",
    category: "productivity",
    status: "coming-soon",
    color: "#000000",
    bgColor: "oklch(0.96 0.005 265)",
    borderColor: "oklch(0.80 0.01 265 / 0.3)",
    logo: "N",
    features: ["Database sync", "Page creation", "Action items", "Transcript push"],
  },
  {
    id: "zapier",
    name: "Zapier",
    description: "Connect SphereVoice to 5,000+ apps with Zapier webhook triggers.",
    category: "automation",
    status: "coming-soon",
    color: "#ff4a00",
    bgColor: "oklch(0.97 0.05 35)",
    borderColor: "oklch(0.72 0.20 35 / 0.3)",
    logo: "Z",
    features: ["Webhook triggers", "5000+ apps", "Multi-step zaps", "Filters"],
  },
];

const CATEGORY_LABELS: Record<string, string> = {
  crm: "CRM",
  communication: "Communication",
  productivity: "Productivity",
  automation: "Automation",
};

type FilterCategory = "all" | "crm" | "communication" | "productivity" | "automation";

// ── Page Component ──────────────────────────────────────────────────────

export default function IntegrationsGlobalPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterCategory>("all");

  const filtered = INTEGRATIONS.filter((i) => {
    const matchesSearch = i.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || i.category === filter;
    return matchesSearch && matchesFilter;
  });

  const available = INTEGRATIONS.filter((i) => i.status === "available").length;

  return (
    <div className="space-y-8 p-6 lg:p-8 animate-fade-in-up">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">
              Platform Ecosystem
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Integrations
          </h1>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Connect your CRM, communication tools, and automation platforms to power your voice AI workflows.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-r border-slate-200 pr-3 dark:border-slate-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]" />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {available} Available
              </span>
              <span className="text-[10px] text-slate-400">
                {INTEGRATIONS.length - available} Coming Soon
              </span>
            </div>
          </div>
          <Globe className="h-4 w-4 text-slate-400" />
        </div>
      </div>

      {/* ── Info banner ── */}
      <div className="flex items-start gap-3 rounded-2xl border border-violet-200/60 bg-violet-50/50 p-4 dark:border-violet-900/30 dark:bg-violet-950/10">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-violet-500" />
        <div>
          <p className="text-sm font-medium text-violet-900 dark:text-violet-300">
            Tenant-scoped integrations
          </p>
          <p className="mt-0.5 text-xs text-violet-700/70 dark:text-violet-400/60">
            CRM integrations are configured per tenant workspace. Open a workspace from the{" "}
            <Link href="/agency/tenants" className="font-semibold underline underline-offset-2 hover:no-underline">
              Tenant Directory
            </Link>{" "}
            to connect and manage integrations.
          </p>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="integration-search"
            type="text"
            placeholder="Search integrations..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900">
          {(["all", "crm", "communication", "productivity", "automation"] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filter === cat
                  ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {cat === "all" ? "All" : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Integration cards grid ── */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((integration) => (
          <IntegrationCard key={integration.id} integration={integration} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 dark:border-slate-700">
          <Search className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300">No integrations match your search</h3>
          <p className="mt-1 text-sm text-slate-400">Try a different search term or filter.</p>
        </div>
      )}
    </div>
  );
}

// ── Integration Card ────────────────────────────────────────────────────

function IntegrationCard({ integration }: { integration: Integration }) {
  const isAvailable = integration.status === "available";
  const isBeta = integration.status === "beta";

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 ${
        isAvailable
          ? "border-slate-200 bg-white hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/80"
          : "border-slate-200/60 bg-slate-50/60 dark:border-slate-800/50 dark:bg-slate-900/40"
      }`}
    >
      {/* Gradient hover overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/5 to-indigo-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Left accent bar */}
      <div
        className="absolute left-0 top-0 h-full w-[3px] rounded-l-2xl"
        style={{ background: integration.color, opacity: isAvailable ? 0.9 : 0.25 }}
      />

      <div className="relative flex flex-1 flex-col p-5 pl-6">
        {/* Logo + status */}
        <div className="mb-4 flex items-start justify-between">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl border text-lg font-bold shadow-sm transition-transform duration-200 group-hover:scale-110"
            style={{
              background: isAvailable ? integration.bgColor : "oklch(0.96 0.005 265)",
              borderColor: isAvailable ? integration.borderColor : "oklch(0.90 0.008 265)",
              color: isAvailable ? integration.color : "oklch(0.60 0.01 265)",
            }}
          >
            {integration.logo}
          </div>

          {isAvailable ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Check className="h-3 w-3" />
              Available
            </span>
          ) : isBeta ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
              <Zap className="h-3 w-3" />
              Beta
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Soon
            </span>
          )}
        </div>

        {/* Name + description */}
        <h3 className="mb-1 text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
          {integration.name}
        </h3>
        <p className="mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {integration.description}
        </p>

        {/* Feature tags */}
        <div className="mb-4 flex flex-wrap gap-1">
          {integration.features.slice(0, 3).map((f) => (
            <span
              key={f}
              className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium"
              style={{
                background: isAvailable ? integration.bgColor : "oklch(0.96 0.005 265)",
                color: isAvailable ? integration.color : "oklch(0.55 0.02 265)",
              }}
            >
              {f}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-auto border-t border-slate-100 pt-4 dark:border-slate-800">
          {isAvailable ? (
            <Link
              href="/agency/tenants"
              className="flex items-center gap-2 text-xs font-semibold text-violet-600 transition-colors hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300"
            >
              Connect in Workspace
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ExternalLink className="h-3.5 w-3.5" />
              Coming soon
            </div>
          )}
        </div>
      </div>

      {/* Bottom gradient bar */}
      <div
        className="h-0.5 w-full scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
        style={{ background: `linear-gradient(90deg, ${integration.color}, transparent)` }}
      />
    </div>
  );
}
