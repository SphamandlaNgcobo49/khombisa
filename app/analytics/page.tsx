"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SAMPLE_ANALYTICS_SUMMARY,
  SAMPLE_GUIDE_ANALYTICS,
  SAMPLE_SEARCHED_TOPICS,
} from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import { KhombisaBeacon } from "@/components/khombisa-beacon";

export default function ManagerAnalyticsPage() {
  const { role, switchRole, startGuide } = useKhombisa();
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    SAMPLE_GUIDE_ANALYTICS[0].guideId
  );

  const selectedGuide = useMemo(
    () =>
      SAMPLE_GUIDE_ANALYTICS.find((g) => g.guideId === selectedGuideId) ??
      SAMPLE_GUIDE_ANALYTICS[0],
    [selectedGuideId]
  );

  const maxDropoffPct = useMemo(
    () => Math.max(...selectedGuide.steps.map((s) => s.dropoffRatePct)),
    [selectedGuide]
  );

  const highestDropoffStep = useMemo(
    () =>
      selectedGuide.steps.reduce((best, cur) =>
        cur.dropoffRatePct > best.dropoffRatePct ? cur : best
      ),
    [selectedGuide]
  );

  const maxSearchCount = useMemo(
    () => Math.max(...SAMPLE_SEARCHED_TOPICS.map((t) => t.searches)),
    []
  );

  if (role !== "manager") {
    return (
      <div className="mx-auto max-w-md py-14 animate-fade-up">
        <div className="bento-tray">
          <div className="bento-card p-6 text-center space-y-4">
            <div className="space-y-1.5">
              <h1 className="text-base font-semibold text-zinc-950">
                Manager role required
              </h1>
              <p className="text-[13px] text-zinc-500">
                Switch to the Manager persona to inspect walkthrough completion rates, step drop-off, and top searched topics.
              </p>
            </div>
            <div>
              <Button onClick={() => switchRole("manager")}>
                Switch to Manager
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Studio Header with explicit "Sample data" label */}
      <div className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-zinc-200/90 bg-white px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
              Telemetry // 30D Window
            </span>
            <Badge
              variant="khombisa"
              data-testid="sample-data-badge"
              className="font-mono uppercase tracking-wider text-[10.5px]"
            >
              Sample data
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-[30px] font-semibold leading-tight tracking-[-0.032em] text-zinc-950">
            Adoption Analytics
          </h1>
          <p className="text-[13.5px] text-zinc-500">
            {SAMPLE_ANALYTICS_SUMMARY.periodLabel} · Guides started &amp; completed, completion rate, step drop-off funnel, and top searched topics (Sample data).
          </p>
        </div>

        <Button
          variant="outline"
          size="lg"
          onClick={() => startGuide("manager-analytics-tour")}
          className="self-start sm:self-auto shrink-0"
        >
          Tour this page
        </Button>
      </div>

      {/* Bento Row 1: 4-Cell Modular Telemetry KPI Tray (All tagged Sample data) */}
      <section
        id="tour-analytics-kpis"
        aria-label="Summary adoption metrics"
        className="bento-tray grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-medium text-zinc-600">
              Guides started
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              Sample data
            </span>
          </div>
          <div
            data-testid="kpi-guides-started"
            className="mt-3 text-[32px] font-semibold leading-none tracking-[-0.035em] text-zinc-950 tabular-nums"
          >
            {SAMPLE_ANALYTICS_SUMMARY.totalGuidesStarted.toLocaleString()}
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Across {SAMPLE_GUIDE_ANALYTICS.length} core HR workflows
          </div>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-medium text-zinc-600">
              Guides completed
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              Sample data
            </span>
          </div>
          <div
            data-testid="kpi-guides-completed"
            className="mt-3 text-[32px] font-semibold leading-none tracking-[-0.035em] text-zinc-950 tabular-nums"
          >
            {SAMPLE_ANALYTICS_SUMMARY.totalGuidesCompleted.toLocaleString()}
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            Median time {SAMPLE_ANALYTICS_SUMMARY.medianCompletionTime}
          </div>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-medium text-zinc-600">
              Completion rate
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              Sample data
            </span>
          </div>
          <div
            data-testid="kpi-completion-rate"
            className="mt-3 text-[32px] font-semibold leading-none tracking-[-0.035em] text-zinc-950 tabular-nums"
          >
            {SAMPLE_ANALYTICS_SUMMARY.overallCompletionRatePct}%
          </div>
          <div className="mt-3 text-xs text-zinc-400 tabular-nums">
            1,007 of 1,284 finished end-to-end
          </div>
        </div>

        <div className="bento-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-medium text-zinc-600">
              Step drop-offs
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              Sample data
            </span>
          </div>
          <div className="mt-3 text-[32px] font-semibold leading-none tracking-[-0.035em] text-zinc-950 tabular-nums">
            {SAMPLE_ANALYTICS_SUMMARY.totalDropoffs.toLocaleString()}
          </div>
          <div className="mt-3 text-xs text-zinc-400">
            21.6% exited prior to final step
          </div>
        </div>
      </section>

      {/* Bento Row 2: Asymmetric 8 / 4 Pipeline & Search Insights Split */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left 8 Cols: Funnel + Struggle Diagnosis & Suggested Action */}
        <section
          aria-labelledby="funnel-heading"
          className="bento-tray lg:col-span-8 flex flex-col gap-1.5"
        >
          <div className="flex flex-col gap-2.5 px-3 py-1.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-zinc-500">
                01 // Dropoff_Funnel
              </span>
              <span className="text-zinc-300">·</span>
              <h2
                id="funnel-heading"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700"
              >
                <span>Drop-off per step</span>
                <KhombisaBeacon
                  beaconId="analytics-dropoff"
                  side="top"
                  align="start"
                />
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div id="tour-guide-selector" className="w-full sm:w-64">
                <Select
                  value={selectedGuideId}
                  onValueChange={setSelectedGuideId}
                >
                  <SelectTrigger
                    aria-label="Select guide funnel"
                    data-testid="analytics-guide-select"
                    className="h-8 text-xs bg-white"
                  >
                    <SelectValue placeholder="Choose a guide" />
                  </SelectTrigger>
                  <SelectContent>
                    {SAMPLE_GUIDE_ANALYTICS.map((g) => (
                      <SelectItem key={g.guideId} value={g.guideId}>
                        {g.guideTitle}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => startGuide(selectedGuide.guideId)}
                className="bg-white"
              >
                Preview guide
              </Button>
            </div>
          </div>

          <div className="bento-card overflow-hidden">
            {/* Selected Guide Summary Strip */}
            <div className="grid grid-cols-2 gap-4 border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5 sm:grid-cols-4 text-xs tabular-nums">
              <div>
                <span className="font-mono text-[10.5px] uppercase text-zinc-400">
                  Started
                </span>
                <div className="mt-0.5 text-sm font-semibold text-zinc-950">
                  {selectedGuide.started}
                </div>
              </div>
              <div>
                <span className="font-mono text-[10.5px] uppercase text-zinc-400">
                  Completed
                </span>
                <div className="mt-0.5 text-sm font-semibold text-zinc-950">
                  {selectedGuide.completed}
                </div>
              </div>
              <div>
                <span className="font-mono text-[10.5px] uppercase text-zinc-400">
                  Completion
                </span>
                <div className="mt-0.5 text-sm font-semibold text-zinc-950">
                  {selectedGuide.completionRatePct}%
                </div>
              </div>
              <div>
                <span className="font-mono text-[10.5px] uppercase text-zinc-400">
                  Avg. time
                </span>
                <div className="mt-0.5 text-sm font-semibold text-zinc-950">
                  {selectedGuide.avgDuration}
                </div>
              </div>
            </div>

            {/* Blueprint Funnel Stage */}
            <div
              id="tour-dropoff-funnel"
              className="p-4 sm:p-5 bg-[#FAFAFA] studio-stage-grid space-y-2.5"
            >
              {selectedGuide.steps.map((step) => {
                const isHighestFriction =
                  step.stepNumber === highestDropoffStep.stepNumber &&
                  step.dropoffRatePct === maxDropoffPct;

                return (
                  <div
                    key={step.stepNumber}
                    data-testid={`funnel-step-${step.stepNumber}`}
                    className={`rounded-xl border bg-white p-4 transition-colors ${
                      isHighestFriction
                        ? "border-[#F04E32]/45 ring-1 ring-[#F04E32]/15"
                        : "border-zinc-200/90"
                    }`}
                  >
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-semibold tabular-nums ${
                            isHighestFriction
                              ? "bg-[#F04E32] text-white"
                              : "bg-zinc-950 text-white"
                          }`}
                        >
                          0{step.stepNumber}
                        </span>
                        <span className="text-[13.5px] font-semibold text-zinc-950">
                          {step.stepTitle}
                        </span>
                        {isHighestFriction && (
                          <Badge variant="khombisa">Highest drop-off</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs tabular-nums">
                        <span className="text-zinc-600">
                          <strong className="font-semibold text-zinc-950">
                            {step.reached}
                          </strong>{" "}
                          reached ({step.retainedPct}%)
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                            isHighestFriction
                              ? "bg-[#F04E32]/[0.09] font-semibold text-[#D93D22]"
                              : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          −{step.dropped} ({step.dropoffRatePct}% drop-off)
                        </span>
                      </div>
                    </div>

                    {/* Funnel Bar */}
                    <div
                      className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-100"
                      role="progressbar"
                      aria-valuenow={step.retainedPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Step ${step.stepNumber} (${step.stepTitle}): ${step.retainedPct}% retained, ${step.dropoffRatePct}% drop-off`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isHighestFriction ? "bg-[#F04E32]" : "bg-zinc-900"
                        }`}
                        style={{ width: `${step.retainedPct}%` }}
                      />
                    </div>

                    {step.insight && (
                      <p className="mt-2 text-xs text-zinc-500">
                        {step.insight}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Where Users Struggle + Suggested Action Box */}
            <div
              id="tour-struggle-callout"
              data-testid="analytics-struggle-callout"
              className="border-t border-zinc-200/80 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#F04E32]" />
                  <h3 className="text-[13px] font-semibold text-zinc-950">
                    Where users struggle — Step 0{highestDropoffStep.stepNumber}{" "}
                    ({highestDropoffStep.stepTitle})
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  Sample data
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 space-y-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Observed friction
                  </span>
                  <p className="leading-relaxed text-zinc-700">
                    {selectedGuide.struggleSummary}
                  </p>
                </div>

                <div className="rounded-xl border border-[#F04E32]/30 bg-[#F04E32]/[0.04] p-3.5 space-y-1">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D93D22]">
                    Suggested action
                  </span>
                  <p className="leading-relaxed text-zinc-800">
                    {selectedGuide.suggestedAction}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right 4 Cols: Most Searched Help Topics + Guide Benchmarks */}
        <div className="lg:col-span-4 space-y-4">
          {/* Most Searched Help Topics Bento */}
          <section
            id="tour-search-topics"
            data-testid="analytics-search-topics"
            aria-labelledby="searched-topics-heading"
            className="bento-tray flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between px-3 py-1.5">
              <h2
                id="searched-topics-heading"
                className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-zinc-500"
              >
                02 // Most_Searched_Topics
              </h2>
              <span className="font-mono text-[10.5px] text-zinc-400">
                Sample data
              </span>
            </div>

            <div className="bento-card divide-y divide-zinc-100">
              {SAMPLE_SEARCHED_TOPICS.map((item) => {
                const widthPct = Math.round(
                  (item.searches / maxSearchCount) * 100
                );

                return (
                  <div key={item.topic} className="p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12.5px] font-medium text-zinc-900">
                        “{item.topic}”
                      </span>
                      <span className="shrink-0 font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                        {item.searches}
                      </span>
                    </div>

                    <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className={`h-full rounded-full ${
                          item.hasGuide ? "bg-zinc-800" : "bg-[#F04E32]"
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={
                          item.hasGuide
                            ? "text-zinc-400"
                            : "font-medium text-[#D93D22]"
                        }
                      >
                        {item.mappedGuideTitle}
                      </span>
                      {!item.hasGuide && (
                        <Badge variant="khombisa" className="text-[9.5px] py-0">
                          Gap
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* All Walkthroughs Benchmark Switcher */}
          <section
            id="tour-guide-benchmarks"
            aria-labelledby="benchmark-heading"
            className="bento-tray flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between px-3 py-1.5">
              <h2
                id="benchmark-heading"
                className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-zinc-500"
              >
                03 // Guide_Benchmarks
              </h2>
              <span className="font-mono text-[10.5px] text-zinc-400">
                Sample data
              </span>
            </div>

            {SAMPLE_GUIDE_ANALYTICS.map((g) => {
              const isSelected = g.guideId === selectedGuideId;
              return (
                <button
                  key={g.guideId}
                  type="button"
                  onClick={() => setSelectedGuideId(g.guideId)}
                  className={`bento-card w-full p-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-zinc-950 ring-1 ring-zinc-950"
                      : "hover:border-zinc-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-[12.5px] font-semibold text-zinc-950">
                        {g.guideTitle}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        {g.targetRole} · Avg {g.avgDuration}
                      </div>
                    </div>
                    <span className="font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                      {g.completionRatePct}%
                    </span>
                  </div>

                  <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className="h-full rounded-full bg-zinc-900"
                      style={{ width: `${g.completionRatePct}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between font-mono text-[10.5px] text-zinc-400 tabular-nums">
                    <span>{g.started} started</span>
                    <span>{g.completed} completed</span>
                  </div>
                </button>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
