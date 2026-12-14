"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import {
  KHOMBISA_UI,
  PAGE_CONTEXTUAL_TIPS,
  normalizeRoute,
  pickText,
} from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import { KhombisaBrandMark } from "@/components/khombisa-brand-mark";

export function KhombisaPageTip() {
  const pathname = normalizeRoute(usePathname());
  const {
    role,
    locale,
    startGuide,
    activeTour,
    welcomeOpenForRole,
  } = useKhombisa();

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  if (activeTour || welcomeOpenForRole) return null;

  const currentTip = PAGE_CONTEXTUAL_TIPS.find(
    (t) => t.route === pathname && t.role === role
  );

  if (!currentTip || dismissedIds.includes(currentTip.id)) return null;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-3 sm:px-6 animate-fade-up">
      <div
        role="region"
        aria-label={pickText(KHOMBISA_UI.pageTipBadge, locale)}
        data-testid="khombisa-page-tip"
        className="flex flex-col gap-2.5 rounded-2xl border border-white/[0.1] bg-[#0D0E11] px-3.5 py-2.5 text-xs text-zinc-200 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.35)] sm:flex-row sm:items-center sm:justify-between sm:px-4"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
          <div className="inline-flex items-center gap-2 shrink-0">
            <KhombisaBrandMark className="h-4 w-4 shrink-0" />
            <span className="rounded border border-white/[0.1] bg-[#15171C] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F04E32]">
              {pickText(KHOMBISA_UI.pageTipBadge, locale)}
            </span>
          </div>
          <p className="text-[12.5px] text-zinc-200 leading-snug">
            {pickText(currentTip.message, locale)}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => startGuide(currentTip.guideId)}
            data-testid="page-tip-start-btn"
            className="rounded-lg bg-[#F04E32] px-2.5 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-[#DC4328] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04E32] cursor-pointer"
          >
            {pickText(KHOMBISA_UI.launchGuide, locale)}
          </button>
          <button
            type="button"
            onClick={() =>
              setDismissedIds((prev) => [...prev, currentTip.id])
            }
            aria-label="Dismiss contextual tip"
            data-testid="page-tip-dismiss-btn"
            className="rounded-md p-1 text-zinc-500 transition-colors hover:text-zinc-200 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
