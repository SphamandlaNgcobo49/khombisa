"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ROLE_PERSONAS } from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import { KhombisaBeacon } from "@/components/khombisa-beacon";
import type { LeaveRequest } from "@/lib/demo-data";

function countBusinessDays(startStr: string, endStr: string): number {
  if (!startStr || !endStr) return 0;
  const start = new Date(`${startStr}T00:00:00`);
  const end = new Date(`${endStr}T00:00:00`);
  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end < start
  ) {
    return 0;
  }

  let count = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      count += 1;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return Math.max(1, count);
}

export default function ApplyForLeavePage() {
  const { role, balances, submitLeaveRequest } = useKhombisa();
  const persona = ROLE_PERSONAS[role];

  const [leaveType, setLeaveType] = useState<string>("Annual Leave");
  const [startDate, setStartDate] = useState<string>("2026-12-14");
  const [endDate, setEndDate] = useState<string>("2026-12-18");
  const [reason, setReason] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<LeaveRequest | null>(
    null
  );

  const selectedBalance = useMemo(
    () => balances.find((b) => b.type === leaveType) ?? balances[0],
    [balances, leaveType]
  );

  const calculatedDays = useMemo(
    () => countBusinessDays(startDate, endDate),
    [startDate, endDate]
  );

  const dateInvalid = Boolean(startDate && endDate && endDate < startDate);
  const projectedRemaining = Math.max(
    0,
    selectedBalance.available - (dateInvalid ? 0 : calculatedDays)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!startDate || !endDate) {
      setError("Please select both a start date and an end date.");
      return;
    }

    if (endDate < startDate) {
      setError("End date must be on or after the start date.");
      return;
    }

    const created = submitLeaveRequest({
      type: leaveType,
      startDate,
      endDate,
      days: calculatedDays,
      reason,
    });
    setSubmittedRequest(created);
  };

  if (submittedRequest) {
    return (
      <div className="mx-auto max-w-lg py-6 animate-fade-up">
        <div className="bento-tray">
          <div className="flex items-center justify-between px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
            <span>Receipt // Recorded</span>
            <span>{submittedRequest.id}</span>
          </div>
          <div className="bento-card p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold tracking-[-0.025em] text-zinc-950">
                Leave request submitted
              </h1>
              <p className="text-[13px] text-zinc-500">
                Your application has been added to the live Demo HR schedule.
              </p>
            </div>

            <dl className="divide-y divide-zinc-100 rounded-xl border border-zinc-200/80 bg-[#FAFAFA] px-4 text-[13px] studio-stage-grid">
              <div className="flex justify-between py-2.5">
                <dt className="text-zinc-500">Category</dt>
                <dd className="font-medium text-zinc-950">
                  {submittedRequest.type}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-zinc-500">Window</dt>
                <dd className="font-mono text-xs font-medium text-zinc-950 tabular-nums">
                  {submittedRequest.startDate} → {submittedRequest.endDate}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-zinc-500">Working days</dt>
                <dd className="font-mono text-xs font-medium text-zinc-950 tabular-nums">
                  {submittedRequest.days}d
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-zinc-500">Status</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium text-zinc-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F04E32]" />
                  <span>{submittedRequest.status}</span>
                </dd>
              </div>
            </dl>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSubmittedRequest(null);
                  setReason("");
                }}
              >
                Submit another
              </Button>
              <Button asChild data-testid="back-to-dashboard-btn">
                <Link href="/">View on Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="space-y-1.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-950"
        >
          <span>←</span>
          <span>OVERVIEW</span>
        </Link>
        <h1 className="text-2xl sm:text-[30px] font-semibold leading-tight tracking-[-0.032em] text-zinc-950">
          Apply for leave
        </h1>
        <p className="text-[13.5px] text-zinc-500">
          Configure your leave parameters below. Business days and balance impact update live.
        </p>
      </div>

      {/* Codia-Style Split Workspace: 7-col Form Builder + 5-col Live Spec Inspector */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left: Application Form Tray */}
        <div className="bento-tray lg:col-span-7">
          <div className="flex items-center justify-between px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
            <span>01 // Application_Form</span>
            <span>Weekends Excluded</span>
          </div>

          <div className="bento-card p-6 sm:p-7">
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* STEP 2 TARGET: Choose leave type */}
              <div
                id="tour-leave-type"
                className="space-y-2 rounded-xl p-1.5 -m-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Label htmlFor="leave-type-trigger">Leave type</Label>
                    <KhombisaBeacon beaconId="leave-type" side="top" align="start" />
                  </span>
                  <span className="font-mono text-[10.5px] text-zinc-400">
                    STEP 01
                  </span>
                </div>
                <Select value={leaveType} onValueChange={setLeaveType}>
                  <SelectTrigger
                    id="leave-type-trigger"
                    data-testid="leave-type-select"
                    aria-label="Leave type"
                  >
                    <SelectValue placeholder="Choose a leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    {balances.map((b) => (
                      <SelectItem key={b.id} value={b.type}>
                        {b.type} ({b.available} days available)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-zinc-400">
                  {selectedBalance.note} · {selectedBalance.available} of{" "}
                  {selectedBalance.total} days available.
                </p>
              </div>

              {/* STEP 3 TARGET: Pick dates */}
              <div
                id="tour-leave-dates"
                className="space-y-3 rounded-xl p-1.5 -m-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-800">
                    <span>Date range</span>
                    <KhombisaBeacon beaconId="leave-dates" side="top" align="start" />
                  </span>
                  <span className="font-mono text-[10.5px] text-zinc-400">
                    STEP 02
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="start-date"
                      className="text-xs text-zinc-500 font-normal"
                    >
                      Start date
                    </Label>
                    <Input
                      id="start-date"
                      data-testid="leave-start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="end-date"
                      className="text-xs text-zinc-500 font-normal"
                    >
                      End date
                    </Label>
                    <Input
                      id="end-date"
                      data-testid="leave-end-date"
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-zinc-200/80 bg-zinc-50/90 px-3.5 py-2 text-xs">
                  <span className="text-zinc-500">Calculated working days</span>
                  <span className="font-mono font-medium text-zinc-950 tabular-nums">
                    {dateInvalid
                      ? "Invalid range"
                      : `${calculatedDays} ${calculatedDays === 1 ? "day" : "days"}`}
                  </span>
                </div>
              </div>

              {/* Optional Handover Note */}
              <div id="tour-handover-note" className="space-y-2 rounded-xl p-1.5 -m-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="leave-reason">Handover note</Label>
                  <span className="font-mono text-[10.5px] text-zinc-400">
                    OPTIONAL
                  </span>
                </div>
                <Textarea
                  id="leave-reason"
                  data-testid="leave-reason-input"
                  placeholder="Add context or point of contact while away..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>

              {(error || dateInvalid) && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-medium text-rose-700"
                >
                  {error || "End date must be on or after the start date."}
                </p>
              )}

              {/* STEP 4 TARGET: Submit */}
              <div className="flex flex-col-reverse gap-2.5 border-t border-zinc-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button variant="ghost" asChild>
                  <Link href="/">Cancel</Link>
                </Button>

                <div id="tour-leave-submit" className="inline-flex items-center gap-2">
                  <KhombisaBeacon beaconId="leave-submit" side="top" align="end" />
                  <Button
                    type="submit"
                    size="lg"
                    data-testid="leave-submit-btn"
                    disabled={dateInvalid}
                    className="w-full sm:w-auto px-5"
                  >
                    Submit leave request
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Right: Codia-Style Live Specification & Balance Inspector */}
        <div className="bento-tray lg:col-span-5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
            <span>02 // Live_Inspector</span>
            <span>Real-Time</span>
          </div>

          <div id="tour-live-inspector" className="bento-card p-5 space-y-5">
            <div className="rounded-xl border border-zinc-200/80 bg-[#FAFAFA] p-4 studio-stage-grid space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-zinc-200/70 pb-2 text-[10.5px] uppercase tracking-wider text-zinc-400">
                <span>Request payload</span>
                <span>Draft</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">applicant</span>
                <span className="text-zinc-900 font-medium">{persona.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">category</span>
                <span className="text-zinc-900 font-medium">{leaveType}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">window</span>
                <span className="text-zinc-900 tabular-nums">
                  {startDate || "—"} → {endDate || "—"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">net_days</span>
                <span className="text-zinc-900 font-semibold tabular-nums">
                  {dateInvalid ? "0d" : `${calculatedDays}d`}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-700">
                  Projected balance impact
                </span>
                <span className="font-mono text-zinc-500 tabular-nums">
                  {selectedBalance.available}d →{" "}
                  <strong className="text-zinc-950">{projectedRemaining}d</strong>
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 flex">
                <div
                  className="h-full bg-zinc-900 transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      (projectedRemaining / selectedBalance.total) * 100
                    )}%`,
                  }}
                />
                <div
                  className="h-full bg-[#F04E32] transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(
                        ((dateInvalid ? 0 : calculatedDays) /
                          selectedBalance.total) *
                          100
                      )
                    )}%`,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>Remaining ({projectedRemaining}d)</span>
                <span>This request ({dateInvalid ? 0 : calculatedDays}d)</span>
              </div>
            </div>
          </div>

          <div className="bento-card px-4 py-3.5 text-xs leading-relaxed text-zinc-500">
            Open <span className="font-medium text-zinc-900">Khombisa</span> in
            the bottom-right corner anytime to replay the interactive leave
            walkthrough.
          </div>
        </div>
      </div>
    </div>
  );
}
