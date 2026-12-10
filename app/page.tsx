"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROLE_PERSONAS } from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import { KhombisaBeacon } from "@/components/khombisa-beacon";

const SEGMENTS = 12;

export default function DemoHRDashboardPage() {
  const router = useRouter();
  const {
    role,
    balances,
    leaveRequests,
    updateLeaveStatus,
    activeTour,
    setTourStep,
    startGuide,
  } = useKhombisa();

  const [filter, setFilter] = useState<"all" | "mine">("all");
  const persona = ROLE_PERSONAS[role];

  const handleOpenLeave = () => {
    if (
      activeTour?.guideId === "apply-for-leave" &&
      activeTour.stepIndex === 0
    ) {
      setTourStep(1);
    } else {
      router.push("/leave/new");
    }
  };

  const visibleRequests =
    role === "employee" && filter === "mine"
      ? leaveRequests.filter((r) => r.isCurrentUser)
      : leaveRequests;

  const pendingCount = leaveRequests.filter((r) => r.status === "Pending").length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Studio Hero Header */}
      <div className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-white px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
            <span>Workspace // 2026 Cycle</span>
            <span className="text-zinc-300">·</span>
            <span>{persona.department}</span>
          </div>
          <h1 className="text-2xl sm:text-[30px] font-semibold leading-tight tracking-[-0.032em] text-zinc-950">
            Welcome back, {persona.name.split(" ")[0]}
          </h1>
          <p className="text-[13.5px] text-zinc-500">
            {role === "manager"
              ? `${pendingCount} pending team leave ${pendingCount === 1 ? "request awaits" : "requests await"} review across your reporting line.`
              : "Structured overview of your leave entitlements, team schedule, and guided workflows."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === "manager" && (
            <Button variant="outline" size="lg" asChild>
              <Link href="/analytics">Adoption analytics</Link>
            </Button>
          )}

          <div className="inline-flex items-center gap-2">
            <Button
              id="tour-open-leave"
              data-testid="open-leave-btn"
              size="lg"
              onClick={handleOpenLeave}
              className="px-5"
            >
              Apply for leave
            </Button>
            <KhombisaBeacon beaconId="open-leave" side="bottom" align="end" />
          </div>
        </div>
      </div>

      {/* Bento Row 1: Modular 4-Cell Leave Balances Tray */}
      <section aria-labelledby="balances-heading">
        <h2 id="balances-heading" className="sr-only">
          Available Leave Balances
        </h2>
        <div
          id="tour-balance-cards"
          className="bento-tray grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {balances.map((item, idx) => {
            const pctRemaining = Math.round((item.available / item.total) * 100);
            const activeSegs = Math.max(
              1,
              Math.round((item.available / item.total) * SEGMENTS)
            );

            return (
              <div
                key={item.id}
                className="bento-card flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-600">
                      <span>{item.type}</span>
                      {idx === 0 && (
                        <KhombisaBeacon beaconId="balances" side="top" align="start" />
                      )}
                    </span>
                    <span className="rounded-md border border-zinc-200/80 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 tabular-nums">
                      0{idx + 1} · {pctRemaining}%
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-[32px] font-semibold leading-none tracking-[-0.035em] text-zinc-950 tabular-nums">
                      {item.available}
                    </span>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      / {item.total} {item.unit}
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  {/* Segmented architectural meter */}
                  <div
                    className="flex gap-1"
                    role="progressbar"
                    aria-valuenow={item.available}
                    aria-valuemin={0}
                    aria-valuemax={item.total}
                    aria-label={`${item.type}: ${item.available} of ${item.total} days available`}
                  >
                    {Array.from({ length: SEGMENTS }).map((_, segIdx) => (
                      <span
                        key={segIdx}
                        className={`h-1.5 flex-1 rounded-[2px] transition-colors ${
                          segIdx < activeSegs ? "bg-zinc-900" : "bg-zinc-100"
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-400 tabular-nums">
                    <span>{item.used}d used</span>
                    <span>{item.note}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bento Row 2: Asymmetric 8 / 4 Modular Split */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 8 Cols: Leave Schedule Ledger Bento */}
        <section
          aria-labelledby="requests-heading"
          id="tour-requests-table"
          className="bento-tray lg:col-span-8 flex flex-col gap-1.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-zinc-500">
                01 // Leave_Ledger
              </span>
              <span className="text-zinc-300">·</span>
              <h2
                id="requests-heading"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700"
              >
                <span>
                  {role === "manager" ? "Team Approvals" : "Team & Personal Schedule"}
                </span>
                {role === "manager" && (
                  <KhombisaBeacon beaconId="manager-approvals" side="top" align="start" />
                )}
              </h2>
            </div>

            {role === "employee" ? (
              <div
                id="tour-schedule-filter"
                role="group"
                aria-label="Filter leave requests"
                className="inline-flex rounded-lg border border-zinc-200/90 bg-white/80 p-0.5 text-[11.5px]"
              >
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  aria-pressed={filter === "all"}
                  className={`rounded-[6px] px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                    filter === "all"
                      ? "bg-zinc-950 text-white"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  All ({leaveRequests.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("mine")}
                  aria-pressed={filter === "mine"}
                  className={`rounded-[6px] px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                    filter === "mine"
                      ? "bg-zinc-950 text-white"
                      : "text-zinc-500 hover:text-zinc-900"
                  }`}
                >
                  Mine ({leaveRequests.filter((r) => r.isCurrentUser).length})
                </button>
              </div>
            ) : (
              <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                {pendingCount} pending
              </span>
            )}
          </div>

          <div className="bento-card flex-1 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50/60 font-mono text-[10.5px] uppercase tracking-wider text-zinc-400">
                    <th className="py-2.5 pl-5 pr-3 font-medium">Member</th>
                    <th className="py-2.5 px-3 font-medium">Type</th>
                    <th className="py-2.5 px-3 font-medium">Window</th>
                    <th className="py-2.5 pl-3 pr-5 text-right font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-[13px]">
                  {visibleRequests.map((req) => {
                    const isFirstPending =
                      req.status === "Pending" &&
                      visibleRequests.findIndex((r) => r.status === "Pending") ===
                        visibleRequests.indexOf(req);
                    return (
                    <tr
                      key={req.id}
                      data-testid={`leave-row-${req.id}`}
                      className="transition-colors hover:bg-zinc-50/70"
                    >
                      <td className="py-3.5 pl-5 pr-3 align-middle">
                        <div className="font-medium text-zinc-950">
                          {req.employeeName}
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-zinc-400 truncate max-w-[190px]">
                          {req.reason}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                        <span className="text-zinc-700">{req.type}</span>
                        <div className="font-mono text-[10.5px] text-zinc-400">
                          {req.id}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-middle whitespace-nowrap tabular-nums">
                        <div className="text-zinc-800">
                          {req.startDate} → {req.endDate}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {req.days} {req.days === 1 ? "day" : "days"} ·{" "}
                          {req.submittedAt}
                        </div>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                        {role === "manager" && req.status === "Pending" ? (
                          <div
                            id={isFirstPending ? "tour-manager-approve-target" : undefined}
                            className="inline-flex items-center justify-end gap-1.5 rounded-lg p-0.5"
                          >
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => updateLeaveStatus(req.id, "Declined")}
                              aria-label={`Decline ${req.employeeName}'s leave request`}
                              className="h-7 px-2.5 text-xs"
                            >
                              Decline
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => updateLeaveStatus(req.id, "Approved")}
                              aria-label={`Approve ${req.employeeName}'s leave request`}
                              className="h-7 px-2.5 text-xs"
                            >
                              Approve
                            </Button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center justify-end gap-1.5 rounded-md border border-zinc-200/80 bg-zinc-50/80 px-2 py-0.5 text-[11.5px] font-medium text-zinc-700">
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                req.status === "Approved"
                                  ? "bg-zinc-900"
                                  : req.status === "Declined"
                                    ? "bg-zinc-300"
                                    : "bg-[#F04E32]"
                              }`}
                            />
                            <span>{req.status}</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Right 4 Cols: Studio Availability & Interactive Guides Bento */}
        <div className="bento-tray lg:col-span-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-zinc-500">
              02 // Studio_Context
            </span>
            <span className="font-mono text-[10.5px] text-zinc-400">
              Dec 2026
            </span>
          </div>

          {/* Card A: Team Capacity Blueprint Stage */}
          <div id="tour-sprint-coverage" className="bento-card p-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-semibold text-zinc-950">
                Sprint Availability
              </span>
              <span className="font-mono text-xs font-semibold text-zinc-950 tabular-nums">
                92%
              </span>
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-[#FAFAFA] p-3.5 studio-stage-grid space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Active headcount</span>
                <span className="font-mono font-medium text-zinc-900 tabular-nums">
                  11 / 12 online
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Next public holiday</span>
                <span className="font-mono font-medium text-zinc-900">
                  16 Dec
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 pt-0.5">
                Day of Reconciliation · Auto-excluded from leave counts
              </div>
            </div>
          </div>

          {/* Card B: Khombisa Layer Quick-Trigger */}
          <div className="bento-card flex-1 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-zinc-500">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F04E32]" />
                <span>Khombisa Layer</span>
              </div>
              <h3 className="text-[14px] font-semibold tracking-[-0.015em] text-zinc-950">
                {role === "manager"
                  ? "Inspect adoption drop-off"
                  : "Guided leave walkthrough"}
              </h3>
              <p className="text-xs leading-relaxed text-zinc-500">
                {role === "manager"
                  ? "Launch the interactive 3-step analytics tour to see where users pause during workflows."
                  : "Follow a live 4-step overlay across pages to submit your time-off request."}
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                startGuide(
                  role === "manager"
                    ? "manager-analytics-tour"
                    : "apply-for-leave"
                )
              }
              className="w-full justify-between font-medium"
            >
              <span>
                {role === "manager"
                  ? "Launch analytics tour"
                  : "Launch 4-step walkthrough"}
              </span>
              <span className="font-mono text-[11px] text-zinc-400">→</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
