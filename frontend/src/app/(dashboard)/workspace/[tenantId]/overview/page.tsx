"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useTenant } from "@/modules/analytics";
import { useAuth } from "@/modules/auth";
import { useProviderCapabilities } from "@/modules/providers/hooks/use-capabilities";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
    Users, 
    Bot, 
    Phone, 
    Binary, 
    CheckCircle2, 
    Circle, 
    Key, 
    Settings, 
    HelpCircle, 
    ArrowRight,
    Sparkles,
    Database,
    Zap,
    GraduationCap
} from "lucide-react";

export default function TenantWorkspaceOverviewPage() {
    const params = useParams<{ tenantId: string }>();
    const tenantId = params.tenantId;
    const { isAdmin, isLoading } = useAuth();
    const tenant = useTenant(tenantId, isAdmin && !isLoading);
    const { data: capabilities } = useProviderCapabilities();
    
    const summary = tenant.data?.summary;
    
    // Dynamic checklist conditions
    const hasKeys = (capabilities?.filter(c => c.is_active && !c.id.startsWith("demo-"))?.length ?? 0) > 0;
    const hasAgents = (summary?.agent_count ?? 0) > 0;
    const hasNumbers = (summary?.phone_number_count ?? 0) > 0;
    const hasUsers = (summary?.user_count ?? 0) > 1; // Acme/Beta starts with 1 seed user
    const hasCalls = (summary?.call_count ?? 0) > 0;

    const checklistItems = [
        {
            id: "keys",
            title: "Connect Upstream API Providers",
            description: "Provide credentials for OpenAI, Deepgram, ElevenLabs, or Twilio to enable high-fidelity capabilities.",
            isCompleted: hasKeys,
            href: `/workspace/${tenantId}/providers`,
            cta: "Configure Keys",
            icon: Key,
        },
        {
            id: "agents",
            title: "Build and Deploy your first AI Agent",
            description: "Specify system behavior prompts, select language models, and configure response synthesis profiles.",
            isCompleted: hasAgents,
            href: `/workspace/${tenantId}/agents`,
            cta: "Create Agent",
            icon: Bot,
        },
        {
            id: "numbers",
            title: "Acquire an Inbound Phone Number",
            description: "Map a Twilio or SIP credential conduit to bind live agent workflows to standard telephony.",
            isCompleted: hasNumbers,
            href: `/workspace/${tenantId}/phone-numbers`,
            cta: "Manage Numbers",
            icon: Phone,
        },
        {
            id: "users",
            title: "Invite Operators to Your Workspace",
            description: "Grant administrative access or builder permissions to colleagues and support technicians.",
            isCompleted: hasUsers,
            href: `/workspace/${tenantId}/users`,
            cta: "Add Team Members",
            icon: Users,
        },
        {
            id: "calls",
            title: "Execute a Diagnostic Audio Test",
            description: "Launch the live call sandbox simulator to verify end-to-end signal orchestration and latency.",
            isCompleted: hasCalls,
            href: `/workspace/${tenantId}/agents`,
            cta: "Start Simulator",
            icon: Zap,
        }
    ];

    const completedStepsCount = checklistItems.filter(item => item.isCompleted).length;
    const onboardingPercentage = Math.round((completedStepsCount / checklistItems.length) * 100);

    return (
        <div className="space-y-8 p-1">
            {/* Header section with modern background styling */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <div className="absolute top-0 right-0 -z-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
                <div className="absolute bottom-0 right-20 -z-10 h-48 w-48 rounded-full bg-purple-500/10 blur-3xl" />
                
                <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400">
                                {tenant.data?.status ?? "active"}
                            </span>
                            <span className="text-xs text-slate-400">Workspace Tenant ID: {tenantId}</span>
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                            {tenant.data?.name ?? "Acme Workspace"}
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Isolate customers, orchestrate calling campaigns, and define custom intelligence vectors.
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">Setup Progress</span>
                            <span className="text-xs text-slate-400">{completedStepsCount} of {checklistItems.length} steps cleared</span>
                        </div>
                        <div className="relative flex h-16 w-16 items-center justify-center">
                            <svg className="h-full w-full -rotate-90">
                                <circle cx="32" cy="32" r="28" fill="transparent" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="4" />
                                <circle cx="32" cy="32" r="28" fill="transparent" stroke="currentColor" className="text-indigo-600 dark:text-indigo-400" strokeWidth="4" 
                                    strokeDasharray={2 * Math.PI * 28} 
                                    strokeDashoffset={2 * Math.PI * 28 * (1 - onboardingPercentage / 100)} 
                                    strokeLinecap="round"
                                />
                            </svg>
                            <span className="absolute text-sm font-bold text-slate-900 dark:text-white">{onboardingPercentage}%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick KPI stats widgets */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Operators</CardTitle>
                        <Users className="h-4 w-4 text-indigo-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary?.user_count ?? 0}</div>
                        <p className="text-[10px] text-muted-foreground">Assigned team seats</p>
                    </CardContent>
                </Card>
                
                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Voice Agents</CardTitle>
                        <Bot className="h-4 w-4 text-indigo-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary?.agent_count ?? 0}</div>
                        <p className="text-[10px] text-muted-foreground">Configured behaviors</p>
                    </CardContent>
                </Card>
                
                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Call Sessions</CardTitle>
                        <Phone className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary?.call_count ?? 0}</div>
                        <p className="text-[10px] text-muted-foreground">Executed conversational links</p>
                    </CardContent>
                </Card>
                
                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Phone Gateways</CardTitle>
                        <Binary className="h-4 w-4 text-indigo-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary?.phone_number_count ?? 0}</div>
                        <p className="text-[10px] text-muted-foreground">Active inbound lines</p>
                    </CardContent>
                </Card>
            </div>

            {/* Content grid */}
            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                {/* Onboarding Checklist Card */}
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-indigo-500 animate-pulse" />
                            Workspace Onboarding Checklist
                        </CardTitle>
                        <CardDescription>
                            Complete these sequential milestones to connect, customize, and deploy your enterprise voice platform.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {checklistItems.map((item, index) => {
                            const ItemIcon = item.icon;
                            return (
                                <div 
                                    key={item.id} 
                                    className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${
                                        item.isCompleted 
                                            ? "bg-slate-50/50 border-slate-100 dark:bg-slate-900/20 dark:border-slate-800" 
                                            : "bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700"
                                    }`}
                                >
                                    <div className="mt-1">
                                        {item.isCompleted ? (
                                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                        ) : (
                                            <Circle className="h-5 w-5 text-slate-300 dark:text-slate-700" />
                                        )}
                                    </div>
                                    
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-slate-400">Step {index + 1}</span>
                                            <h3 className={`text-sm font-semibold ${item.isCompleted ? "text-slate-500 line-through" : "text-slate-900 dark:text-white"}`}>
                                                {item.title}
                                            </h3>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                            {item.description}
                                        </p>
                                        
                                        {!item.isCompleted && (
                                            <div className="pt-2">
                                                <Button asChild size="sm" className="h-8">
                                                    <Link href={item.href} className="inline-flex items-center gap-1">
                                                        <span>{item.cta}</span>
                                                        <ArrowRight className="h-3 w-3" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <div className={`hidden sm:flex h-10 w-10 items-center justify-center rounded-lg border ${
                                        item.isCompleted 
                                            ? "border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-950/20" 
                                            : "border-slate-200 bg-white text-indigo-500 dark:border-slate-800 dark:bg-slate-950"
                                    }`}>
                                        <ItemIcon className="h-5 w-5" />
                                    </div>
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                {/* Developer / Guidance panel */}
                <div className="space-y-6">
                    <Card className="border border-indigo-100 bg-indigo-50/20 dark:border-indigo-950/25 dark:bg-indigo-950/5">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2 text-indigo-900 dark:text-indigo-400">
                                <GraduationCap className="h-5 w-5" />
                                Workspace Scope Isolation
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm text-indigo-950/70 dark:text-indigo-300/80 leading-relaxed">
                            <p>
                                SphereVoice isolates user permissions, campaigns, voice credentials, and logs within this workspace.
                            </p>
                            <p>
                                API requests sent by agents created in this tenant default to using the client keys set up under the Providers tab.
                            </p>
                            <div className="pt-2">
                                <Button asChild variant="outline" className="w-full border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-slate-900 dark:text-indigo-400 dark:hover:bg-slate-800">
                                    <Link href={`/workspace/${tenantId}/providers`}>
                                        <Settings className="mr-2 h-4 w-4" />
                                        Inspect Active Provider Catalog
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Resource Allocations</CardTitle>
                            <CardDescription>General telemetry metrics assigned to this workspace shell.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold">
                                    <span className="text-slate-500">Shared API Uplink</span>
                                    <span className="text-emerald-500">Connected</span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div className="h-full w-full rounded-full bg-emerald-500" />
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-semibold">
                                    <span className="text-slate-500">Campaign Capacity</span>
                                    <span className="text-slate-900 dark:text-white">Unlimited</span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div className="h-full w-full rounded-full bg-indigo-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}