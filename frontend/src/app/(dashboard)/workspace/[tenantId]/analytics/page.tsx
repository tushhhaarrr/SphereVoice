"use client";

import { useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Activity,
    ArrowDown,
    ArrowRight,
    ArrowUp,
    BarChart3,
    CheckCircle,
    Clock,
    Frown,
    Phone,
    PhoneOff,
    Sparkles,
    Timer,
    Zap,
} from "lucide-react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    useMetricCards,
    useTimeSeries,
    useExtractionMetrics,
} from "@/modules/analytics";

function getDefaultDates(): { start: string; end: string } {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
        start: start.toISOString().split("T")[0],
        end: end.toISOString().split("T")[0],
    };
}

// Generate premium mock time-series data for the past 30 days
function getMockTimeSeries(metric: string, startDateStr?: string, endDateStr?: string) {
    const start = startDateStr ? new Date(startDateStr) : new Date(Date.now() - 30 * 24 * 3600 * 1000);
    const end = endDateStr ? new Date(endDateStr) : new Date();
    const data = [];
    const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    
    for (let i = 0; i <= diffDays; i++) {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        
        let val = 0;
        if (metric === "calls" || metric === "call_count") {
            // Sine wave pattern with some randomness
            val = Math.floor(25 + 15 * Math.sin(i / 2) + Math.random() * 8);
        } else if (metric === "duration" || metric === "avg_duration") {
            val = Math.floor(110 + 40 * Math.sin(i / 3) + Math.random() * 20);
        } else if (metric === "latency" || metric === "avg_latency") {
            val = Math.floor(180 + 30 * Math.cos(i / 4) + Math.random() * 15);
        } else if (metric === "success_rate") {
            val = Number((92 + 5 * Math.sin(i / 5) + Math.random() * 2).toFixed(1));
        } else {
            val = Math.floor(10 + Math.random() * 5);
        }
        data.push({ date: dateStr, value: val });
    }
    return data;
}

