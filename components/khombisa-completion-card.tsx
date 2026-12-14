"use client";

import React, { useMemo } from "react";
import { ThumbsDown, ThumbsUp, X } from "lucide-react";
import { KHOMBISA_UI, pickText } from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import { KhombisaBrandMark } from "@/components/khombisa-brand-mark";

export function KhombisaCompletionCard() {
  const {
    role,
    locale,
    guides,
    completedGuideIds,
    celebratingGuideId,
    dismissCelebration,
    guideRatings,
    rateGuide,
    getNextIncompleteGuide,
    advanceToNextGuide,
  } = useKhombisa();

  const finishedGuide = useMemo(
    () => guides.find((g) => g.id === celebratingGuideId) ?? null,
    [guides, celebratingGuideId]
  );

  const roleGuides = useMemo(
    () => guides.filter((g) => g.recommendedRole === role),
    [guides, role]
  );

  const completedRoleCount = useMemo(
    () => roleGuides.filter((g) => completedGuideIds.includes(g.id)).length,
    [roleGuides, completedGuideIds]
  );

  if (!finishedGuide) return null;

  const currentRating = guideRatings[finishedGuide.id];
  const guideTitle = pickText(finishedGuide.title, locale);
  const nextGuide = getNextIncompleteGuide(finishedGuide.id);

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label={pickText(KHOMBISA_UI.confidenceHeadline, locale)}
      data-testid="khombisa-completion-card"
      className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] max-w-[344px] rounded-[20px] border border-white/[0.12] bg-[#0D0E11] p-1.5 text-zinc-100 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.55)] animate-fade-up"
    >
      <div className="rounded-[14px] border border-white/[0.07] bg-[#15171C] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <KhombisaBrandMark className="h-4 w-4 shrink-0" />
            <span className="text-[14px] font-semibold tracking-[-0.015em] text-white">
              {pickText(KHOMBISA_UI.confidenceHeadline, locale)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded border border-white/[0.08] bg-[#0D0E11] px-1.5 py-0.5 font-mono text-[10px] text-[#F04E32] tabular-nums">
              {KHOMBISA_UI.checklistProgress(
                completedRoleCount,
                roleGuides.length,
                locale
              )}
            </span>
            <button
              type="button"
              onClick={dismissCelebration}
              aria-label="Dismiss completion message"
              data-testid="completion-dismiss-btn"
              className="rounded-md p-0.5 text-zinc-500 transition-colors hover:text-zinc-200 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <p className="text-[12px] leading-relaxed text-zinc-400">
          {KHOMBISA_UI.confidenceSub(guideTitle, locale)}
        </p>

        {/* Thumbs Up / Thumbs Down End-of-Guide Feedback */}
        <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
          {currentRating ? (
            <span
              data-testid="guide-feedback-thanks"
              className="text-[11.5px] font-medium text-zinc-300"
            >
              {pickText(KHOMBISA_UI.feedbackThanks, locale)}
            </span>
          ) : (
            <span className="text-[11.5px] text-zinc-400">
              {pickText(KHOMBISA_UI.feedbackPrompt, locale)}
            </span>
          )}

          <div
            role="group"
            aria-label={pickText(KHOMBISA_UI.feedbackPrompt, locale)}
            className="inline-flex items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => rateGuide(finishedGuide.id, "up")}
              aria-pressed={currentRating === "up"}
              aria-label="Thumbs up — guide was helpful"
              data-testid="guide-feedback-up"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                currentRating === "up"
                  ? "border-[#F04E32] bg-[#F04E32] text-white"
                  : "border-white/[0.1] bg-[#0D0E11] text-zinc-400 hover:text-white"
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => rateGuide(finishedGuide.id, "down")}
              aria-pressed={currentRating === "down"}
              aria-label="Thumbs down — guide needs improvement"
              data-testid="guide-feedback-down"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                currentRating === "down"
                  ? "border-white/30 bg-white/15 text-white"
                  : "border-white/[0.1] bg-[#0D0E11] text-zinc-400 hover:text-white"
              }`}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Direct "Next guide →" button when another walkthrough remains */}
        {nextGuide && (
          <button
            type="button"
            onClick={() => advanceToNextGuide(finishedGuide.id)}
            data-testid="completion-next-guide-btn"
            className="flex w-full items-center justify-between gap-2 rounded-xl bg-[#F04E32] px-3 py-2 text-left text-xs font-medium text-white transition-colors hover:bg-[#DC4328] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F04E32] cursor-pointer"
          >
            <span className="truncate">
              {pickText(KHOMBISA_UI.upNextLabel, locale)}:{" "}
              {pickText(nextGuide.title, locale)}
            </span>
            <span className="shrink-0 font-semibold">
              {pickText(KHOMBISA_UI.nextGuideBtn, locale)}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
