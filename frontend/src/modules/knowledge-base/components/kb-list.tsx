"use client";

/**
 * Knowledge Base list component.
 *
 * Displays all knowledge bases in a table with document counts,
 * sharing scope badges, and action buttons (view, delete).
 */

import { useState } from "react";
import { 
    Plus, 
    Trash2, 
    FileText, 
    Search, 
    Library, 
    Loader2, 
    UploadCloud, 
    Database, 
    Cpu, 
    CheckCircle2 
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
    useKnowledgeBases,
    useDeleteKnowledgeBase,
} from "../hooks/use-knowledge-base";
import type { KnowledgeBase, KBStatus, SharingScope } from "../types";
import { CreateKBDialog } from "./create-kb-dialog";
import { KBDetailPanel } from "./kb-detail-panel";
import { RoleGuard } from "@/modules/auth";

const SCOPE_COLORS: Record<SharingScope, string> = {
    private: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
    tenant:
        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    global:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

const STATUS_BADGE: Record<KBStatus, { label: string; cls: string; spin?: boolean }> = {
    ready:      { label: "Ready",      cls: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" },
    pending:    { label: "Pending",    cls: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200", spin: true },
    processing: { label: "Processing", cls: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200", spin: true },
    failed:     { label: "Failed",     cls: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" },
};

function KBStatusBadge({ status }: { status: KBStatus }) {
    const cfg = STATUS_BADGE[status] ?? STATUS_BADGE.ready;
    return (
        <Badge variant="outline" className={`flex items-center gap-1 ${cfg.cls}`}>
            {cfg.spin && <Loader2 className="h-3 w-3 animate-spin" />}
            {cfg.label}
        </Badge>
    );
}

interface KnowledgeBaseListProps {
    tenantId?: string;
    tenantName?: string;
}

export function KnowledgeBaseList({ tenantId, tenantName }: KnowledgeBaseListProps = {}) {
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(1);
    const [showCreate, setShowCreate] = useState(false);
    const [selectedKbId, setSelectedKbId] = useState<string | null>(null);
    const [deleteKbId, setDeleteKbId] = useState<string | null>(null);
    const workspaceMode = Boolean(tenantId);

    const { data, isLoading, error } = useKnowledgeBases({
        page,
        pageSize: 20,
        search: searchQuery || undefined,
        tenantId,
        // Poll every 4 s while any KB is still processing/pending
        refetchInterval: (query) => {
            const items = (query.state.data as { items?: KnowledgeBase[] } | undefined)?.items ?? [];
            const hasInFlight = items.some(
                (kb) => kb.status === "pending" || kb.status === "processing"
            );
            return hasInFlight ? 4000 : false;
        },
    });
    const deleteMutation = useDeleteKnowledgeBase();

    const handleDelete = async () => {
        if (!deleteKbId) return;
        try {
            await deleteMutation.mutateAsync(deleteKbId);
        } catch {
            // Error handled by mutation
        }
        setDeleteKbId(null);
    };

    if (error) {
        return (
            <div className="flex items-center justify-center p-8 text-destructive">
                Failed to load knowledge bases.
            </div>
        );
    }

    return (
        <div className="scroll-mt-40 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Knowledge Base</h2>
                    <p className="text-muted-foreground">
                        {workspaceMode
                            ? `Manage tenant and shared knowledge bases for ${tenantName ?? "this workspace"}.`
                            : "Manage document collections for your AI agents."}
                    </p>
                    {workspaceMode ? (
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span className="rounded-full border px-3 py-1">Tenant workspace</span>
                            <span className="rounded-full border px-3 py-1">Global KBs remain visible</span>
                        </div>
                    ) : null}
                </div>
                <RoleGuard roles={["admin", "developer"]}>
                    <Button className="scroll-mt-40" onClick={() => setShowCreate(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Knowledge Base
                    </Button>
                </RoleGuard>
            </div>

            {/* Search */}
            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search knowledge bases..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        className="pl-9"
                    />
                </div>
            </div>

            {/* Table or Empty State */}
            {isLoading ? (
                <div className="flex items-center justify-center p-12 text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin text-indigo-500 mr-2" />
                    Loading knowledge catalog...
                </div>
            ) : !data || data.items.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    {/* Left side: Upload illustrations / Dropzone */}
                    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center bg-white dark:border-slate-800 dark:bg-slate-900/30">
                        <div className="rounded-full bg-indigo-50 p-4 text-indigo-500 dark:bg-indigo-950/30 dark:text-indigo-400 mb-4">
                            <UploadCloud className="h-10 w-10" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            Drag & Drop Corpus Files
                        </h3>
                        <p className="text-xs text-slate-400 max-w-xs mt-1 leading-relaxed">
                            Upload documents to chunk and embed into the vector database. Supports PDF, DOCX, TXT, or Markdown files.
                        </p>
                        
                        <RoleGuard roles={["admin", "developer"]}>
                            <Button
                                className="mt-6 scroll-mt-40"
                                onClick={() => setShowCreate(true)}
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Create Knowledge Base
                            </Button>
                        </RoleGuard>
                    </div>

                    {/* Right side: Demo Files and Vector DB details */}
                    <div className="space-y-6">
                        <Card className="shadow-sm">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-bold flex items-center gap-2">
                                    <Database className="h-4 w-4 text-indigo-500" />
                                    Pre-Configured Demo Files
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Simulated enterprise documents currently prepared for quick-mount.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between p-2.5 rounded-lg border bg-slate-50/50 dark:bg-slate-900/20 text-xs">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-rose-500" />
                                        <div>
                                            <p className="font-semibold text-slate-900 dark:text-white">Company_FAQ_Handbook.pdf</p>
                                            <p className="text-[10px] text-slate-400">240 KB · 1,200 vector chunks</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                                        <CheckCircle2 className="h-3 w-3 mr-1" />
                                        Ready
                                    </span>
                                </div>

                                <div className="flex items-center justify-between p-2.5 rounded-lg border bg-slate-50/50 dark:bg-slate-900/20 text-xs">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-blue-500" />
                                        <div>
                                            <p className="font-semibold text-slate-900 dark:text-white">Support_Guidelines.docx</p>
                                            <p className="text-[10px] text-slate-400">180 KB · 900 vector chunks</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                                        <CheckCircle2 className="h-3 w-3 mr-1" />
                                        Ready
                                    </span>
                                </div>

                                <div className="flex items-center justify-between p-2.5 rounded-lg border bg-slate-50/50 dark:bg-slate-900/20 text-xs">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-emerald-500" />
                                        <div>
                                            <p className="font-semibold text-slate-900 dark:text-white">Interruption_Policy.md</p>
                                            <p className="text-[10px] text-slate-400">12 KB · 80 vector chunks</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                                        <CheckCircle2 className="h-3 w-3 mr-1" />
                                        Ready
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-sm">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-bold flex items-center gap-2">
                                    <Cpu className="h-4 w-4 text-indigo-500" />
                                    Active Indexing Engine
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Underlying document parsing and semantic embedding orchestration.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1">
                                    <span className="text-slate-400 block">Embedding Model</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-300">text-embedding-3-small</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-slate-400 block">Dimensions</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-300">1536 (Normalized)</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-slate-400 block">Chunk Strategy</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-300">512 tokens / 64 overlap</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-slate-400 block">Vector Database</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-300">PGVector (PostgreSQL)</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            ) : (
                <>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Documents</TableHead>
                                    <TableHead>Scope</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="w-[100px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.items.map((kb: KnowledgeBase) => (
                                    <TableRow
                                        key={kb.id}
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => setSelectedKbId(kb.id)}
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <FileText className="h-4 w-4 text-muted-foreground" />
                                                <div>
                                                    <div className="font-medium">{kb.name}</div>
                                                    {kb.description && (
                                                        <div className="text-xs text-muted-foreground line-clamp-1">
                                                            {kb.description}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <KBStatusBadge status={kb.status ?? "ready"} />
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">
                                                {kb.document_count} docs
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={SCOPE_COLORS[kb.sharing_scope]}
                                            >
                                                {kb.sharing_scope}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {new Date(kb.created_at).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                            <RoleGuard roles={["admin", "developer"]}>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteKbId(kb.id);
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </RoleGuard>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    {data.total > 20 && (
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                                Page {page} of {Math.ceil(data.total / 20)}
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page === 1}
                                    onClick={() => setPage(page - 1)}
                                >
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page * 20 >= data.total}
                                    onClick={() => setPage(page + 1)}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Create Dialog */}
            <CreateKBDialog
                open={showCreate}
                onOpenChange={setShowCreate}
                tenantId={tenantId}
                tenantName={tenantName}
            />

            {/* Detail Panel */}
            {selectedKbId && (
                <KBDetailPanel
                    kbId={selectedKbId}
                    open={!!selectedKbId}
                    onOpenChange={(open) => {
                        if (!open) setSelectedKbId(null);
                    }}
                />
            )}

            {/* Delete Confirmation */}
            <AlertDialog
                open={!!deleteKbId}
                onOpenChange={(open) => {
                    if (!open) setDeleteKbId(null);
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Knowledge Base?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete this knowledge base and all its
                            documents and embeddings. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleteMutation.isPending ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
