"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useProviderCapabilities, ProviderCapability } from "../hooks/use-capabilities";
import { useProvidersList, useDeleteProvider, useTestProvider, useRefreshProvider } from "../hooks/use-providers";
import { AddProviderDialog } from "./add-provider-dialog";
import { getProviderBrand, ProviderLogo } from "./provider-logos";
import {
  CheckCircle2,
  XCircle,
  BrainCircuit,
  Mic,
  AudioLines,
  PhoneCall,
  Search,
  Settings2,
  DatabaseZap,
  AlertCircle,
  Activity,
  Key,
  RefreshCw,
  Trash2,
  Check,
  Loader2,
  ShieldCheck,
  Globe,
  Zap,
  Wifi,
  WifiOff,
  Sparkles,
  PlusCircle,
} from "lucide-react";

export interface ProviderListProps {
  tenantId?: string;
  tenantName?: string;
}

// ── Type filter tabs ─────────────────────────────────────────────────────────

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "llm", label: "Language Models" },
  { id: "voice", label: "Text to Speech" },
  { id: "stt", label: "Speech to Text" },
  { id: "telephony", label: "Telephony" },
] as const;

type FilterTab = (typeof FILTER_TABS)[number]["id"];

// ── Category icon map ────────────────────────────────────────────────────────

const CATEGORY_ICON: Record<string, React.ElementType> = {
  llm: BrainCircuit,
  voice: AudioLines,
  stt: Mic,
  telephony: PhoneCall,
};

