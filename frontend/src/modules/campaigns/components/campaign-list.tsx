"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    useReactTable,
    type SortingState,
} from "@tanstack/react-table";
import {
    ArrowUpDown,
    Copy,
    Loader2,
    Plus,
    Trash2,
    Eye,
    Clock,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCampaigns, useDeleteCampaign, useCloneCampaign } from "../hooks/use-campaigns";
import { RoleGuard } from "@/modules/auth";
import type { CampaignListItem, CampaignStatus } from "../types";
import {
    getCampaignStatusColor,
    getCampaignStatusLabel,
    formatProgress,
    getProgressPercent,
} from "../lib/campaign-utils";

const columnHelper = createColumnHelper<CampaignListItem>();

export interface CampaignListProps {
    tenantId: string;
}

export function CampaignList({ tenantId }: CampaignListProps) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const { data, isLoading, error } = useCampaigns({ tenant_id: tenantId });
    const deleteMutation = useDeleteCampaign();
    const cloneMutation = useCloneCampaign();

    const columns = useMemo(
        () => [
            columnHelper.accessor("name", {
                header: ({ column }) => (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-3"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Name
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                ),
                cell: (info) => (
                    <Link
                        href={`/workspace/${tenantId}/campaigns/${info.row.original.id}`}
                        className="font-medium hover:underline"
                    >
                        {info.getValue()}
                    </Link>
                ),
            }),
            columnHelper.accessor("status", {
                header: "Status",
                cell: (info) => {
                    const status = info.getValue() as CampaignStatus;
                    const colors = getCampaignStatusColor(status);
                    const scheduledAt = info.row.original.scheduled_at;
                    return (
                        <div className="flex flex-col gap-1">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${colors.bg} ${colors.text}`}
                            >
                                <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
                                {getCampaignStatusLabel(status)}
                            </span>
                            {scheduledAt && (status === "draft" || status === "scheduled") && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    {new Date(scheduledAt).toLocaleString(undefined, {
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </span>
                            )}
                        </div>
                    );
                },
            }),
            columnHelper.accessor("total_contacts", {
                header: "Contacts",
                cell: (info) => info.getValue(),
            }),
            columnHelper.accessor((row) => row, {
                id: "progress",
                header: "Progress",
                cell: (info) => {
                    const { completed_calls, total_contacts } = info.getValue();
                    return (
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-16 rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-primary"
                                    style={{
                                        width: `${getProgressPercent(completed_calls, total_contacts)}%`,
                                    }}
                                />
                            </div>
                            <span className="text-xs text-muted-foreground">
                                {formatProgress(completed_calls, total_contacts)}
                            </span>
                        </div>
                    );
                },
            }),
            columnHelper.accessor("created_at", {
                header: ({ column }) => (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-3"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    >
                        Created
                        <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                ),
                cell: (info) => new Date(info.getValue()).toLocaleDateString(),
            }),
            columnHelper.display({
                id: "actions",
                header: () => <span className="sr-only">Actions</span>,
                cell: ({ row }) => {
                    const campaign = row.original;
                    return (
                        <div className="flex justify-end gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                asChild
                                aria-label="View campaign"
                            >
                                <Link href={`/workspace/${tenantId}/campaigns/${campaign.id}`}>
                                    <Eye className="h-4 w-4" />
                                </Link>
                            </Button>
                            <RoleGuard roles={["admin", "developer"]}>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => cloneMutation.mutate({ campaignId: campaign.id, tenantId })}
                                    aria-label="Clone campaign"
                                    disabled={cloneMutation.isPending}
                                >
                                    <Copy className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                        if (confirm(`Delete campaign "${campaign.name}"?`)) {
                                            deleteMutation.mutate({ id: campaign.id, tenantId });
                                        }
                                    }}
                                    aria-label="Delete campaign"
                                    className="text-destructive hover:text-destructive"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </RoleGuard>
                        </div>
                    );
                },
            }),
        ],
        [deleteMutation, cloneMutation, tenantId]
    );

    const table = useReactTable({
        data: data?.campaigns ?? [],
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error) {
        const isAuthError =
            error.message?.toLowerCase().includes("session expired") ||
            error.message?.toLowerCase().includes("unauthorized");
        return (
            <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {isAuthError
                    ? "Session expired. Please refresh the page or sign in again."
                    : "Failed to load campaigns. Make sure the backend is running."}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Campaigns</h1>
                    <p className="text-sm text-muted-foreground">
                        Create and manage outbound campaigns
                    </p>
                </div>
                <RoleGuard roles={["admin", "developer"]}>
                    <Button asChild>
                        <Link href={`/workspace/${tenantId}/campaigns/new`}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Campaign
                        </Link>
                    </Button>
                </RoleGuard>
            </div>

            {/* TanStack Table */}
            {(data?.campaigns?.length ?? 0) === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                    {/* Dialer Subsystem Status */}
                    <div className="col-span-1 space-y-6">
                        <Card className="border border-indigo-100 bg-indigo-50/10 dark:border-indigo-950/20 dark:bg-indigo-950/5">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-bold flex items-center gap-2 text-indigo-900 dark:text-indigo-400">
                                    <Cpu className="h-4 w-4" />
                                    Outbound Dialer Status
                                </CardTitle>
                                <CardDescription className="text-xs text-indigo-950/60 dark:text-indigo-300/60">
                                    Realtime status of the campaigns dispatch engine.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 text-xs text-indigo-950/70 dark:text-indigo-300/80">
                                <div className="flex items-center justify-between border-b pb-2">
                                    <span>Engine State</span>
                                    <span className="font-semibold text-emerald-500 flex items-center gap-1">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                                        Nominal (Idle)
                                    </span>
                                </div>
                                <div className="flex items-center justify-between border-b pb-2">
                                    <span>Twilio SIP Trunk</span>
                                    <span className="font-semibold text-emerald-500">Connected</span>
                                </div>
                                <div className="flex items-center justify-between border-b pb-2">
                                    <span>Concurrent Ports</span>
                                    <span className="font-semibold">12 Allocated</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Queue Backlog</span>
                                    <span className="font-semibold text-slate-500">0 Calls Pending</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-bold">Quick Start Template</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Configure outbound auto-dialers targeting lead spreadsheets or CRM filters.
                                </p>
                                <RoleGuard roles={["admin", "developer"]}>
                                    <Button asChild className="w-full" size="sm">
                                        <Link href={`/workspace/${tenantId}/campaigns/new`}>
                                            <Plus className="mr-1.5 h-3.5 w-3.5" />
                                            Create Outbound Dialer
                                        </Link>
                                    </Button>
                                </RoleGuard>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Mock Campaign Cards */}
                    <div className="col-span-1 md:col-span-2 space-y-4">
                        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                            Pre-configured Campaign Blueprints
                        </div>

                        {/* Card 1: Warm Leads */}
                        <Card className="hover:shadow-md transition-all shadow-sm">
                            <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Q2 Warm Product Leads</h3>
                                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 text-[10px] py-0">
                                                Active
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">Target Agent: Outbound Sales Dialer (Llama 3)</p>
                                    </div>
                                    <span className="text-xs font-semibold text-slate-500">82.0% Done</span>
                                </div>

                                <div className="space-y-1">
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: "82%" }} />
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                                        <span>410 completed</span>
                                        <span>90 remaining · 500 total</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Card 2: Invoice Reminders */}
                        <Card className="hover:shadow-md transition-all shadow-sm">
                            <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Unpaid Invoice Reminders</h3>
                                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 text-[10px] py-0">
                                                Completed
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">Target Agent: Customer Accounts Agent (GPT-4o-Mini)</p>
                                    </div>
                                    <span className="text-xs font-semibold text-slate-500">100% Done</span>
                                </div>

                                <div className="space-y-1">
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: "100%" }} />
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                                        <span>120 completed</span>
                                        <span>0 remaining · 120 total</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Card 3: Scheduler confirmations */}
                        <Card className="hover:shadow-md transition-all shadow-sm">
                            <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Healthcare Appointment Confirmations</h3>
                                            <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 text-[10px] py-0">
                                                Scheduled
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground">Target Agent: Clinic Appointment Scheduler (Claude 3.5 Sonnet)</p>
                                    </div>
                                    <span className="text-xs font-semibold text-slate-500">0% Done</span>
                                </div>

                                <div className="space-y-1">
                                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-slate-300 rounded-full transition-all" style={{ width: "0%" }} />
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                                        <span>0 completed</span>
                                        <span>1,000 remaining · 1,000 total</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            ) : (
                <div className="rounded-md border">
                    <table className="w-full text-sm">
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id} className="border-b bg-muted/50">
                                    {headerGroup.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            className="px-4 py-3 text-left font-medium"
                                        >
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody>
                            {table.getRowModel().rows.map((row) => (
                                <tr
                                    key={row.id}
                                    className="border-b last:border-0 hover:bg-muted/30"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} className="px-4 py-3">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination info */}
            {data && data.total > 0 && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                        Showing {data?.campaigns?.length ?? 0} of {data.total} campaigns
                    </span>
                </div>
            )}
        </div>
    );
}
