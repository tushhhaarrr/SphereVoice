"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProviderCapabilities, ProviderCapability } from "../hooks/use-capabilities";
import { useProvidersList, useDeleteProvider, useTestProvider, useRefreshProvider } from "../hooks/use-providers";
import { AddProviderDialog } from "./add-provider-dialog";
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
    ChevronRight,
    TerminalSquare,
    Key,
    RefreshCw,
    Trash2,
    Check,
    Loader2,
    ShieldCheck,
    Globe
} from "lucide-react";

export interface ProviderListProps {
    tenantId?: string;
    tenantName?: string;
}

export function ProviderList({ tenantId, tenantName }: ProviderListProps = {}) {
    const { data: capabilities, isLoading, isError } = useProviderCapabilities();
    const { data: credentialsData, isLoading: isCredsLoading } = useProvidersList({ tenantId });
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState<string>("all");
    const [isAddOpen, setIsAddOpen] = useState(false);
    
    // Mutation states for credentials actions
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
            setTestResults(prev => ({
                ...prev,
                [id]: { status: res.status, message: res.message }
            }));
        } catch (err) {
            setTestResults(prev => ({
                ...prev,
                [id]: { status: "error", message: (err as Error).message || "Diagnostic connection failure" }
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
        return capabilities.filter(c => {
            const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
            const matchesType = filterType === "all" || c.type === filterType;
            return matchesSearch && matchesType;
        });
    }, [capabilities, search, filterType]);

    const activeCount = capabilities?.filter(c => c.is_active).length || 0;

    if (isLoading || isCredsLoading) {
        return (
            <div className="flex h-96 flex-col items-center justify-center space-y-4">
                <Activity className="h-8 w-8 animate-pulse text-indigo-500" />
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Discovering architectural substrate & catalog mappings...</span>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex h-96 flex-col items-center justify-center space-y-4">
                <AlertCircle className="h-12 w-12 text-red-500" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Substrate Disconnected</h3>
                <p className="text-sm text-slate-500">Failed to connect to the Provider Registry.</p>
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col space-y-8 p-6 md:p-8">
            {/* Header */}
            <div className="flex flex-col space-y-4 md:flex-row md:items-end md:justify-between md:space-y-0">
                <div className="flex flex-col space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Provider Integrations</h1>
                    <p className="text-base text-slate-500 dark:text-slate-400">
                        Manage cognitive models, speech synthesis, and telephony egress/ingress routing.
                    </p>
                </div>
                
                <div className="flex items-center space-x-4 rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center space-x-2 px-3 border-r border-slate-200 dark:border-slate-800">
                        <DatabaseZap className="h-5 w-5 text-emerald-500" />
                        <div className="flex flex-col">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">Active Nodes</span>
                            <span className="text-[10px] text-slate-500">{activeCount} / {capabilities?.length} Online</span>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsAddOpen(true)}
                        className="flex items-center space-x-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700 hover:shadow-md"
                    >
                        <Settings2 className="h-4 w-4" />
                        <span>Manage Keys</span>
                    </button>
                </div>
            </div>

            {/* Filter controls */}
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:space-x-4 md:space-y-0">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search provider catalog..."
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-500"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex space-x-2 overflow-x-auto pb-1 md:pb-0">
                    {["all", "llm", "voice", "stt", "telephony"].map((type) => (
                        <button
                            key={type}
                            onClick={() => setFilterType(type)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-all ${
                                filterType === type 
                                    ? "bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-900" 
                                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                            }`}
                        >
                            {type === "stt" ? "Speech to Text" : type === "llm" ? "Language Models" : type === "voice" ? "Text to Speech" : type === "telephony" ? "Telephony" : "All Capabilities"}
                        </button>
                    ))}
                </div>
            </div>

            {/* Capabilities grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence>
                    {filteredProviders?.map((provider) => (
                        <ProviderCard key={provider.id} provider={provider} />
                    ))}
                </AnimatePresence>
            </div>

            {filteredProviders?.length === 0 && (
                <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 dark:border-slate-800">
                    <TerminalSquare className="mb-4 h-12 w-12 text-slate-300 dark:text-slate-700" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">No providers mapped</h3>
                    <p className="text-sm text-slate-500">Try adjusting your taxonomy filters.</p>
                </div>
            )}

            {/* Configured credentials section */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                <div className="mb-6 flex flex-col space-y-1">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        <Key className="h-5 w-5 text-indigo-500" />
                        Configured Credentials & API Keys
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        The secret tokens and integration contexts actively stored for your workspace agents.
                    </p>
                </div>

                {!credentialsData?.providers || credentialsData.providers.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-800">
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                            No credentials registered for this workspace yet. Add a key to get started.
                        </p>
                        <button
                            onClick={() => setIsAddOpen(true)}
                            className="inline-flex items-center space-x-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors dark:bg-indigo-950/30 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                        >
                            <Settings2 className="h-4 w-4" />
                            <span>Add Provider Key</span>
                        </button>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50/55 dark:border-slate-800 dark:bg-slate-950/20 text-slate-500 dark:text-slate-400 font-medium">
                                        <th className="p-4">Provider / Category</th>
                                        <th className="p-4">Scope</th>
                                        <th className="p-4">Status / Connection</th>
                                        <th className="p-4">Diagnostics</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {credentialsData.providers.map((prov) => {
                                        const isTesting = testingId === prov.id;
                                        const isRefreshing = refreshingId === prov.id;
                                        const isDeleting = deletingId === prov.id;
                                        const result = testResults[prov.id];

                                        return (
                                            <tr key={prov.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30 transition-colors">
                                                <td className="p-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider text-xs">
                                                            {prov.provider_name}
                                                        </span>
                                                        <span className="text-xs text-indigo-600 dark:text-indigo-400 font-mono mt-0.5">
                                                            {prov.provider_category === "stt" && "Speech-to-Text"}
                                                            {prov.provider_category === "llm" && "Language Model"}
                                                            {prov.provider_category === "tts" && "Text-to-Speech"}
                                                            {prov.provider_category === "telephony" && "Telephony Outflow"}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    {prov.tenant_id ? (
                                                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                            <Globe className="h-3 w-3" />
                                                            Workspace
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/20 dark:text-blue-400">
                                                            <ShieldCheck className="h-3 w-3" />
                                                            Shared Default
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                        prov.is_active 
                                                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400" 
                                                            : "bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400"
                                                    }`}>
                                                        <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${prov.is_active ? "bg-emerald-500" : "bg-amber-500"}`} />
                                                        {prov.is_active ? "Active" : "Inactive"}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    {isTesting ? (
                                                        <span className="text-xs text-slate-400 flex items-center gap-1.5">
                                                            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                                                            Auditing uplink...
                                                        </span>
                                                    ) : result ? (
                                                        <span className={`text-xs ${result.status === "success" || result.status === "nominal" ? "text-emerald-600 dark:text-emerald-400 font-medium" : "text-rose-600 dark:text-rose-400 font-medium"}`}>
                                                            {result.status === "success" || result.status === "nominal" ? "✓ Uplink active" : `✗ ${result.message}`}
                                                        </span>
                                                    ) : prov.test_status ? (
                                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                                            Last test: {prov.test_status === "success" || prov.test_status === "nominal" ? "✓ Passed" : "✗ Failed"}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">Not verified</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => handleTest(prov.id)}
                                                            disabled={isTesting}
                                                            title="Test Connection"
                                                            className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                                        >
                                                            {isTesting ? <Loader2 className="h-4 w-4 animate-spin text-indigo-500" /> : <Check className="h-4 w-4" />}
                                                        </button>
                                                        {prov.provider_category !== "telephony" && (
                                                            <button
                                                                onClick={() => handleRefresh(prov.id)}
                                                                disabled={isRefreshing}
                                                                title="Sync Models & Voices"
                                                                className="p-2 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                                            >
                                                                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-indigo-500" : ""}`} />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDelete(prov.id)}
                                                            disabled={isDeleting}
                                                            title="Decommission"
                                                            className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                                        >
                                                            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin text-rose-500" /> : <Trash2 className="h-4 w-4" />}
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

function ProviderCard({ provider }: { provider: ProviderCapability }) {
    const iconMap = {
        llm: BrainCircuit,
        stt: Mic,
        voice: AudioLines,
        telephony: PhoneCall
    };
    
    const Icon = iconMap[provider.type] || Settings2;
    const isDemo = provider.id.startsWith("demo-");

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition-all hover:-translate-y-1 hover:shadow-xl ${
                provider.is_active 
                    ? "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-indigo-500/50" 
                    : "border-slate-200 bg-slate-50/50 hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/40 dark:hover:border-slate-700"
            }`}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 transition-opacity group-hover:opacity-100" />
            
            <div className="flex flex-1 flex-col p-6 z-10">
                <div className="mb-4 flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                        provider.is_active 
                            ? isDemo ? "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-400" : "border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-900/50 dark:bg-indigo-900/20 dark:text-indigo-400"
                            : "border-slate-200 bg-white text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-500"
                    }`}>
                        <Icon className="h-6 w-6" />
                    </div>
                    
                    {provider.is_active ? (
                        <span className={`inline-flex items-center space-x-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isDemo ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                        }`}>
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            {isDemo ? "Demo Mode" : "Connected"}
                        </span>
                    ) : (
                        <span className="inline-flex items-center space-x-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            <XCircle className="mr-1 h-3 w-3" />
                            Missing Key
                        </span>
                    )}
                </div>

                <h3 className="mb-1 text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {provider.name}
                </h3>
                
                <p className="mb-6 text-xs text-slate-500 dark:text-slate-400">
                    {provider.env_var_key ? `Requires ${provider.env_var_key}` : "Pre-configured environment"}
                </p>

                <div className="mt-auto flex flex-col space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">Available Models</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{provider.models.length}</span>
                    </div>
                    {provider.type === "voice" && (
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 dark:text-slate-400">Voice Synthesis Profiles</span>
                            <span className="font-semibold text-slate-900 dark:text-white">{provider.voices.length}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className={`absolute bottom-0 left-0 h-1 w-full transition-all duration-300 ${
                provider.is_active 
                    ? isDemo ? "bg-amber-500 scale-x-100" : "bg-emerald-500 scale-x-0 group-hover:scale-x-100" 
                    : "bg-slate-200 dark:bg-slate-800 scale-x-0"
            }`} />
        </motion.div>
    );
}