// ── Skeleton card ─────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/80 animate-pulse">
      <div className="mb-4 flex items-start justify-between">
        <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="mb-2 h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mb-6 h-3 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
      <div className="mt-auto border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex justify-between">
          <div className="h-3 w-24 rounded bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-3 w-6 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ProviderList({ tenantId, tenantName }: ProviderListProps = {}) {
  const { data: capabilities, isLoading, isError } = useProviderCapabilities();
  const { data: credentialsData, isLoading: isCredsLoading } = useProvidersList({ tenantId });
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<FilterTab>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [testingId, setTestingId] = useState<string | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { status: string; message: string }>>({});

  const testMutation = useTestProvider();
  const refreshMutation = useRefreshProvider();
  const deleteMutation = useDeleteProvider();

  const handleTest = async (id: string) => {
    setTestingId(id);
    try {
      const res = await testMutation.mutateAsync(id);
      setTestResults((prev) => ({ ...prev, [id]: { status: res.status, message: res.message } }));
    } catch (err) {
      setTestResults((prev) => ({
        ...prev,
        [id]: { status: "error", message: (err as Error).message || "Connection diagnostic failed" },
      }));
    } finally {
      setTestingId(null);
    }
  };

  const handleRefresh = async (id: string) => {
    setRefreshingId(id);
    try {
      await refreshMutation.mutateAsync(id);
    } catch (err) {
      console.error("Refresh failed", err);
    } finally {
      setRefreshingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to decommission this provider key?")) return;
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
    } catch (err) {
      console.error("Delete failed", err);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProviders = useMemo(() => {
    if (!capabilities) return [];
    return capabilities.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
      const matchesType = filterType === "all" || c.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [capabilities, search, filterType]);

  const activeCount = capabilities?.filter((c) => c.is_active).length ?? 0;
  const totalCount = capabilities?.length ?? 0;

  // ── Loading state ──
  if (isLoading || isCredsLoading) {
    return (
      <div className="flex w-full flex-col space-y-8 p-6 md:p-8">
        <div className="flex flex-col space-y-1">
          <div className="h-8 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-96 animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  // ── Error state ──
  if (isError) {
    return (
      <div className="flex h-96 flex-col items-center justify-center space-y-4 p-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 dark:border-rose-800/50 dark:bg-rose-950/20">
          <WifiOff className="h-10 w-10 text-rose-500" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Registry Disconnected</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Could not reach the Provider Registry. Ensure the backend is running.
          </p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col space-y-8 p-6 md:p-8">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-500">
              AI Provider Registry
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Provider Integrations
          </h1>
          <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
            Manage LLM, TTS, STT, and telephony providers powering your voice agents.
          </p>
        </div>

        {/* Status pill + action */}
        <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2.5 px-3 border-r border-slate-200 dark:border-slate-700">
            <span className={`h-2 w-2 rounded-full ${activeCount > 0 ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]" : "bg-slate-400"}`} />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {activeCount}/{totalCount} Active
              </span>
              <span className="text-[10px] text-slate-400">Providers Online</span>
            </div>
          </div>
          <button
            id="add-provider-btn"
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow transition-all hover:from-violet-500 hover:to-indigo-500 hover:shadow-lg"
          >
            <PlusCircle className="h-4 w-4" />
            Add Provider
          </button>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="provider-search"
            type="text"
            placeholder="Search provider catalog..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id as FilterTab)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filterType === tab.id
                  ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Capability Cards Grid ── */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {filteredProviders.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} />
          ))}
        </AnimatePresence>
      </div>

      {filteredProviders.length === 0 && capabilities && capabilities.length > 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 dark:border-slate-700">
          <Search className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300">No providers match your filter</h3>
          <p className="mt-1 text-sm text-slate-400">Try adjusting the search or filter tabs.</p>
          <button
            onClick={() => { setSearch(""); setFilterType("all"); }}
            className="mt-4 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
          >
            Clear Filters
          </button>
        </div>
      )}

      {(!capabilities || capabilities.length === 0) && (
        <EmptyState onAdd={() => setIsAddOpen(true)} />
      )}

      {/* ── Configured Credentials Section ── */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <Key className="h-5 w-5 text-violet-500" />
              Configured API Keys
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Active credentials stored for your workspace agents.
            </p>
          </div>
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-100 transition dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-400 dark:hover:bg-violet-950/50"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Add Key
          </button>
        </div>

        {!credentialsData?.providers || credentialsData.providers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center dark:border-slate-700 dark:bg-slate-900/30">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
              <DatabaseZap className="h-7 w-7 text-slate-400" />
            </div>
            <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300">No credentials registered yet</h3>
            <p className="mt-1 text-sm text-slate-400">Add your first API key to connect a provider.</p>
            <button
              onClick={() => setIsAddOpen(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg transition"
            >
              <PlusCircle className="h-4 w-4" />
              Connect First Provider
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
                    <th className="px-5 py-3.5">Provider</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Scope</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Connectivity</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {credentialsData.providers.map((prov) => {
                    const isTesting = testingId === prov.id;
                    const isRefreshing = refreshingId === prov.id;
                    const isDeleting = deletingId === prov.id;
                    const result = testResults[prov.id];
                    const brand = getProviderBrand(prov.provider_name);

                    return (
                      <tr
                        key={prov.id}
                        className="group transition-colors hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                      >
                        {/* Provider name + logo */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                              style={{
                                background: brand.bgColor,
                                borderColor: brand.borderColor,
                                color: brand.color,
                              }}
                            >
                              <ProviderLogo providerId={prov.provider_name} size={18} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {prov.provider_family || prov.provider_name}
                              </p>
                              {prov.provider_variant && (
                                <p className="font-mono text-[10px] text-slate-400">{prov.provider_variant}</p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-5 py-4">
                          <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {prov.provider_category === "stt" && "STT"}
                            {prov.provider_category === "llm" && "LLM"}
                            {prov.provider_category === "tts" && "TTS"}
                            {prov.provider_category === "telephony" && "Telephony"}
                          </span>
                        </td>

                        {/* Scope */}
                        <td className="px-5 py-4">
                          {prov.tenant_id ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              <Globe className="h-3 w-3" />
                              Workspace
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950/30 dark:text-violet-400">
                              <ShieldCheck className="h-3 w-3" />
                              Global Default
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              prov.is_active
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                prov.is_active ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            {prov.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        {/* Connectivity / test result */}
                        <td className="px-5 py-4">
                          {isTesting ? (
                            <span className="flex items-center gap-1.5 text-xs text-slate-400">
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-500" />
                              Testing uplink...
                            </span>
                          ) : result ? (
                            <span
                              className={`flex items-center gap-1.5 text-xs font-semibold ${
                                result.status === "success" || result.status === "nominal"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-rose-600 dark:text-rose-400"
                              }`}
                            >
                              {result.status === "success" || result.status === "nominal" ? (
                                <><Wifi className="h-3.5 w-3.5" />Uplink Active</>
                              ) : (
                                <><WifiOff className="h-3.5 w-3.5" />{result.message}</>
                              )}
                            </span>
                          ) : prov.test_status ? (
                            <span className="text-xs text-slate-400">
                              {prov.test_status === "success" || prov.test_status === "nominal"
                                ? "✓ Last test passed"
                                : "✗ Last test failed"}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-300 dark:text-slate-600">Not tested</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleTest(prov.id)}
                              disabled={isTesting}
                              title="Test Connection"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-violet-600 dark:hover:bg-slate-800 dark:hover:text-violet-400"
                            >
                              {isTesting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Check className="h-4 w-4" />
                              )}
                            </button>
                            {prov.provider_category !== "telephony" && (
                              <button
                                onClick={() => handleRefresh(prov.id)}
                                disabled={isRefreshing}
                                title="Sync Models & Voices"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-violet-600 dark:hover:bg-slate-800 dark:hover:text-violet-400"
                              >
                                <RefreshCw
                                  className={`h-4 w-4 ${isRefreshing ? "animate-spin text-violet-500" : ""}`}
                                />
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(prov.id)}
                              disabled={isDeleting}
                              title="Decommission"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Provider Dialog */}
      <AddProviderDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        tenantId={tenantId}
        tenantName={tenantName}
      />
    </div>
  );
}

// ── Empty State ────────────────────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-20 text-center dark:border-slate-700">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 dark:border-violet-900/40 dark:from-violet-950/20 dark:to-indigo-950/20">
        <Activity className="h-10 w-10 text-violet-500" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Providers Discovered</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        The provider registry returned no entries. Configure API keys to enable AI providers, or the demo providers will appear automatically.
      </p>
      <button
        onClick={onAdd}
        className="mt-6 flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:shadow-xl transition"
      >
        <PlusCircle className="h-4 w-4" />
        Add Your First Provider
      </button>
    </div>
  );
}

// ── Provider Card ──────────────────────────────────────────────────────────────

function ProviderCard({ provider }: { provider: ProviderCapability }) {
  const brand = getProviderBrand(provider.id);
  const Icon = CATEGORY_ICON[provider.type] ?? Settings2;
  const isDemo = provider.id.startsWith("demo-");

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${
        provider.is_active
          ? "border-slate-200 bg-white hover:border-violet-300/50 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-violet-500/30"
          : "border-slate-200 bg-slate-50/60 dark:border-slate-800/60 dark:bg-slate-900/40"
      }`}
    >
      {/* Gradient overlay on hover */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/5 to-indigo-500/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Left accent bar (brand color) */}
      <div
        className="absolute left-0 top-0 h-full w-[3px] rounded-l-2xl transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: brand.color,
          opacity: provider.is_active ? (isDemo ? 0.7 : 0.9) : 0.2,
        }}
      />

      <div className="flex flex-1 flex-col p-5 pl-6 z-10">
        {/* Logo + status badge */}
        <div className="mb-4 flex items-start justify-between">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl border shadow-sm transition-transform duration-200 group-hover:scale-110"
            style={{
              background: provider.is_active ? brand.bgColor : "oklch(0.96 0.005 265)",
              borderColor: provider.is_active ? brand.borderColor : "oklch(0.90 0.008 265)",
              color: provider.is_active ? brand.color : "oklch(0.60 0.01 265)",
            }}
          >
            <ProviderLogo providerId={provider.id} size={22} />
          </div>

          {provider.is_active ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                isDemo
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                  : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isDemo ? "bg-amber-500" : "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]"}`}
              />
              {isDemo ? "Demo" : "Live"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <XCircle className="h-3 w-3" />
              No Key
            </span>
          )}
        </div>

        {/* Name + description */}
        <h3 className="mb-1 text-base font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
          {provider.name}
        </h3>

        <p className="mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {brand.description ||
            (provider.env_var_key ? `Requires ${provider.env_var_key}` : "Pre-configured integration")}
        </p>

        {/* Capability tags */}
        {brand.tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1">
            {brand.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium"
                style={{
                  background: brand.bgColor,
                  color: brand.color,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="mt-auto flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 dark:text-slate-500">Models Available</span>
            <span className="font-bold tabular-nums text-slate-700 dark:text-slate-300">
              {provider.models.length || "—"}
            </span>
          </div>
          {provider.type === "voice" && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 dark:text-slate-500">Voice Profiles</span>
              <span className="font-bold tabular-nums text-slate-700 dark:text-slate-300">
                {provider.voices.length || "—"}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 dark:text-slate-500">Type</span>
            <span className="font-mono font-semibold uppercase text-slate-500 dark:text-slate-400 text-[10px]">
              {provider.type}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom gradient bar (animated on hover) */}
      <div
        className="h-0.5 w-full scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
        style={{ background: `linear-gradient(90deg, ${brand.color}, transparent)` }}
      />
    </motion.div>
  );
}