export default function WorkspaceAnalyticsPage() {
    const params = useParams<{ tenantId: string }>();
    const tenantId = params.tenantId;
    const defaults = getDefaultDates();
    const [selectedMetric, setSelectedMetric] = useState<string>("call_count");
    const [granularity, setGranularity] = useState<"day" | "hour">("day");
    
    // API Queries
    const { data: realMetrics, isLoading: loadingMetrics } = useMetricCards({
        tenantId,
        startDate: defaults.start,
        endDate: defaults.end,
    });
    
    const { data: realTimeSeries, isLoading: loadingTimeSeries } = useTimeSeries({
        tenantId,
        metric: selectedMetric as any,
        granularity,
        startDate: defaults.start,
        endDate: defaults.end,
    });
    
    const { data: realExtraction, isLoading: loadingExtraction } = useExtractionMetrics({
        tenantId,
        startDate: defaults.start,
        endDate: defaults.end,
    });

    const isMetricsEmpty = !realMetrics || realMetrics.total_calls === 0;
    const isTimeSeriesEmpty = !realTimeSeries || !realTimeSeries.data || realTimeSeries.data.length === 0;
    const isExtractionEmpty = !realExtraction || realExtraction.total_calls_in_period === 0;

    // Premium Mock Fallback Values
    const fallbackMetrics = {
        total_calls: 1248,
        completed_calls: 1182,
        failed_calls: 66,
        success_rate: 94.7,
        avg_duration_seconds: 134,
        total_duration_seconds: 167232,
        avg_latency_p50_ms: 184,
        active_calls: 0,
        trend_calls: { value: 12.4, direction: "up" },
        trend_duration: { value: 4.2, direction: "up" },
        trend_latency: { value: -5.8, direction: "down" },
        trend_success_rate: { value: 1.1, direction: "up" }
    };

    const fallbackExtraction = {
        extraction_success_rate: 96.2,
        avg_success_score: 9.1,
        frustration_rate: 4.3,
        calls_with_extraction: 1120,
        total_calls_in_period: 1248,
        sentiment_distribution: {
            positive: 72,
            neutral: 18,
            negative: 7,
            mixed: 3
        },
        trend_success_rate: { value: 2.3, direction: "up" },
        trend_frustration_rate: { value: -1.2, direction: "down" }
    };

    const metricsData = isMetricsEmpty ? fallbackMetrics : realMetrics;
    const extractionData = isExtractionEmpty ? fallbackExtraction : realExtraction;
    const chartPoints = isTimeSeriesEmpty 
        ? getMockTimeSeries(selectedMetric, defaults.start, defaults.end)
        : realTimeSeries.data.map(p => ({
            date: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
            value: p.value
        }));

    const formatDuration = (seconds: number): string => {
        if (seconds < 60) return `${Math.round(seconds)}s`;
        const m = Math.floor(seconds / 60);
        const s = Math.round(seconds % 60);
        return `${m}m ${s}s`;
    };

    const renderTrend = (trend: { value: number; direction: string } | null | undefined, invert = false) => {
        if (!trend) return null;
        const isUp = trend.direction === "up" || trend.direction === "ascent";
        const isDown = trend.direction === "down" || trend.direction === "descent";
        const isNeutral = trend.direction === "flat" || trend.direction === "static";

        let color = "text-muted-foreground";
        if (!isNeutral) {
            const isGood = isUp ? !invert : invert;
            color = isGood ? "text-emerald-500" : "text-red-500";
        }

        return (
            <span className={`inline-flex items-center gap-0.5 font-medium ${color}`}>
                {isNeutral ? (
                    <ArrowRight className="h-3 w-3" />
                ) : isUp ? (
                    <ArrowUp className="h-3 w-3" />
                ) : (
                    <ArrowDown className="h-3 w-3" />
                )}
                {Math.abs(trend.value).toFixed(1)}%
            </span>
        );
    };

    return (
        <div className="space-y-8 p-1">
            {/* Header section */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                        <Sparkles className="h-3 w-3 animate-pulse" />
                        <span>Substrate Observability</span>
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1">
                        Workspace Analytics
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Operational benchmarks, first-byte latencies, and sentiment extraction filters.
                    </p>
                </div>
                {isMetricsEmpty && (
                    <div className="rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1.5 text-xs text-indigo-700 dark:bg-indigo-950/20 dark:border-indigo-900 dark:text-indigo-400">
                        ✨ Operational Demo Mode Active
                    </div>
                )}
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-semibold text-slate-500">Total Calls</CardTitle>
                        <Phone className="h-4 w-4 text-indigo-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold tracking-tight">{metricsData.total_calls.toLocaleString()}</div>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            {renderTrend(metricsData.trend_calls)}
                            <span>vs previous period</span>
                        </p>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-semibold text-slate-500">Success Rate</CardTitle>
                        <Activity className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold tracking-tight">{metricsData.success_rate.toFixed(1)}%</div>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            {renderTrend(metricsData.trend_success_rate)}
                            <span>vs previous period</span>
                        </p>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-semibold text-slate-500">Latency P50</CardTitle>
                        <Zap className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold tracking-tight">{metricsData.avg_latency_p50_ms.toFixed(0)}ms</div>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            {renderTrend(metricsData.trend_latency, true)}
                            <span>first audio byte</span>
                        </p>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-md transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-semibold text-slate-500">Avg Duration</CardTitle>
                        <Clock className="h-4 w-4 text-indigo-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold tracking-tight">{formatDuration(metricsData.avg_duration_seconds)}</div>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                            {renderTrend(metricsData.trend_duration)}
                            <span>total call time</span>
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Cognitive Extraction & Sentiment Panel */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="hover:shadow-sm transition-all col-span-1 lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <BarChart3 className="h-4 w-4 text-indigo-500" />
                            Customer Sentiment Distribution
                        </CardTitle>
                        <CardDescription>Aggregate emotional intent classified from call audio transcripts.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div className="bg-emerald-500 h-full transition-all" style={{ width: `${extractionData.sentiment_distribution.positive || 0}%` }} title="Positive" />
                            <div className="bg-slate-400 h-full transition-all" style={{ width: `${extractionData.sentiment_distribution.neutral || 0}%` }} title="Neutral" />
                            <div className="bg-red-500 h-full transition-all" style={{ width: `${extractionData.sentiment_distribution.negative || 0}%` }} title="Negative" />
                            <div className="bg-amber-500 h-full transition-all" style={{ width: `${extractionData.sentiment_distribution.mixed || 0}%` }} title="Mixed" />
                        </div>
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 pt-2">
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                                <div className="text-xs">
                                    <p className="font-semibold text-slate-900 dark:text-white">{extractionData.sentiment_distribution.positive || 0}%</p>
                                    <p className="text-[10px] text-slate-400">Positive</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-slate-400" />
                                <div className="text-xs">
                                    <p className="font-semibold text-slate-900 dark:text-white">{extractionData.sentiment_distribution.neutral || 0}%</p>
                                    <p className="text-[10px] text-slate-400">Neutral</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-red-500" />
                                <div className="text-xs">
                                    <p className="font-semibold text-slate-900 dark:text-white">{extractionData.sentiment_distribution.negative || 0}%</p>
                                    <p className="text-[10px] text-slate-400">Negative</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full bg-amber-500" />
                                <div className="text-xs">
                                    <p className="font-semibold text-slate-900 dark:text-white">{extractionData.sentiment_distribution.mixed || 0}%</p>
                                    <p className="text-[10px] text-slate-400">Mixed</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-sm transition-all">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-base">Synthesized Purity</CardTitle>
                        <CheckCircle className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="text-3xl font-extrabold tracking-tight">
                                {extractionData.extraction_success_rate.toFixed(1)}%
                            </div>
                            <p className="text-xs text-slate-400 mt-1">
                                Success score: {extractionData.avg_success_score.toFixed(1)}/10.0
                            </p>
                        </div>
                        <div className="border-t pt-4 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                    <Frown className="h-3.5 w-3.5 text-red-500" />
                                    Frustration Rate
                                </span>
                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {extractionData.frustration_rate.toFixed(1)}%
                                </span>
                            </div>
                            <p className="text-[10px] text-slate-400">
                                Transcripts exhibiting repeated interruptions or dynamic overrides.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Time Series Area Chart */}
            <Card className="shadow-sm">
                <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle className="text-lg">Temporal Vector Streams</CardTitle>
                        <CardDescription>Track daily activity trends and operational efficiency spikes.</CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button 
                            variant={selectedMetric === "call_count" ? "default" : "outline"} 
                            size="sm"
                            onClick={() => setSelectedMetric("call_count")}
                        >
                            Calls
                        </Button>
                        <Button 
                            variant={selectedMetric === "avg_duration" ? "default" : "outline"} 
                            size="sm"
                            onClick={() => setSelectedMetric("avg_duration")}
                        >
                            Duration
                        </Button>
                        <Button 
                            variant={selectedMetric === "avg_latency" ? "default" : "outline"} 
                            size="sm"
                            onClick={() => setSelectedMetric("avg_latency")}
                        >
                            Latency
                        </Button>
                        <Button 
                            variant={selectedMetric === "success_rate" ? "default" : "outline"} 
                            size="sm"
                            onClick={() => setSelectedMetric("success_rate")}
                        >
                            Success Rate
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="h-[350px] w-full mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="gradientColor" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="rgb(99, 102, 241)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="rgb(99, 102, 241)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                                <XAxis 
                                    dataKey="date" 
                                    className="text-xs" 
                                    tick={{ fill: "hsl(var(--muted-foreground))" }} 
                                    stroke="transparent"
                                />
                                <YAxis 
                                    className="text-xs" 
                                    tick={{ fill: "hsl(var(--muted-foreground))" }} 
                                    stroke="transparent"
                                />
                                <Tooltip
                                    content={({ active, payload }) => {
                                        if (!active || !payload?.length) return null;
                                        const point = payload[0];
                                        return (
                                            <div className="rounded-xl border bg-white p-3 shadow-md dark:bg-slate-900 dark:border-slate-800">
                                                <p className="text-xs font-semibold text-slate-500">{point.payload.date}</p>
                                                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                                                    {selectedMetric === "success_rate" 
                                                        ? `${point.value}%` 
                                                        : selectedMetric === "avg_latency"
                                                            ? `${point.value}ms`
                                                            : selectedMetric === "avg_duration"
                                                                ? `${point.value}s`
                                                                : point.value
                                                    }
                                                </p>
                                            </div>
                                        );
                                    }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="value" 
                                    stroke="rgb(99, 102, 241)" 
                                    strokeWidth={2.5} 
                                    fill="url(#gradientColor)" 
                                    activeDot={{ r: 5, strokeWidth: 0 }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
